
'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useFirebase } from '@/firebase';
import { ref, onValue, update, off } from 'firebase/database';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, ArrowLeft, Trophy, Crown, RefreshCcw, Coffee, Briefcase, Info } from 'lucide-react';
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
    initializeBoard
} from '@/lib/checkers-logic';
import { GameChat } from '@/components/game-chat';

type GameMode = 'work' | 'relax';

export default function CheckersRoomPage({ params }: { params: Promise<{ roomCode: string }> }) {
    const { roomCode } = React.use(params);
    const { database, user } = useFirebase();
    const [game, setGame] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [selectedSquare, setSelectedSquare] = useState<number | null>(null);
    const [gameMode, setGameMode] = useState<GameMode>('relax');
    
    const router = useRouter();
    const { toast } = useToast();

    useEffect(() => {
        if (!database || !roomCode) return;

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
    }, [database, roomCode, router, toast]);

    const me = user ? game?.players?.[user.uid] : null;
    const opponent = useMemo(() => {
        if (!user || !game?.players) return null;
        return Object.values(game.players).find((p: any) => p.id !== user.uid) as any;
    }, [game?.players, user?.uid]);

    const isMyTurn = game?.turn === me?.playerNum;
    const mustJump = useMemo(() => game?.board ? hasJumpsAvailable(game.board, game.turn) : false, [game]);
    
    const validMoves = useMemo(() => {
        if (!isMyTurn || selectedSquare === null) return [];
        return getValidMovesForPiece(game.board, selectedSquare, mustJump);
    }, [selectedSquare, game, isMyTurn, mustJump]);

    const handleSquareClick = (index: number) => {
        if (!isMyTurn || game.status === 'finished') return;

        const piece = game.board[index];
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
        if (!database) return;

        const { newBoard, promoted } = applyMove(game.board, move);
        let nextTurn = game.turn;
        let nextStatus = 'playing';
        let multiJumpPossible = false;

        // If it was a capture and not promoted, check for multi-jumps
        if (move.captured !== undefined && !promoted) {
            const extraJumps = getValidJumps(newBoard, move.to);
            if (extraJumps.length > 0) {
                multiJumpPossible = true;
                toast({ title: "Keep Jumping!", description: "Another capture is available." });
            }
        }

        if (!multiJumpPossible) {
            nextTurn = game.turn === 1 ? 2 : 1;
            setSelectedSquare(null);
        } else {
            setSelectedSquare(move.to);
        }

        // Win Condition Check
        const hasPieces = newBoard.some(p => p !== null && getPieceOwner(p) === nextTurn);
        if (!hasPieces) {
            nextStatus = 'finished';
        }

        await update(ref(database, `games/checkers/${roomCode}`), {
            board: newBoard,
            turn: nextTurn,
            status: nextStatus,
            lastMove: move,
            winner: nextStatus === 'finished' ? user?.uid : null
        });
    };

    const handleReset = async () => {
        if (!database) return;
        await update(ref(database, `games/checkers/${roomCode}`), {
            board: initializeBoard(),
            turn: 1,
            status: 'playing',
            winner: null,
            lastMove: null
        });
        setSelectedSquare(null);
    };

    if (isLoading) return <div className="h-screen flex items-center justify-center"><Loader2 className="animate-spin h-8 w-8 text-primary" /></div>;
    if (!game) return null;

    return (
        <div className={cn(
            "min-h-screen transition-colors duration-700 flex flex-col p-4 pb-24",
            gameMode === 'work' ? "bg-slate-50 dark:bg-slate-950" : "bg-orange-50 dark:bg-orange-950"
        )}>
            <GameChat roomCode={roomCode} gameType="checkers" />
            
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
                    <h2 className="text-2xl font-black italic uppercase tracking-tighter text-primary">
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
                    {game.board.map((piece: any, i: number) => {
                        const row = Math.floor(i / 8);
                        const col = i % 8;
                        const isDark = (row + col) % 2 !== 0;
                        const isSelected = selectedSquare === i;
                        const isValidMove = validMoves.some(m => m.to === i);
                        const isLastMove = game.lastMove?.from === i || game.lastMove?.to === i;

                        return (
                            <div 
                                key={i}
                                onClick={() => isDark && handleSquareClick(i)}
                                className={cn(
                                    "relative flex items-center justify-center cursor-pointer transition-all duration-300",
                                    isDark 
                                        ? (gameMode === 'work' ? "bg-slate-700" : "bg-emerald-950") 
                                        : (gameMode === 'work' ? "bg-slate-200" : "bg-orange-100"),
                                    isValidMove && "ring-4 ring-inset ring-primary/60 bg-primary/20",
                                    isLastMove && "ring-2 ring-inset ring-yellow-400/40"
                                )}
                            >
                                {piece && (
                                    <div className={cn(
                                        "w-[85%] h-[85%] rounded-full shadow-lg flex items-center justify-center transition-all duration-300 transform",
                                        isSelected && "scale-110 shadow-primary/50 ring-4 ring-white/50",
                                        getPieceOwner(piece) === 1 
                                            ? (gameMode === 'work' ? "bg-slate-900" : "bg-red-600")
                                            : (gameMode === 'work' ? "bg-white border-2 border-slate-300" : "bg-orange-50"),
                                        "bg-gradient-to-br from-white/10 to-transparent"
                                    )}>
                                        {(piece === 3 || piece === 4) && (
                                            <Crown className={cn(
                                                "h-1/2 w-[60%]",
                                                getPieceOwner(piece) === 1 ? "text-white/80" : "text-red-500/80"
                                            )} />
                                        )}
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>

                <div className="flex items-center gap-6">
                    <PlayerScore name="YOU" count={game.board.filter((p: any) => p && getPieceOwner(p) === me?.playerNum).length} color={me?.playerNum === 1 ? "red" : "white"} />
                    <PlayerScore name={opponent?.name || 'Opponent'} count={game.board.filter((p: any) => p && getPieceOwner(p) === (me?.playerNum === 1 ? 2 : 1)).length} color={me?.playerNum === 1 ? "white" : "red"} />
                </div>
            </main>

            {game.status === 'finished' && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md p-6">
                    <Card className="max-w-sm w-full bg-background border-4 border-primary/20 p-10 text-center space-y-8 rounded-[2.5rem] shadow-2xl animate-in zoom-in-110">
                        <div className="relative inline-block">
                             <Trophy className={cn(
                                "h-24 w-24 mx-auto",
                                game.winner === user?.uid ? "text-yellow-500 animate-bounce" : "text-muted-foreground grayscale"
                            )} />
                        </div>
                        <div>
                            <h2 className="text-5xl font-black italic uppercase tracking-tighter">
                                {game.winner === user?.uid ? "VICTORY!" : "DEFEAT"}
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

function PlayerScore({ name, count, color }: { name: string, count: number, color: 'red' | 'white' }) {
    return (
        <div className="text-center">
            <div className={cn(
                "h-3 w-12 rounded-full mx-auto mb-2",
                color === 'red' ? "bg-red-500" : "bg-orange-100 border border-muted"
            )} />
            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-1">{name}</p>
            <p className="text-3xl font-black tracking-tighter">{count}</p>
        </div>
    );
}
