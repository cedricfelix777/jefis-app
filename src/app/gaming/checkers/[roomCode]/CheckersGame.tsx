'use client';

import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useFirebase } from '@/firebase';
import { ref, onValue, update, off, serverTimestamp as rtdbTimestamp } from 'firebase/database';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { 
    ArrowLeft, 
    Trophy, 
    Crown, 
    RefreshCcw, 
    Zap, 
    HelpCircle,
    RotateCw,
    MessageSquare,
    Loader2,
    Settings2
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { 
    initializeBoard, 
    getPieceOwner, 
    getValidMovesForPiece, 
    hasJumpsAvailable, 
    applyMove, 
    getValidJumps,
    getAiMove
} from '@/lib/checkers-logic';
import { GameChat } from '@/components/game-chat';
import { audioManager } from '@/lib/audio-manager';
import { getNatureBg } from '@/lib/sensory-utils';
import { GameLoading } from '@/components/game-loading';
import { driver } from 'driver.js';
import "driver.js/dist/driver.css";

export default function CheckersGame({ params }: { params: { roomCode: string } }) {
    const { roomCode } = params;
    const searchParams = useSearchParams();
    const level = searchParams.get('level');
    const isSolo = roomCode === 'solo' || !!level;
    const lvlNum = parseInt(level || '1');
    const safeLvl = isNaN(lvlNum) ? 1 : lvlNum;
    
    const { database, user, isUserLoading } = useFirebase() || {};
    const router = useRouter();
    const { toast } = useToast();

    const [game, setGame] = useState<any>(null);
    const [localGame, setLocalGame] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [selectedSquare, setSelectedSquare] = useState<number | null>(null);
    
    // Advanced Viewport Controls
    const [rotation, setRotation] = useState(0);
    const [tilt, setTilt] = useState(25);

    const activeGame = isSolo ? localGame : game;
    const difficulty: any = level ? (safeLvl <= 10 ? 'easy' : safeLvl <= 20 ? 'medium' : 'hard') : 'medium';

    useEffect(() => {
        if (!database || isUserLoading) return;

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
        } else {
            const gameRef = ref(database, `games/checkers/${roomCode}`);
            const unsubscribe = onValue(gameRef, (snapshot) => {
                if (snapshot.exists()) {
                    setGame(snapshot.val());
                } else {
                    router.push('/gaming/checkers');
                }
                setIsLoading(false);
            });
            return () => off(gameRef, 'value', unsubscribe);
        }
    }, [database, roomCode, isSolo, user, isUserLoading, router]);

    const handleTour = () => {
        const d = driver({
            showProgress: true,
            steps: [
                { element: '#game-board', popover: { title: 'Tactical Arena', description: 'Dark squares only. Move diagonally. Jumps are mandatory!' } },
                { element: '#viewport-controls', popover: { title: 'Camera Node', description: 'Rotate and tilt the board for a better strategic angle.' } },
                { element: '#game-chat-trigger', popover: { title: 'Battle Comms', description: 'Coordinate or taunt in real-time matches.' } }
            ]
        });
        d.drive();
    };

    const executeMove = async (move: any) => {
        if (!activeGame || !activeGame.board || !database) return;
        const { newBoard } = applyMove(activeGame.board, move);
        const nextTurn = activeGame.turn === 1 ? 2 : 1;
        
        if (isSolo) {
            setLocalGame((prev: any) => ({ ...prev, board: newBoard, turn: nextTurn }));
        } else {
            await update(ref(database, `games/checkers/${roomCode}`), {
                board: newBoard,
                turn: nextTurn,
                lastMoveAt: rtdbTimestamp()
            });
        }
        audioManager.playSFX('click');
        setSelectedSquare(null);
    };

    const handleSquareClick = (idx: number) => {
        if (activeGame?.turn !== 1 && isSolo) return;
        if (selectedSquare === idx) {
            setSelectedSquare(null);
            return;
        }
        const piece = activeGame?.board[idx];
        if (piece && getPieceOwner(piece) === 1) {
            setSelectedSquare(idx);
        } else if (selectedSquare !== null) {
            executeMove({ from: selectedSquare, to: idx });
        }
    };

    if (isLoading) return <GameLoading title="Aligning Tactical Nodes" />;

    return (
        <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4 overflow-hidden relative"
             style={{ backgroundImage: `linear-gradient(rgba(0,0,0,0.8), rgba(0,0,0,0.8)), url(${getNatureBg(safeLvl)})`, backgroundSize: 'cover' }}>
            
            <header className="fixed top-0 left-0 right-0 p-6 flex justify-between items-center z-50">
                <Button variant="ghost" onClick={() => router.push('/gaming/checkers')} className="text-white rounded-full bg-white/5">
                    <ArrowLeft className="h-5 w-5" />
                </Button>
                <div className="flex gap-2">
                    <Button variant="ghost" size="icon" onClick={handleTour} className="rounded-full bg-white/5 text-white">
                        <HelpCircle className="h-5 w-5" />
                    </Button>
                </div>
            </header>

            <div 
                id="game-board"
                className="relative transition-transform duration-500 ease-out preserve-3d"
                style={{ 
                    transform: `perspective(1000px) rotateX(${tilt}deg) rotateZ(${rotation}deg)`,
                    width: 'min(90vw, 450px)',
                    aspectRatio: '1/1'
                }}
            >
                <div className="grid grid-cols-8 grid-rows-8 w-full h-full border-8 border-slate-800 rounded-[2.5rem] overflow-hidden shadow-2xl bg-slate-900">
                    {activeGame?.board.map((piece: any, i: number) => {
                        const row = Math.floor(i / 8);
                        const col = i % 8;
                        const isDark = (row + col) % 2 !== 0;
                        return (
                            <div 
                                key={i} 
                                onClick={() => handleSquareClick(i)}
                                className={cn(
                                    "flex items-center justify-center cursor-pointer transition-all",
                                    isDark ? "bg-slate-800/60" : "bg-slate-700/20",
                                    selectedSquare === i && "bg-primary/20 ring-4 ring-primary/40 inset shadow-inner"
                                )}
                            >
                                {piece && (
                                    <div className={cn(
                                        "w-4/5 h-4/5 rounded-full shadow-2xl transform transition-transform",
                                        getPieceOwner(piece) === 1 ? "bg-rose-600" : "bg-amber-500",
                                        piece > 2 && "ring-4 ring-white/50"
                                    )}>
                                        {piece > 2 && <Crown className="w-full h-full p-2 text-white/40" />}
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>

            <div id="viewport-controls" className="fixed bottom-24 left-6 right-6 max-w-sm mx-auto bg-black/40 backdrop-blur-xl p-6 rounded-[2.5rem] border border-white/10 space-y-4 shadow-2xl">
                <div className="flex items-center gap-4">
                    <RotateCw className="h-4 w-4 text-white opacity-40" />
                    <input type="range" min="0" max="360" value={rotation} onChange={e => setRotation(Number(e.target.value))} className="flex-1 accent-primary" />
                </div>
                <div className="flex items-center gap-4">
                    <Settings2 className="h-4 w-4 text-white opacity-40" />
                    <input type="range" min="0" max="60" value={tilt} onChange={e => setTilt(Number(e.target.value))} className="flex-1 accent-primary" />
                </div>
            </div>

            {!isSolo && <div id="game-chat-trigger"><GameChat roomCode={roomCode} gameType="checkers" /></div>}
        </div>
    );
}
