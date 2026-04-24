
'use client';

import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useFirebase } from '@/firebase';
import { ref, onValue, update, off } from 'firebase/database';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, ArrowLeft, Trophy, Crown, RefreshCcw, Coffee, Briefcase, Info, Bot } from 'lucide-react';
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

type GameMode = 'work' | 'relax';

export default function CheckersRoomPage({ params }: { params: Promise<{ roomCode: string }> }) {
    const { roomCode } = React.use(params);
    const searchParams = useSearchParams();
    const { database, user } = useFirebase();
    const router = useRouter();
    const { toast } = useToast();

    const isSolo = roomCode === 'solo';
    const difficulty = (searchParams.get('difficulty') as 'easy' | 'medium' | 'hard') || 'medium';

    const [game, setGame] = useState<any>(null);
    const [localGame, setLocalGame] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [selectedSquare, setSelectedSquare] = useState<number | null>(null);
    const [gameMode, setGameMode] = useState<GameMode>('relax');

    const activeGame = isSolo ? localGame : game;

    // Initialization for Solo Mode
    useEffect(() => {
        if (isSolo) {
            setLocalGame({
                board: initializeBoard(),
                turn: 1,
                status: 'playing',
                players: {
                    'you': { id: 'you', name: 'You', playerNum: 1 },
                    'ai': { id: 'ai', name: `Estel AI (${difficulty})`, playerNum: 2, isBot: true }
                }
            });
            setIsLoading(false);
        }
    }, [isSolo, difficulty]);

    // Firebase Sync for Online Mode
    useEffect(() => {
        if (!database || !roomCode || isSolo) return;

        const gameRef = ref(database, `games/checkers/${roomCode}`);
        const unsubscribe = onValue(gameRef, (snapshot) => {
            if (snapshot.exists()) {
                setGame(snapshot.val());
            } else {
                router.push('/gaming/checkers');
                toast({ variant: 'destructive', title: 'Room closed' });
            }
            setIsLoading(false);
        });

        return () => off(gameRef, 'value', unsubscribe);
    }, [database, roomCode, router, toast, isSolo]);

    // AI Turn Handler
    useEffect(() => {
        if (isSolo && localGame?.status === 'playing' && localGame.turn === 2) {
            const aiTimeout = setTimeout(() => {
                handleAiMove();
            }, 1000);
            return () => clearTimeout(aiTimeout);
        }
    }, [isSolo, localGame?.turn, localGame?.status]);

    const handleAiMove = useCallback(() => {
        if (!localGame) return;
        const move = getAiMove(localGame.board, 2, difficulty);
        if (move) {
            executeMove(move);
        } else {
            // No moves left for AI
            setLocalGame((prev: any) => ({ ...prev, status: 'finished', winner: 'you' }));
        }
    }, [localGame, difficulty]);

    const me = isSolo ? activeGame?.players['you'] : (user ? activeGame?.players?.[user.uid] : null);
    const opponent = useMemo(() => {
        if (!activeGame?.players) return null;
        const otherId = Object.keys(activeGame.players).find(id => id !== (isSolo ? 'you' : user?.uid));
        return activeGame.players[otherId!];
    }, [activeGame?.players, user?.uid, isSolo]);

    const isMyTurn = activeGame?.turn === me?.playerNum;
    const mustJump = useMemo(() => activeGame?.board ? hasJumpsAvailable(activeGame.board, activeGame.turn) : false, [activeGame]);
    
    const validMoves = useMemo(() => {
        if (!isMyTurn || selectedSquare === null || !activeGame?.board) return [];
        return getValidMovesForPiece(activeGame.board, selectedSquare, mustJump);
    }, [selectedSquare, activeGame, isMyTurn, mustJump]);

    const handleSquareClick = (index: number) => {
        if (!isMyTurn || activeGame.status === 'finished') return;

        const piece = activeGame.board[index];
        const move = validMoves.find(m => m.to === index);

        if (move) {
            executeMove(move);
            return;
        }

        if (piece && getPieceOwner(piece) === me?.playerNum) {
            setSelectedSquare(index);
        } else {
            setSelectedSquare(null);
        }
    };

    const executeMove = async (move: Move) => {
        const { newBoard, promoted } = applyMove(activeGame.board, move);
        let nextTurn = activeGame.turn;
        let nextStatus = 'playing';
        let multiJumpPossible = false;

        // If it was a capture and not promoted, check for multi-jumps
        if (move.captured !== undefined && !promoted) {
            const extraJumps = getValidJumps(newBoard, move.to);
            if (extraJumps.length > 0) {
                multiJumpPossible = true;
                if (isMyTurn || isSolo) toast({ title: "Keep Jumping!", description: "Another capture is available." });
            }
        }

        if (!multiJumpPossible) {
            nextTurn = activeGame.turn === 1 ? 2 : 1;
            setSelectedSquare(null);
        } else {
            setSelectedSquare(move.to);
        }

        // Win Condition Check
        const hasPieces = newBoard.some(p => p !== null && getPieceOwner(p) === nextTurn);
        if (!hasPieces) {
            nextStatus = 'finished';
        }

        const updates = {
            board: newBoard,
            turn: nextTurn,
            status: nextStatus,
            lastMove: move,
            winner: nextStatus === 'finished' ? (nextTurn === 1 ? opponent?.id : me?.id) : null
        };

        if (isSolo) {
            setLocalGame((prev: any) => ({ ...prev, ...updates }));
        } else if (database) {
            await update(ref(database, `games/checkers/${roomCode}`), updates);
        }
    };

    const handleReset = async () => {
        const fresh = {
            board: initializeBoard(),
            turn: 1,
            status: 'playing',
            winner: null,
            lastMove: null
        };
        if (isSolo) {
            setLocalGame((prev: any) => ({ ...prev, ...fresh }));
        } else if (database) {
            await update(ref(database, `games/checkers/${roomCode}`), fresh);
        }
        setSelectedSquare(null);
    };

    if (isLoading) return <div className="h-screen flex items-center justify-center"><Loader2 className="animate-spin h-8 w-8 text-primary" /></div>;
    if (!activeGame) return null;

    return (
        <div className={cn(
            "min-h-screen transition-colors duration-700 flex flex-col p-4 pb-24",
            gameMode === 'work' ? "bg-slate-50 dark:bg-slate-950" : "bg-orange-50 dark:bg-orange-950"
        )}>
            {!isSolo && <GameChat roomCode={roomCode} gameType="checkers" />}
            
            <header className="max-w-xl mx-auto w-full flex items-center justify-between py-6">
                <Button variant="ghost" onClick={() => router.push('/gaming/checkers')}>
                    <ArrowLeft className="mr-2 h-4 w-4" /> Quit
                </Button>
                
                <div className="flex bg-muted p-1 rounded-full border">
                    <Button 
                        variant={gameMode === 'work' ? 'secondary' : 'ghost'} 
                        size="sm" 
                        className="rounded-full h-8 px-4"
                        onClick={() => setGameMode('work')}
                    >
                        <Briefcase className="h-4 w-4 mr-2" /> Work
                    </Button>
                    <Button 
                        variant={gameMode === 'relax' ? 'secondary' : 'ghost'} 
                        size="sm" 
                        className="rounded-full h-8 px-4"
                        onClick={() => setGameMode('relax')}
                    >
                        <Coffee className="h-4 w-4 mr-2" /> Relax
                    </Button>
                </div>
            </header>

            <main className="flex-1 flex flex-col items-center justify-center gap-8">
                <div className="text-center space-y-2">
                    <h2 className={cn(
                        "text-2xl font-black italic uppercase tracking-tighter flex items-center justify-center gap-2",
                        activeGame.turn === 1 ? "text-red-500" : "text-yellow-500"
                    )}>
                        {!isMyTurn && opponent?.isBot && <Bot className="h-5 w-5 animate-pulse" />}
                        {isMyTurn ? "Your Turn" : `${opponent?.name || 'Opponent'}'s Turn`}
                    </h2>
                    {mustJump && isMyTurn && (
                        <div className="flex items-center justify-center gap-2 text-red-500 font-bold text-xs uppercase animate-pulse">
                            <Info className="h-3 w-3" /> Capture Mandatory!
                        </div>
                    )}
                </div>

                <div 
                    className={cn(
                        "grid grid-cols-8 gap-0 border-8 p-1 rounded-xl shadow-2xl transition-all duration-500",
                        gameMode === 'work' ? "bg-slate-400 border-slate-200" : "bg-amber-900 border-orange-900"
                    )}
                    style={{ width: 'min(90vw, 450px)', aspectRatio: '1/1' }}
                >
                    {activeGame.board.map((piece: any, i: number) => {
                        const row = Math.floor(i / 8);
                        const col = i % 8;
                        const isDark = (row + col) % 2 !== 0;
                        const isSelected = selectedSquare === i;
                        const isValidMove = validMoves.some(m => m.to === i);
                        const isLastMove = activeGame.lastMove?.from === i || activeGame.lastMove?.to === i;
                        
                        // Interaction colors match player turn
                        const interactionColor = activeGame.turn === 1 ? "ring-red-500/60 bg-red-500/10" : "ring-yellow-400/60 bg-yellow-400/10";

                        return (
                            <div 
                                key={i}
                                onClick={() => isDark && handleSquareClick(i)}
                                className={cn(
                                    "relative flex items-center justify-center cursor-pointer transition-all duration-300",
                                    isDark 
                                        ? (gameMode === 'work' ? "bg-slate-700" : "bg-emerald-950") 
                                        : (gameMode === 'work' ? "bg-slate-200" : "bg-orange-100"),
                                    isValidMove && cn("ring-4 ring-inset", interactionColor),
                                    isLastMove && "ring-2 ring-inset ring-amber-500/40"
                                )}
                            >
                                {piece && (
                                    <div className={cn(
                                        "w-[85%] h-[85%] rounded-full shadow-lg flex items-center justify-center transition-all duration-300 transform",
                                        isSelected && cn(
                                            "scale-110 ring-4 ring-white/50",
                                            getPieceOwner(piece) === 1 ? "shadow-red-500/50" : "shadow-yellow-400/50"
                                        ),
                                        getPieceOwner(piece) === 1 
                                            ? "bg-red-500" 
                                            : "bg-yellow-400",
                                        "bg-gradient-to-br from-white/20 to-transparent"
                                    )}>
                                        {(piece === 3 || piece === 4) && (
                                            <Crown className={cn(
                                                "h-1/2 w-[60%]",
                                                getPieceOwner(piece) === 1 ? "text-white/90" : "text-black/60"
                                            )} />
                                        )}
                                    </div>
                                )}
                                {isValidMove && (
                                    <div className={cn(
                                        "absolute h-3 w-3 rounded-full opacity-50",
                                        activeGame.turn === 1 ? "bg-red-500" : "bg-yellow-400"
                                    )} />
                                )}
                            </div>
                        );
                    })}
                </div>

                <div className="flex items-center gap-6">
                    <PlayerScore 
                        name="YOU" 
                        count={activeGame.board.filter((p: any) => p && getPieceOwner(p) === me?.playerNum).length} 
                        color={me?.playerNum === 1 ? "red" : "yellow"} 
                    />
                    <PlayerScore 
                        name={opponent?.name || 'Opponent'} 
                        count={activeGame.board.filter((p: any) => p && getPieceOwner(p) === (me?.playerNum === 1 ? 2 : 1)).length} 
                        color={me?.playerNum === 1 ? "yellow" : "red"} 
                    />
                </div>
            </main>

            {activeGame.status === 'finished' && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md p-6">
                    <Card className="max-w-sm w-full bg-background border-4 border-primary/20 p-10 text-center space-y-8 rounded-[2.5rem] shadow-2xl animate-in zoom-in-110">
                        <div className="relative inline-block">
                             <Trophy className={cn(
                                "h-24 w-24 mx-auto",
                                activeGame.winner === (isSolo ? 'you' : user?.uid) ? "text-yellow-500 animate-bounce" : "text-muted-foreground grayscale"
                            )} />
                        </div>
                        <div>
                            <h2 className="text-5xl font-black italic uppercase tracking-tighter">
                                {activeGame.winner === (isSolo ? 'you' : user?.uid) ? "VICTORY!" : "DEFEAT"}
                            </h2>
                            <p className="text-muted-foreground font-bold mt-2">Checkmate on the checkers board!</p>
                        </div>
                        <div className="grid gap-3">
                            <Button size="lg" className="w-full h-16 text-xl rounded-full gap-3 bg-primary" onClick={handleReset}>
                                <RefreshCcw className="h-6 w-6" /> Play Again
                            </Button>
                            <Button variant="ghost" className="w-full text-muted-foreground font-bold" onClick={() => router.push('/gaming/checkers')}>
                                Back to Lobby
                            </Button>
                        </div>
                    </Card>
                </div>
            )}
        </div>
    );
}

function PlayerScore({ name, count, color }: { name: string, count: number, color: string }) {
    const colorClasses: Record<string, string> = {
        red: "bg-red-500",
        yellow: "bg-yellow-400",
    };

    return (
        <div className="text-center">
            <div className={cn(
                "h-3 w-12 rounded-full mx-auto mb-2 shadow-sm",
                colorClasses[color] || "bg-muted"
            )} />
            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-1">{name}</p>
            <p className="text-3xl font-black tracking-tighter">{count}</p>
        </div>
    );
}
