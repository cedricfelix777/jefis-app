
'use client';

import { useState, useMemo, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ArrowLeft, Gamepad2, User, Trophy, RefreshCcw, Info, Crown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { initializeBoard, getValidMoves, applyMove, getAiMove, getPieceOwner, type Board, type Move } from '@/lib/checkers-logic';

export default function CheckersGame() {
    const [status, setStatus] = useState<'lobby' | 'playing' | 'finished'>('lobby');
    const [board, setBoard] = useState<Board>(initializeBoard());
    const [turn, setTurn] = useState<1 | 2>(1); // 1: Player, 2: AI
    const [selectedSquare, setSelectedSquare] = useState<number | null>(null);
    const [winner, setWinner] = useState<number | null>(null);
    const router = useRouter();

    const validMoves = useMemo(() => {
        if (selectedSquare === null || turn !== 1) return [];
        return getValidMoves(board, selectedSquare);
    }, [selectedSquare, board, turn]);

    const handleSquareClick = (index: number) => {
        if (status !== 'playing' || turn !== 1) return;

        const piece = board[index];
        const move = validMoves.find(m => m.to === index);

        if (move) {
            executeMove(move);
            return;
        }

        if (piece && getPieceOwner(piece) === 1) {
            setSelectedSquare(index);
        } else {
            setSelectedSquare(null);
        }
    };

    const executeMove = (move: Move) => {
        const nextBoard = applyMove(board, move);
        setBoard(nextBoard);
        setSelectedSquare(null);
        setTurn(prev => (prev === 1 ? 2 : 1));

        // Check for victory
        const hasOpponentPieces = nextBoard.some(p => p && getPieceOwner(p) === (turn === 1 ? 2 : 1));
        if (!hasOpponentPieces) {
            setStatus('finished');
            setWinner(turn);
        }
    };

    // AI Turn Effect
    useEffect(() => {
        if (status === 'playing' && turn === 2) {
            const timer = setTimeout(() => {
                const move = getAiMove(board);
                if (move) {
                    executeMove(move);
                } else {
                    setStatus('finished');
                    setWinner(1);
                }
            }, 800);
            return () => clearTimeout(timer);
        }
    }, [turn, status, board]);

    if (status === 'lobby') {
        return (
            <div className="container max-w-4xl mx-auto py-12 px-4 pb-24 text-center">
                <Button variant="ghost" className="mb-8" onClick={() => router.push('/gaming')}><ArrowLeft className="mr-2 h-4 w-4" /> Exit</Button>
                <div className="bg-primary/10 p-6 rounded-full inline-block mb-4 relative">
                    <Gamepad2 className="h-16 w-16 text-primary" />
                    <div className="absolute -top-1 -right-1 bg-red-500 h-6 w-6 rounded-full border-2 border-background animate-pulse" />
                </div>
                <h1 className="text-6xl font-black italic uppercase tracking-tighter text-primary mb-2">Classic Checkers</h1>
                <p className="text-muted-foreground mb-12 max-w-md mx-auto">Master the diagonals. Jumps are mandatory, strategy is essential. Play against Estel AI now.</p>
                
                <div className="grid md:grid-cols-2 gap-8 mb-12">
                    <Card className="border-primary/20 bg-primary/5">
                        <CardHeader><CardTitle className="flex items-center gap-2 uppercase tracking-tighter"><Info className="h-5 w-5" /> Rules</CardTitle></CardHeader>
                        <CardContent className="text-left text-sm space-y-2 font-medium opacity-80">
                            <li>Move pieces diagonally forward on dark squares.</li>
                            <li>Jump over opponent pieces to capture them.</li>
                            <li>Reach the back row to promote to a KING.</li>
                            <li>Kings can move and jump backwards.</li>
                        </CardContent>
                    </Card>
                    <Card className="flex flex-col justify-center items-center p-8 bg-card shadow-2xl rounded-[2.5rem] border-2 border-primary/10">
                        <User className="h-12 w-12 mb-4 opacity-20" />
                        <h2 className="text-xl font-black uppercase italic tracking-tighter mb-6">Solo Practice</h2>
                        <Button size="lg" className="w-full h-16 rounded-2xl text-xl font-black uppercase tracking-widest shadow-xl" onClick={() => setStatus('playing')}>Start Practice</Button>
                    </Card>
                </div>
            </div>
        );
    }

    return (
        <div className="container max-w-5xl mx-auto py-8 px-4 pb-32 flex flex-col items-center">
            <header className="w-full flex items-center justify-between mb-12">
                <Button variant="ghost" onClick={() => setStatus('lobby')}><ArrowLeft className="mr-2 h-4 w-4" /> Quit Game</Button>
                <div className="flex items-center gap-4 bg-muted/50 px-6 py-2 rounded-full border shadow-inner">
                    <div className={cn("flex items-center gap-2", turn === 1 ? "text-primary scale-110 font-black" : "opacity-40")}>
                        <div className="h-3 w-3 rounded-full bg-red-600" /> YOU
                    </div>
                    <div className="h-4 w-px bg-border" />
                    <div className={cn("flex items-center gap-2", turn === 2 ? "text-blue-600 scale-110 font-black" : "opacity-40")}>
                        ESTEL AI <div className="h-3 w-3 rounded-full bg-slate-900" />
                    </div>
                </div>
                <Button variant="outline" size="icon" onClick={() => { setBoard(initializeBoard()); setTurn(1); }}><RefreshCcw /></Button>
            </header>

            <div className="relative group p-4 bg-slate-800 rounded-[2.5rem] shadow-[0_40px_100px_rgba(0,0,0,0.4)] border-[12px] border-slate-700">
                <div className="grid grid-cols-8 gap-0 w-[min(90vw,480px)] aspect-square bg-slate-900 rounded-xl overflow-hidden">
                    {board.map((piece, i) => {
                        const row = Math.floor(i / 8);
                        const col = i % 8;
                        const isDark = (row + col) % 2 !== 0;
                        const isSelected = selectedSquare === i;
                        const isValidMove = validMoves.some(m => m.to === i);
                        
                        return (
                            <div 
                                key={i} 
                                onClick={() => isDark && handleSquareClick(i)}
                                className={cn(
                                    "relative flex items-center justify-center cursor-pointer transition-all",
                                    isDark ? "bg-slate-700" : "bg-slate-200",
                                    isValidMove && "bg-green-500/20 shadow-[inset_0_0_20px_rgba(34,197,94,0.4)]",
                                    isSelected && "bg-primary/20"
                                )}
                            >
                                {piece && (
                                    <div className={cn(
                                        "w-[80%] h-[80%] rounded-full shadow-2xl flex items-center justify-center transition-transform",
                                        getPieceOwner(piece) === 1 ? "bg-gradient-to-br from-red-500 to-red-700 border-4 border-white/20" : "bg-gradient-to-br from-slate-800 to-black border-4 border-white/10",
                                        isSelected && "scale-110 ring-4 ring-white/50"
                                    )}>
                                        {(piece === 3 || piece === 4) && <Crown className="h-1/2 w-1/2 text-white/50" />}
                                    </div>
                                )}
                                {isValidMove && <div className="absolute h-3 w-3 rounded-full bg-green-500 animate-ping" />}
                            </div>
                        );
                    })}
                </div>
            </div>

            {status === 'finished' && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md animate-in fade-in duration-500">
                    <Card className="max-w-sm w-full bg-background p-12 text-center rounded-[3rem] border-4 border-primary/20 shadow-[0_0_80px_rgba(var(--primary),0.3)] scale-110">
                        <Trophy className="h-24 w-24 text-yellow-500 mx-auto mb-6 animate-bounce" />
                        <h2 className="text-5xl font-black italic uppercase tracking-tighter mb-4 text-primary">
                            {winner === 1 ? "VICTORY!" : "DEFEAT"}
                        </h2>
                        <p className="text-muted-foreground font-bold mb-10 leading-tight">The board has been conquered. What's your next move?</p>
                        <Button size="lg" className="w-full h-16 rounded-2xl text-xl font-black uppercase" onClick={() => { setBoard(initializeBoard()); setStatus('playing'); setTurn(1); }}>Play Again</Button>
                    </Card>
                </div>
            )}
        </div>
    );
}
