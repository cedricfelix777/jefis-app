'use client';

import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useFirebase } from '@/firebase';
import { doc, onSnapshot, updateDoc, serverTimestamp, setDoc, Unsubscribe } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, ArrowLeft, Trophy, Crown, RefreshCcw, Info, Bot, Copy, Check, ShieldCheck } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { 
    Board, 
    Move, 
    getPieceOwner, 
    getValidMovesForPiece, 
    hasJumpsAvailable, 
    applyMove, 
    getValidJumps,
    initializeBoard,
    getAiMove
} from '@/lib/checkers-logic';
import { GameChat } from '@/components/game-chat';
import { audioManager } from '@/lib/audio-manager';
import { getNatureBg } from '@/lib/sensory-utils';
import Link from 'next/link';

export default function CheckersRoomPage({ params: paramsPromise }: { params: Promise<{ roomCode: string }> }) {
    const { roomCode } = React.use(paramsPromise);
    const searchParams = useSearchParams();
    const level = searchParams.get('level');
    const isSolo = roomCode === 'solo' || !!level;
    const lvlNum = parseInt(level || '1');
    
    const { firestore, user, isUserLoading } = useFirebase();
    const router = useRouter();
    const { toast } = useToast();

    const [game, setGame] = useState<any>(null);
    const [localGame, setLocalGame] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [selectedSquare, setSelectedSquare] = useState<number | null>(null);

    const activeGame = isSolo ? localGame : game;
    const difficulty: any = level ? (lvlNum <= 10 ? 'easy' : lvlNum <= 20 ? 'medium' : 'hard') : 'medium';

    useEffect(() => {
        let unsubscribe: Unsubscribe;

        if (isSolo) {
            setLocalGame({
                board: initializeBoard(),
                turn: 1,
                status: 'playing',
                players: {
                    'you': { id: 'you', name: user?.displayName || 'Member', playerNum: 1 },
                    'ai': { id: 'ai', name: `Estel Engine`, playerNum: 2, isBot: true }
                }
            });
            setIsLoading(false);
            audioManager.playBGM();
        } else if (firestore) {
            unsubscribe = onSnapshot(doc(firestore, 'checkers_rooms', roomCode), (snapshot) => {
                if (snapshot.exists()) {
                    const data = snapshot.data();
                    // FIX: Firestore uses .data(), not .val()
                    if (!data.boardState || data.boardState.length === 0) {
                        setGame({ ...data, board: initializeBoard(), turn: 1 });
                    } else {
                        setGame({ ...data, board: data.boardState, turn: data.turn === 'host' ? 1 : 2 });
                    }
                } else {
                    router.push('/gaming/checkers');
                }
                setIsLoading(false);
            }, (error) => {
                console.warn("Checkers Firestore failure handled:", error);
                setIsLoading(false);
            });
            audioManager.playBGM();
        }
        
        return () => {
            if (typeof unsubscribe === 'function') {
                unsubscribe();
            }
            audioManager.stopBGM();
        }
    }, [firestore, roomCode, isSolo, user, router]);

    useEffect(() => {
        if (isSolo && localGame?.status === 'playing' && localGame.turn === 2) {
            const aiTimeout = setTimeout(() => handleAiMove(), 400);
            return () => clearTimeout(aiTimeout);
        }
    }, [isSolo, localGame?.turn, localGame?.status]);

    const handleAiMove = useCallback(() => {
        if (!localGame) return;
        let currentBoard = localGame.board;
        let move = getAiMove(currentBoard, 2, difficulty);
        
        if (move) {
            executeMove(move);
        } else {
            audioManager.playSFX('victory');
            setLocalGame((prev: any) => ({ ...prev, status: 'finished', winner: 'you' }));
        }
    }, [localGame, difficulty]);

    const myRoleNum = user?.uid === activeGame?.hostId ? 1 : 2;
    const isActuallyMyTurn = isSolo ? (localGame?.turn === 1) : (activeGame?.turn === myRoleNum);

    const mustJump = activeGame?.board ? hasJumpsAvailable(activeGame.board, isSolo ? localGame?.turn : myRoleNum) : false;
    
    const validMoves = useMemo(() => {
        if (!isActuallyMyTurn || selectedSquare === null || !activeGame?.board) return [];
        return getValidMovesForPiece(activeGame.board, selectedSquare, mustJump);
    }, [selectedSquare, activeGame, isActuallyMyTurn, mustJump]);

    const handleSquareClick = (index: number) => {
        // AUTH GUARD: Prevent crash if user is null
        if (!user || isUserLoading) return;
        if (!isActuallyMyTurn || activeGame?.status === 'finished') return;

        const piece = activeGame.board[index];
        const move = validMoves.find(m => m.to === index);

        if (move) {
            executeMove(move);
            return;
        }

        if (piece && getPieceOwner(piece) === (isSolo ? 1 : myRoleNum)) {
            audioManager.playSFX('click');
            if (mustJump && getValidJumps(activeGame.board, index).length === 0) {
                toast({ variant: 'destructive', title: "Capture Required", description: "You must use a piece that can jump! ⚔️" });
                return;
            }
            setSelectedSquare(index);
        } else {
            setSelectedSquare(null);
        }
    };

    const executeMove = async (move: Move) => {
        if (!activeGame || !activeGame.board || !user?.uid || !firestore) return;
        
        const { newBoard, promoted } = applyMove(activeGame.board, move);
        let nextTurn = (isSolo ? localGame.turn : activeGame.turn);
        let nextStatus = 'playing';
        let multiJumpPossible = false;

        if (move.captured !== undefined) {
            audioManager.playSFX('pop');
            audioManager.vibrate(100);
        } else {
            audioManager.playSFX('click');
        }

        if (move.captured !== undefined && !promoted) {
            const extraJumps = getValidJumps(newBoard, move.to);
            if (extraJumps.length > 0) {
                multiJumpPossible = true;
                if (isActuallyMyTurn) toast({ title: "Keep Jumping! ⚔️" });
            }
        }

        if (!multiJumpPossible) {
            nextTurn = (isSolo ? localGame.turn : activeGame.turn) === 1 ? 2 : 1;
            setSelectedSquare(null);
        } else {
            setSelectedSquare(move.to);
        }

        const hasPieces = newBoard.some(p => p !== null && getPieceOwner(p) === nextTurn);
        if (!hasPieces) {
            nextStatus = 'finished';
            audioManager.playSFX('victory');
        }

        const updates = {
            board: newBoard,
            turn: nextTurn,
            status: nextStatus,
            lastMove: move,
            winnerId: nextStatus === 'finished' ? (nextTurn === 1 ? 'opponent' : 'me') : null
        };

        if (isSolo) {
            setLocalGame((prev: any) => ({ ...prev, ...updates }));
            if (nextStatus === 'finished' && updates.winnerId === 'me' && level && user?.uid) {
                const progressRef = doc(firestore, 'users', user.uid, 'gameProgress', 'checkers', 'soloLevels', level);
                await setDoc(progressRef, {
                    completed: true,
                    timestamp: serverTimestamp()
                }, { merge: true });
            }
        } else {
            await updateDoc(doc(firestore, 'checkers_rooms', roomCode), {
                boardState: newBoard,
                turn: nextTurn === 1 ? 'host' : 'guest',
                status: nextStatus
            });
        }
    };

    if (isUserLoading || isLoading) {
        return (
            <div className="h-screen flex flex-col items-center justify-center bg-slate-950 gap-4">
                <Loader2 className="animate-spin h-10 w-10 text-primary" />
                <p className="text-[10px] font-black uppercase tracking-[0.3em] text-primary/40">Synchronizing Session</p>
            </div>
        );
    }

    if (!user) {
        return (
            <div className="h-screen flex items-center justify-center bg-slate-950 p-6">
                <Card className="max-w-sm w-full bg-slate-900 border-primary/20 p-10 text-center space-y-6 rounded-[2.5rem] shadow-2xl">
                    <div className="h-20 w-20 bg-primary/10 rounded-[2rem] flex items-center justify-center mx-auto text-primary">
                        <Bot className="h-10 w-10" />
                    </div>
                    <div className="space-y-2">
                        <h2 className="text-3xl font-black italic uppercase tracking-tighter text-white leading-none">Access Required</h2>
                        <p className="text-xs font-bold text-muted-foreground uppercase leading-relaxed">Please sign in to access the Jefis Gaming Zone.</p>
                    </div>
                    <Button className="w-full h-14 rounded-xl font-black uppercase italic tracking-widest shadow-xl bg-primary text-white" asChild>
                        <Link href="/login">Authenticate Identity</Link>
                    </Button>
                </Card>
            </div>
        );
    }

    if (!activeGame) return null;

    return (
        <div 
            className="min-h-screen bg-slate-950 flex flex-col p-4 pb-24 relative overflow-hidden bg-cover bg-center transition-all duration-1000"
            style={{ backgroundImage: `linear-gradient(rgba(0,0,0,0.8), rgba(0,0,0,0.8)), url(${getNatureBg(lvlNum)})` }}
        >
            {!isSolo && <GameChat roomCode={roomCode} gameType="checkers" />}
            
            <header className="max-w-xl mx-auto w-full flex items-center justify-between py-6 z-10 sticky top-0">
                <Button variant="ghost" onClick={() => router.push('/gaming/checkers')} className="text-white hover:bg-white/10 rounded-full h-10 px-4">
                    <ArrowLeft className="mr-2 h-4 w-4" /> Exit
                </Button>
                <div className="flex flex-col items-center">
                    <div className="bg-primary/20 backdrop-blur-md px-6 py-2 rounded-full border border-primary/20 text-primary font-black uppercase italic tracking-tighter shadow-lg">
                        {isSolo ? `Level ${level}` : `Room: ${roomCode}`}
                    </div>
                </div>
                <div className="w-20" />
            </header>

            <main className="flex-1 flex flex-col items-center justify-center gap-8 z-10">
                <div className="text-center space-y-1">
                    <h2 className={cn(
                        "text-3xl font-black italic uppercase tracking-tighter flex items-center justify-center gap-3 drop-shadow-lg transition-all", 
                        isActuallyMyTurn ? 'text-rose-500 scale-110' : 'text-yellow-400'
                    )}>
                        {!isActuallyMyTurn && isSolo && <Bot className="h-6 w-6 animate-pulse" />}
                        {isActuallyMyTurn ? "Your Strategic Turn" : (isSolo ? "Estel Engine Thinking" : "Opponent Move Sequence")}
                    </h2>
                </div>

                <div className="grid grid-cols-8 gap-0 border-8 border-slate-800/80 p-1 rounded-[2.5rem] shadow-2xl bg-slate-900/60 backdrop-blur-md overflow-hidden" style={{ width: 'min(90vw, 450px)', aspectRatio: '1/1' }}>
                    {activeGame.board.map((piece: any, i: number) => {
                        const row = Math.floor(i / 8);
                        const col = i % 8;
                        const isDark = (row + col) % 2 !== 0;
                        const isSelected = selectedSquare === i;
                        const isValidMove = validMoves.some(m => m.to === i);

                        return (
                            <div key={i} onClick={() => isDark && handleSquareClick(i)} className={cn("relative flex items-center justify-center cursor-pointer transition-all duration-300", isDark ? "bg-slate-800/40 shadow-inner" : "bg-white/10", isValidMove && "bg-green-500/20")}>
                                {piece && (
                                    <div className={cn("w-[85%] h-[85%] rounded-full shadow-lg flex items-center justify-center transition-all duration-300 transform bg-gradient-to-br from-white/30 to-black/20", isSelected && "scale-110 ring-4 ring-white/50", (piece === 1 || piece === 3) ? 'bg-rose-700' : 'bg-yellow-400')}>
                                        {piece > 2 && <Crown className="h-1/2 w-[60%] text-white/90" />}
                                    </div>
                                )}
                                {isValidMove && <div className="absolute h-3 w-3 rounded-full bg-green-500 opacity-50 animate-ping" />}
                            </div>
                        );
                    })}
                </div>

                <div className="flex items-center gap-8 bg-black/60 backdrop-blur-xl p-8 rounded-[3rem] border border-white/10 shadow-2xl">
                    <PlayerScore name="YOU" count={activeGame.board.filter((p: any) => p && getPieceOwner(p) === (isSolo ? 1 : myRoleNum)).length} color="bg-rose-700" />
                    <div className="h-12 w-px bg-white/10" />
                    <PlayerScore name={isSolo ? "AI" : "FOE"} count={activeGame.board.filter((p: any) => p && getPieceOwner(p) === (isSolo ? 2 : (myRoleNum === 1 ? 2 : 1))).length} color="bg-yellow-400" />
                </div>
            </main>

            {activeGame.status === 'finished' && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-6">
                    <Card className="max-w-sm w-full bg-background border-4 border-primary/20 p-10 text-center space-y-8 rounded-[3rem] shadow-2xl animate-in zoom-in-110">
                        <Trophy className="h-24 w-24 mx-auto text-yellow-500 animate-bounce" />
                        <h2 className="text-5xl font-black italic uppercase tracking-tighter">
                            {activeGame.winnerId === 'me' ? "DOMINATION!" : "DEFEAT"}
                        </h2>
                        <Button size="lg" className="w-full h-16 text-xl rounded-full gap-3 bg-primary text-white" onClick={() => router.push('/gaming/checkers')}><RefreshCcw className="h-6 w-6" /> Back to Lobby</Button>
                    </Card>
                </div>
            )}
        </div>
    );
}

function PlayerScore({ name, count, color }: { name: string, count: number, color: string }) {
    return (
        <div className="text-center">
            <div className={cn("h-2.5 w-12 rounded-full mx-auto mb-2", color)} />
            <p className="text-[10px] font-black uppercase tracking-widest text-white/40 mb-1">{name}</p>
            <p className="text-5xl font-black italic tracking-tighter text-white">{count}</p>
        </div>
    );
}