'use client';

import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useFirebase } from '@/firebase';
import { ref, onValue, set, update, off } from 'firebase/database';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Loader2, ArrowLeft, Trophy, X, Circle, RefreshCcw, MapPin, Copy, Check } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { audioManager } from '@/lib/audio-manager';
import { getNatureBg } from '@/lib/sensory-utils';

type Symbol = 'X' | 'O' | null;

const cityLevels: Record<string, { name: string; difficulty: string; color: string; bg: string; points: number }> = {
    '1': { name: 'Kariakoo', difficulty: 'Easy', color: 'text-green-500', bg: 'bg-green-500/5', points: 10 },
    '2': { name: 'Upanga', difficulty: 'Medium', color: 'text-yellow-500', bg: 'bg-yellow-500/5', points: 25 },
    '3': { name: 'Posta', difficulty: 'Expert', color: 'text-red-500', bg: 'bg-red-500/5', points: 50 },
    '4': { name: 'Mbezi', difficulty: 'Master', color: 'text-purple-500', bg: 'bg-purple-500/5', points: 100 },
    '5': { name: 'Masaki', difficulty: 'Legend', color: 'text-blue-600', bg: 'bg-blue-600/5', points: 250 },
};

export default function TicTacToeRoomPage({ params }: { params: Promise<{ roomCode: string }> }) {
    const { roomCode } = React.use(params);
    const searchParams = useSearchParams();
    const router = useRouter();
    const { toast } = useToast();
    const { database, user } = useFirebase();

    const isSolo = roomCode === 'solo';
    const levelId = searchParams.get('level') || '1';
    const city = cityLevels[levelId];

    const [board, setBoard] = useState<Symbol[]>(Array(9).fill(null));
    const [isXNext, setIsXNext] = useState(true);
    const [winner, setWinner] = useState<Symbol | 'draw' | null>(null);
    const [multiplayerState, setMultiplayerState] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [copied, setCopied] = useState(false);
    
    const [pointsAwarded, setPointsAwarded] = useState(false);

    // Winning Logic
    const calculateWinner = (squares: Symbol[]) => {
        const lines = [
            [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
            [0, 3, 6], [1, 4, 7], [2, 5, 8], // cols
            [0, 4, 8], [2, 4, 6]             // diags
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

    // AI Move Logic - Streamlined for speed
    const makeAIMove = useCallback((currentBoard: Symbol[]) => {
        const emptyIndices = currentBoard.map((s, i) => s === null ? i : null).filter(i => i !== null) as number[];
        if (emptyIndices.length === 0 || winner) return;

        let moveIndex: number = -1;

        if (levelId === '1') {
            moveIndex = emptyIndices[Math.floor(Math.random() * emptyIndices.length)];
        } else if (levelId === '2') {
            moveIndex = findBestMove(currentBoard, 'O') || findBestMove(currentBoard, 'X') || emptyIndices[Math.floor(Math.random() * emptyIndices.length)];
        } else {
            moveIndex = getBestMoveMinimax(currentBoard);
        }

        const newBoard = [...currentBoard];
        newBoard[moveIndex] = 'O';
        setBoard(newBoard);
        setIsXNext(true);
        audioManager.vibrate(20);
        const win = calculateWinner(newBoard);
        if (win) handleWinResult(win);
    }, [levelId, winner]);

    const handleWinResult = (res: Symbol | 'draw') => {
        setWinner(res);
        if (res === 'draw') {
            audioManager.playSFX('draw');
        } else if ((isSolo && res === 'X') || (!isSolo && multiplayerState?.players[user!.uid]?.symbol === res)) {
            audioManager.playSFX('victory');
        } else {
            audioManager.playSFX('error');
        }
    };

    function findBestMove(squares: Symbol[], symbol: Symbol) {
        const lines = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
        for (let [a,b,c] of lines) {
            if (squares[a] === symbol && squares[b] === symbol && !squares[c]) return c;
            if (squares[a] === symbol && squares[c] === symbol && !squares[b]) return b;
            if (squares[b] === symbol && squares[c] === symbol && !squares[a]) return a;
        }
        return null;
    }

    function getBestMoveMinimax(squares: Symbol[]) {
        let bestScore = -Infinity;
        let move = -1;
        for (let i = 0; i < 9; i++) {
            if (!squares[i]) {
                squares[i] = 'O';
                let score = minimax(squares, 0, false);
                squares[i] = null;
                if (score > bestScore) {
                    bestScore = score;
                    move = i;
                }
            }
        }
        return move;
    }

    function minimax(squares: Symbol[], depth: number, isMaximizing: boolean) {
        const result = calculateWinner(squares);
        if (result === 'O') return 10;
        if (result === 'X') return -10;
        if (result === 'draw') return 0;
        if (depth >= 4) return 0; // Pruning for speed

        if (isMaximizing) {
            let bestScore = -Infinity;
            for (let i = 0; i < 9; i++) {
                if (!squares[i]) {
                    squares[i] = 'O';
                    let score = minimax(squares, depth + 1, false);
                    squares[i] = null;
                    bestScore = Math.max(score, bestScore);
                }
            }
            return bestScore;
        } else {
            let bestScore = Infinity;
            for (let i = 0; i < 9; i++) {
                if (!squares[i]) {
                    squares[i] = 'X';
                    let score = minimax(squares, depth + 1, true);
                    squares[i] = null;
                    bestScore = Math.min(score, bestScore);
                }
            }
            return bestScore;
        }
    }

    useEffect(() => {
        if (!database || isSolo) {
            setIsLoading(false);
            if(isSolo) audioManager.playBGM();
            return;
        }

        const gameRef = ref(database, `games/tictactoe/${roomCode}`);
        const unsubscribe = onValue(gameRef, (snapshot) => {
            if (snapshot.exists()) {
                const data = snapshot.val();
                setMultiplayerState(data);
                setBoard(data.board || Array(9).fill(null));
                setIsXNext(data.turn === Object.keys(data.players).find(id => data.players[id].symbol === 'X'));
                const win = calculateWinner(data.board);
                if (win && !winner) handleWinResult(win);
            } else {
                router.push('/gaming/tictactoe');
            }
            setIsLoading(false);
        });
        
        audioManager.playBGM();
        return () => {
            off(gameRef, 'value', unsubscribe);
            audioManager.stopBGM();
        }
    }, [database, roomCode, isSolo, router]);

    const handleClick = (i: number) => {
        if (board[i] || winner) return;

        if (isSolo) {
            if (!isXNext) return; 
            const newBoard = [...board];
            newBoard[i] = 'X';
            setBoard(newBoard);
            setIsXNext(false);
            audioManager.vibrate(20);
            audioManager.playSFX('click');
            const win = calculateWinner(newBoard);
            if (win) {
                handleWinResult(win);
            } else {
                // Reduced AI delay for "manual" feel
                setTimeout(() => makeAIMove(newBoard), 300);
            }
        } else {
            if (!multiplayerState || multiplayerState.status === 'waiting') return;
            if (multiplayerState.turn !== user?.uid) return;

            const mySymbol = multiplayerState.players[user!.uid].symbol;
            const newBoard = [...board];
            newBoard[i] = mySymbol;
            
            update(ref(database, `games/tictactoe/${roomCode}`), {
                board: newBoard,
                turn: Object.keys(multiplayerState.players).find(id => id !== user!.uid),
                status: calculateWinner(newBoard) ? 'finished' : 'playing'
            });
        }
    };

    const resetGame = () => {
        setPointsAwarded(false);
        setBoard(Array(9).fill(null));
        setIsXNext(true);
        setWinner(null);
        if (!isSolo) {
            update(ref(database, `games/tictactoe/${roomCode}`), {
                board: Array(9).fill(null),
                turn: Object.keys(multiplayerState.players)[0],
                status: 'playing'
            });
        }
    };

    const isMyTurn = isSolo ? isXNext : multiplayerState?.turn === user?.uid;

    if (isLoading) return <div className="h-screen flex items-center justify-center"><Loader2 className="animate-spin h-8 w-8 text-blue-500" /></div>;

    return (
        <div 
            className={cn("min-h-screen flex flex-col px-4 pb-24 bg-cover bg-center")}
            style={{ backgroundImage: `linear-gradient(rgba(0,0,0,0.8), rgba(0,0,0,0.8)), url(${getNatureBg(parseInt(levelId) * 6)})` }}
        >
            <div className="container max-w-2xl mx-auto py-8">
                <div className="flex items-center justify-between mb-8 relative z-10">
                    <Button variant="ghost" onClick={() => router.push('/gaming/tictactoe')} className="text-white hover:bg-white/10 rounded-full h-10 px-4">
                        <ArrowLeft className="mr-2 h-4 w-4" /> Exit
                    </Button>
                    <div className="flex items-center gap-2 font-mono font-bold bg-background/80 backdrop-blur px-4 py-2 rounded-full border shadow-lg">
                        {isSolo ? city?.name : `ROOM: ${roomCode}`}
                    </div>
                </div>

                <div className="grid grid-cols-3 gap-4 aspect-square max-w-[400px] mx-auto relative z-10 bg-black/40 p-4 rounded-[2.5rem] backdrop-blur-md border border-white/10 shadow-2xl">
                    {board.map((symbol, i) => (
                        <button
                            key={i}
                            onClick={() => handleClick(i)}
                            className={cn(
                                "h-full w-full rounded-2xl border-4 flex items-center justify-center text-5xl font-black transition-all shadow-sm",
                                !symbol && !winner && isMyTurn ? "bg-white/5 hover:border-blue-500 hover:scale-105" : "bg-black/20 cursor-default",
                                symbol === 'X' ? "text-primary border-primary/20" : symbol === 'O' ? "text-blue-500 border-blue-500/20" : "border-transparent"
                            )}
                        >
                            {symbol === 'X' && <X className="h-16 w-16 animate-in fade-in zoom-in duration-300" />}
                            {symbol === 'O' && <Circle className="h-14 w-14 animate-in fade-in zoom-in duration-300" />}
                        </button>
                    ))}
                </div>

                <div className="text-center mt-12">
                    <p className="text-white/60 font-bold uppercase tracking-widest text-xs">
                        {winner ? (winner === 'draw' ? "Stalemate" : `Winner: ${winner}`) : (isMyTurn ? "Ready for Action" : "Estel Thinking...")}
                    </p>
                </div>
            </div>

            {winner && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-in fade-in duration-500">
                    <div className="bg-background p-12 rounded-3xl shadow-2xl text-center border-4 border-blue-500/20 animate-in zoom-in duration-300 scale-110 max-w-sm mx-4">
                        <Trophy className="h-20 w-20 text-yellow-500 mx-auto mb-6 animate-bounce" />
                        <h2 className="text-4xl font-black italic uppercase tracking-tighter mb-2 text-primary">
                            {winner === 'draw' ? "IT'S A DRAW" : (isSolo ? (winner === 'X' ? `VICTORY!` : "ESTEL WINS") : `PLAYER ${winner} WINS`)}
                        </h2>
                        <div className="flex flex-col gap-3 mt-8">
                            <Button size="lg" className="rounded-full h-14 text-lg gap-2 shadow-lg" onClick={resetGame}>
                                <RefreshCcw className="h-5 w-5" /> Play Again
                            </Button>
                            <Button variant="ghost" className="rounded-full h-12" onClick={() => router.push('/gaming/tictactoe')}>
                                Back to Lobby
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
