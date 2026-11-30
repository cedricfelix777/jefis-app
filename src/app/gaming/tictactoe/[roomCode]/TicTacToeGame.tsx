"use client";

import React, { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useFirebase } from '@/firebase';
import { ref, onValue, update, off } from 'firebase/database';
import { Button } from '@/components/ui/button';
import { Trophy, X, Circle, RefreshCcw, Zap, ArrowLeft, Loader2, MessageSquare } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { audioManager } from '@/lib/audio-manager';
import { getNatureBg } from '@/lib/sensory-utils';
import { GameLoading } from '@/components/game-loading';
import { GameChat } from '@/components/game-chat';

/**
 * @fileOverview High-Performance Core for Tic-Tac-Toe.
 * Hardened with Multi-Seat RTDB Pulse and Integrated Battle Comms.
 */

type Symbol = 'X' | 'O' | null;

export default function TicTacToeGame({ params }: { params: { roomCode: string } }) {
    const { roomCode } = params;
    const router = useRouter();
    const { toast } = useToast();
    const { database, user, isUserLoading } = useFirebase() || {};

    const [board, setBoard] = useState<Symbol[]>(Array(9).fill(null));
    const [winner, setWinner] = useState<Symbol | 'draw' | null>(null);
    const [multiplayerState, setMultiplayerState] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);

    const calculateWinner = (squares: Symbol[]) => {
        const lines = [
            [0, 1, 2], [3, 4, 5], [6, 7, 8],
            [0, 3, 6], [1, 4, 7], [2, 5, 8],
            [0, 4, 8], [2, 4, 6]
        ];
        for (let i = 0; i < lines.length; i++) {
            const [a, b, c] = lines[i];
            if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
                return squares[a];
            }
        }
        if (squares.every(s => s !== null)) return 'draw';
        return null;
    };

    const handleWinResult = useCallback((res: Symbol | 'draw') => {
        setWinner(res);
        if (res === 'draw') {
            audioManager.playSFX('pop');
        } else if (multiplayerState?.players[user?.uid || '']?.symbol === res) {
            audioManager.playSFX('victory');
        } else {
            audioManager.playSFX('error');
        }
    }, [multiplayerState, user]);

    useEffect(() => {
        if (!database || !roomCode) return;

        const gameRef = ref(database, `games/tictactoe/${roomCode}`);
        const unsubscribe = onValue(gameRef, (snapshot) => {
            if (snapshot.exists()) {
                const data = snapshot.val();
                setMultiplayerState(data);
                setBoard(data.board || Array(9).fill(null));
                
                const win = calculateWinner(data.board || Array(9).fill(null));
                if (win && !winner) handleWinResult(win);
                
                setIsLoading(false);
            } else {
                router.push('/gaming/tictactoe');
            }
        });
        
        audioManager.playBGM('electronic');
        return () => {
            off(gameRef, 'value', unsubscribe);
            audioManager.stopBGM();
        }
    }, [database, roomCode, router, winner, handleWinResult]);

    const handleClick = (i: number) => {
        if (!user || board[i] || winner || !multiplayerState || !database) return;
        if (multiplayerState.status === 'waiting' || multiplayerState.turn !== user.uid) return;

        const mySymbol = multiplayerState.players[user.uid].symbol;
        const newBoard = [...board];
        newBoard[i] = mySymbol;
        
        const winResult = calculateWinner(newBoard);
        
        update(ref(database, `games/tictactoe/${roomCode}`), {
            board: newBoard,
            turn: Object.keys(multiplayerState.players).find(id => id !== user.uid),
            status: winResult ? 'finished' : 'playing'
        });
        
        audioManager.playSFX('click');
        audioManager.vibrate(20);
    };

    const resetGame = () => {
        if (!database || !roomCode || !multiplayerState) return;
        update(ref(database, `games/tictactoe/${roomCode}`), {
            board: Array(9).fill(null),
            turn: Object.keys(multiplayerState.players)[0],
            status: 'playing'
        });
        setWinner(null);
    };

    if (isLoading || isUserLoading) {
        return <GameLoading title="Establishing Neural Duel" />;
    }

    const isMyTurn = multiplayerState?.turn === user?.uid;
    const opponent = Object.values(multiplayerState?.players || {}).find((p: any) => p.id !== user?.uid) as any;

    return (
        <div 
            className="min-h-screen flex flex-col px-4 pb-24 bg-cover bg-center transition-all duration-1000"
            style={{ backgroundImage: `linear-gradient(rgba(0,0,0,0.85), rgba(0,0,0,0.85)), url(${getNatureBg(12)})` }}
        >
            <GameChat roomCode={roomCode} gameType="tictactoe" />

            <div className="container max-w-2xl mx-auto py-8 space-y-12">
                <div className="flex items-center justify-between relative z-10">
                    <Button variant="ghost" onClick={() => router.push('/gaming/tictactoe')} className="text-white hover:bg-white/10 rounded-full h-10 px-4">
                        <ArrowLeft className="mr-2 h-4 w-4" /> Exit
                    </Button>
                    <div className="flex items-center gap-2 font-mono font-bold bg-black/40 backdrop-blur-md px-6 py-2 rounded-full border border-white/10 shadow-2xl text-white">
                        ROOM: {roomCode}
                    </div>
                </div>

                <div className="flex justify-center gap-4">
                    <PlayerScore name="YOU" symbol={multiplayerState?.players[user?.uid || '']?.symbol} active={isMyTurn} />
                    <div className="w-px h-12 bg-white/10" />
                    <PlayerScore name={opponent?.name || 'WAITING'} symbol={opponent?.symbol} active={!isMyTurn && multiplayerState?.status !== 'waiting'} />
                </div>

                <div className="grid grid-cols-3 gap-4 aspect-square max-w-[400px] mx-auto relative z-10 bg-black/40 p-5 rounded-[3rem] backdrop-blur-xl border-4 border-white/5 shadow-2xl">
                    {board.map((symbol, i) => (
                        <button
                            key={i}
                            onClick={() => handleClick(i)}
                            className={cn(
                                "h-full w-full rounded-2xl border-4 flex items-center justify-center transition-all shadow-inner",
                                !symbol && !winner && isMyTurn ? "bg-white/5 hover:border-primary hover:scale-105" : "bg-black/20 cursor-default",
                                symbol === 'X' ? "text-primary border-primary/20" : symbol === 'O' ? "text-blue-500 border-blue-500/20" : "border-transparent"
                            )}
                        >
                            {symbol === 'X' && <X className="h-16 w-16 animate-in fade-in zoom-in duration-300" />}
                            {symbol === 'O' && <Circle className="h-14 w-14 animate-in fade-in zoom-in duration-300" />}
                        </button>
                    ))}
                </div>

                <div className="text-center">
                    <div className={cn(
                        "inline-flex items-center gap-2 px-6 py-2 rounded-full border-2 transition-all",
                        isMyTurn ? "bg-primary/20 border-primary text-primary" : "bg-white/5 border-white/5 text-white/40"
                    )}>
                        {isMyTurn ? <Zap className="h-4 w-4 animate-pulse" /> : <Loader2 className="h-4 w-4 animate-spin" />}
                        <span className="text-xs font-black uppercase tracking-widest">
                            {isMyTurn ? "Your Tactical Phase" : (multiplayerState?.status === 'waiting' ? "Awaiting Challenger" : "Opponent Move Sequence")}
                        </span>
                    </div>
                </div>
            </div>

            {winner && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md animate-in fade-in duration-500">
                    <div className="bg-background p-12 rounded-[3rem] shadow-2xl text-center border-4 border-primary/20 animate-in zoom-in duration-300 scale-110 max-w-sm mx-4">
                        <Trophy className="h-20 w-20 text-yellow-500 mx-auto mb-6 animate-bounce" />
                        <h2 className="text-4xl font-black italic uppercase tracking-tighter mb-2 text-primary">
                            {winner === 'draw' ? "STALEMATE" : (multiplayerState?.players[user?.uid || '']?.symbol === winner ? "DOMINATION!" : "DEFEAT")}
                        </h2>
                        <div className="flex flex-col gap-3 mt-8">
                            <Button size="lg" className="rounded-full h-14 text-lg font-black uppercase italic gap-2 shadow-xl bg-primary text-white" onClick={resetGame}>
                                <RefreshCcw className="h-5 w-5" /> Replay Duel
                            </Button>
                            <Button variant="ghost" className="rounded-full h-12 font-black uppercase text-xs" onClick={() => router.push('/gaming/tictactoe')}>
                                Back to Hub
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

function PlayerScore({ name, symbol, active }: { name: string, symbol: string, active: boolean }) {
    return (
        <div className={cn("text-center transition-all", active ? "scale-110" : "opacity-40 grayscale")}>
            <div className={cn("h-10 w-10 rounded-xl flex items-center justify-center mx-auto mb-1 border-2", symbol === 'X' ? "text-primary border-primary/20 bg-primary/10" : "text-blue-500 border-blue-500/20 bg-blue-500/10")}>
                {symbol === 'X' ? <X className="h-6 w-6" /> : symbol === 'O' ? <Circle className="h-5 w-5" /> : '?'}
            </div>
            <p className="text-[10px] font-black uppercase tracking-widest text-white">{name}</p>
        </div>
    );
}
