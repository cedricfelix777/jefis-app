
'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useFirebase, useDoc, useMemoFirebase } from '@/firebase';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { 
  Loader2, 
  ArrowLeft, 
  Eye, 
  Timer, 
  RotateCcw, 
  Undo2, 
  HelpCircle, 
  Trophy, 
  ChevronRight, 
  AlertTriangle,
  Zap,
  Check
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { puzzleImages, type LevelConfig, type Mechanic } from '@/lib/swap-puzzle-data';
import { audioManager } from '@/lib/audio-manager';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogClose } from '@/components/ui/dialog';

export default function SwapPuzzleGameplay({ params: paramsPromise }: { params: Promise<{ levelId: string }> }) {
    const { levelId: levelIdStr } = React.use(paramsPromise);
    const levelId = parseInt(levelIdStr);
    const { user, firestore } = useFirebase();
    const router = useRouter();
    const { toast } = useToast();

    const config = useMemo(() => puzzleImages.find(l => l.id === levelId)!, [levelId]);

    // Game State
    const [tiles, setTiles] = useState<{ id: number, currentPos: number, rotation: number }[]>([]);
    const [selectedTile, setSelectedTile] = useState<number | null>(null);
    const [moves, setMoves] = useState(0);
    const [timeLeft, setTimeLeft] = useState(config.timeLimit);
    const [status, setStatus] = useState<'playing' | 'won' | 'lost'>('playing');
    const [showReference, setShowReference] = useState(false);
    const [history, setHistory] = useState<any[]>([]);
    const [isCheated, setIsCheated] = useState(false);

    // Initial Shuffle
    useEffect(() => {
        const total = config.gridSize * config.gridSize;
        let initialTiles = Array.from({ length: total }, (_, i) => ({ id: i, currentPos: i, rotation: 0 }));
        
        if (config.mechanic === 'swap') {
            // Fisher-Yates shuffle
            for (let i = initialTiles.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [initialTiles[i].currentPos, initialTiles[j].currentPos] = [initialTiles[j].currentPos, initialTiles[i].currentPos];
            }
        } else {
            // Random rotations for rotation mechanic
            initialTiles = initialTiles.map(t => ({ ...t, rotation: Math.floor(Math.random() * 4) }));
        }

        setTiles(initialTiles);
        audioManager.playBGM('puzzle-calm');
        return () => audioManager.stopBGM();
    }, [config]);

    // Timer Logic
    useEffect(() => {
        if (status !== 'playing' || timeLeft <= 0) return;
        const timer = setInterval(() => {
            setTimeLeft(prev => {
                if (prev === 31) {
                    audioManager.playSFX('time-warning');
                    audioManager.vibrate(200);
                }
                if (prev <= 1) {
                    setStatus('lost');
                    audioManager.playSFX('game-over');
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);
        return () => clearInterval(timer);
    }, [status, timeLeft]);

    const checkWin = useCallback((currentTiles: typeof tiles) => {
        const isWon = currentTiles.every(t => t.id === t.currentPos && t.rotation === 0);
        if (isWon) {
            setStatus('won');
            audioManager.playSFX('level-complete');
            audioManager.vibrate([150, 50, 150, 50, 150]);
            handleSaveProgress(currentTiles);
        }
    }, [config]);

    const handleSaveProgress = async (finalTiles: typeof tiles) => {
        if (!user || !firestore) return;
        const xp = isCheated ? 0 : Math.max(100, 500 + (timeLeft * 2) - (moves * 5));
        await setDoc(doc(firestore, 'users', user.uid, 'gameProgress', 'swapPuzzle', 'soleLevels', levelId.toString()), {
            completed: true,
            bestTime: config.timeLimit - timeLeft,
            bestMoves: moves,
            xpEarned: xp,
            isCheated,
            completedAt: serverTimestamp()
        });
    };

    const handleTileAction = (index: number) => {
        if (status !== 'playing') return;

        if (config.mechanic === 'swap') {
            if (selectedTile === null) {
                setSelectedTile(index);
                audioManager.playSFX('tile-tap');
                audioManager.vibrate(30);
            } else if (selectedTile === index) {
                setSelectedTile(null);
            } else {
                // Swap
                const newTiles = [...tiles];
                const tile1 = newTiles.find(t => t.currentPos === selectedTile)!;
                const tile2 = newTiles.find(t => t.currentPos === index)!;
                
                setHistory(prev => [...prev.slice(-2), JSON.parse(JSON.stringify(tiles))]);
                
                const temp = tile1.currentPos;
                tile1.currentPos = tile2.currentPos;
                tile2.currentPos = temp;

                audioManager.playSFX('tile-tap');
                audioManager.vibrate(60);
                setTiles(newTiles);
                setSelectedTile(null);
                setMoves(prev => prev + 1);
                
                if (tile1.id === tile1.currentPos || tile2.id === tile2.currentPos) {
                    audioManager.playSFX('correct');
                    audioManager.vibrate([100, 50, 100]);
                }
                
                checkWin(newTiles);
            }
        } else {
            // Rotate
            const newTiles = tiles.map(t => {
                if (t.currentPos === index) {
                    const newRot = (t.rotation + 1) % 4;
                    if (newRot === 0) {
                        audioManager.playSFX('correct');
                        audioManager.vibrate([100, 50, 100]);
                    }
                    return { ...t, rotation: newRot };
                }
                return t;
            });
            audioManager.playSFX('tile-tap');
            audioManager.vibrate(60);
            setTiles(newTiles);
            setMoves(prev => prev + 1);
            checkWin(newTiles);
        }
    };

    const handleUndo = () => {
        if (history.length > 0) {
            setTiles(history[history.length - 1]);
            setHistory(prev => prev.slice(0, -1));
            audioManager.playSFX('click');
        }
    };

    const handleHint = () => {
        if (status !== 'playing') return;
        const wrongTile = tiles.find(t => t.id !== t.currentPos || t.rotation !== 0);
        if (wrongTile) {
            setSelectedTile(wrongTile.currentPos);
            setTimeout(() => setSelectedTile(null), 1000);
            toast({ title: "Hint", description: "Look at the glowing tile!" });
        }
    };

    const handleSolve = () => {
        setIsCheated(true);
        const solved = tiles.map(t => ({ ...t, currentPos: t.id, rotation: 0 }));
        setTiles(solved);
        checkWin(solved);
    };

    const formatTime = (s: number) => {
        const m = Math.floor(s / 60);
        const ss = s % 60;
        return `${m}:${ss.toString().padStart(2, '0')}`;
    };

    return (
        <div className="min-h-screen bg-slate-950 flex flex-col p-4 pb-24 relative overflow-hidden bg-cover bg-center transition-all duration-1000"
             style={{ backgroundImage: `linear-gradient(rgba(0,0,0,0.8), rgba(0,0,0,0.8)), url(${config.imageUrl})` }}>
            
            <header className="max-w-xl mx-auto w-full flex items-center justify-between py-6 z-10">
                <Button variant="ghost" onClick={() => router.push('/gaming/swap-puzzle')} className="text-white hover:bg-white/10 rounded-full h-10 px-4">
                    <ArrowLeft className="mr-2 h-4 w-4" /> Quit
                </Button>
                
                <div className={cn(
                    "flex items-center gap-2 font-mono text-2xl font-black px-6 py-2 rounded-full border-2 transition-all backdrop-blur-md",
                    timeLeft > 60 ? "text-green-500 border-green-500/20" : 
                    timeLeft > 30 ? "text-yellow-400 border-yellow-500/20" : "text-red-500 border-red-500/20 animate-pulse"
                )}>
                    <Timer className="h-5 w-5" />
                    {formatTime(timeLeft)}
                </div>

                <Button variant="ghost" size="icon" className="rounded-full bg-white/10 text-white" onClick={() => setShowReference(!showReference)}>
                    <Eye className="h-5 w-5" />
                </Button>
            </header>

            <main className="flex-1 flex flex-col items-center justify-center gap-6 z-10">
                <div className="text-center space-y-2">
                    <div className="bg-primary/10 px-4 py-1 rounded-full text-[10px] font-black uppercase text-primary border border-primary/20 backdrop-blur-md inline-block">
                        Level {levelId} of 50
                    </div>
                    <h2 className="text-white text-sm font-bold uppercase tracking-widest opacity-60">
                        {config.mechanic === 'swap' ? 'Tap two tiles to swap positions' : 'Tap tiles to rotate them'}
                    </h2>
                </div>

                {showReference && (
                    <div className="absolute top-24 left-1/2 -translate-x-1/2 z-50 animate-in fade-in zoom-in-95" onClick={() => setShowReference(false)}>
                        <Card className="p-2 bg-slate-900 border-primary/40 rounded-3xl shadow-2xl">
                            <img src={config.imageUrl} alt="Reference" className="w-[150px] h-[150px] rounded-2xl object-cover" />
                        </Card>
                    </div>
                )}

                <div 
                    className="grid gap-1 p-2 bg-slate-900/60 rounded-[2.5rem] border-4 border-white/5 backdrop-blur-xl shadow-2xl overflow-hidden"
                    style={{ 
                        gridTemplateColumns: `repeat(${config.gridSize}, 1fr)`,
                        width: 'min(90vw, 400px)',
                        aspectRatio: '1/1'
                    }}
                >
                    {Array.from({ length: config.gridSize * config.gridSize }).map((_, i) => {
                        const tile = tiles.find(t => t.currentPos === i);
                        const isCorrect = tile && tile.id === tile.currentPos && tile.rotation === 0;
                        const isSelected = selectedTile === i;

                        return (
                            <div 
                                key={i}
                                onClick={() => handleTileAction(i)}
                                className={cn(
                                    "relative cursor-pointer transition-all duration-300 rounded-lg overflow-hidden group",
                                    isCorrect ? "ring-2 ring-green-500/50" : "ring-1 ring-white/5",
                                    isSelected && "ring-4 ring-primary scale-95 z-10"
                                )}
                            >
                                {tile && (
                                    <div 
                                        className="absolute inset-0 transition-transform duration-300"
                                        style={{ 
                                            backgroundImage: `url(${config.imageUrl})`,
                                            backgroundSize: `${config.gridSize * 100}%`,
                                            backgroundPosition: `${(tile.id % config.gridSize) * (100 / (config.gridSize - 1))}% ${Math.floor(tile.id / config.gridSize) * (100 / (config.gridSize - 1))}%`,
                                            transform: `rotate(${tile.rotation * 90}deg)`
                                        }}
                                    />
                                )}
                                <div className={cn(
                                    "absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity",
                                    isCorrect && "bg-green-500/10"
                                )} />
                                {isCorrect && <Check className="absolute top-1 right-1 h-3 w-3 text-green-500 drop-shadow-md" />}
                            </div>
                        );
                    })}
                </div>

                <div className="flex items-center gap-4">
                    <div className="bg-black/60 backdrop-blur-md px-6 py-2 rounded-2xl border border-white/5 text-center">
                        <p className="text-[10px] font-black uppercase text-white/40 tracking-widest leading-none mb-1">Moves</p>
                        <p className="text-2xl font-black text-white leading-none">{moves}</p>
                    </div>
                    
                    <div className="flex gap-2">
                        <Button variant="outline" size="icon" className="h-12 w-12 rounded-2xl bg-white/5 text-white" onClick={handleUndo} disabled={history.length === 0}>
                            <Undo2 className="h-5 w-5" />
                        </Button>
                        <Button variant="outline" size="icon" className="h-12 w-12 rounded-2xl bg-white/5 text-white" onClick={handleHint}>
                            <Zap className="h-5 w-5" />
                        </Button>
                    </div>
                </div>
            </main>

            {status === 'won' && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 animate-in fade-in duration-500 bg-black/60 backdrop-blur-md">
                    <Card className="max-w-sm w-full bg-slate-900 border-primary/50 p-10 text-center space-y-8 shadow-[0_0_80px_rgba(var(--primary),0.3)] animate-in zoom-in-110 rounded-[3rem]">
                        <Trophy className="h-24 w-24 text-yellow-400 mx-auto animate-bounce" />
                        <div className="space-y-2">
                            <h2 className="text-5xl font-black italic uppercase tracking-tighter text-white">RECLAIMED!</h2>
                            <p className="text-sm font-bold text-white/60">Level {levelId} cleared in {moves} moves</p>
                        </div>
                        <div className="bg-white/5 p-5 rounded-2xl border border-white/10">
                            <p className="text-primary font-black text-3xl italic tracking-tighter">+{isCheated ? 0 : 500} XP</p>
                            <p className="text-[10px] font-black uppercase text-white/40 tracking-widest mt-1">Contract Fulfilled</p>
                        </div>
                        <Button size="lg" className="w-full h-16 text-xl rounded-[1.5rem] gap-3 bg-primary hover:bg-primary/90 shadow-xl" onClick={() => router.push(`/gaming/swap-puzzle/${levelId + 1}`)}>
                            Next Mission <ChevronRight className="h-6 w-6" />
                        </Button>
                    </Card>
                </div>
            )}

            {status === 'lost' && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/90 backdrop-blur-md">
                    <Card className="max-w-sm w-full bg-slate-950 border-red-500/30 p-10 text-center space-y-8 animate-in zoom-in-95 rounded-[3rem]">
                        <AlertTriangle className="h-24 w-24 text-red-500 mx-auto" />
                        <h2 className="text-4xl font-black italic uppercase tracking-tighter text-white">TIME EXPIRED</h2>
                        <p className="text-white/60 font-medium">System lock engaged. Manual reset required.</p>
                        <div className="grid gap-3 pt-4">
                            <Button size="lg" className="w-full h-14 rounded-2xl bg-red-600 hover:bg-red-700" onClick={() => window.location.reload()}>
                                <RotateCcw className="mr-2 h-5 w-5" /> Retry Mission
                            </Button>
                            <Button variant="ghost" className="w-full h-14 text-white/40 font-black uppercase tracking-widest" onClick={() => router.push(`/gaming/swap-puzzle/${levelId + 1}`)}>
                                Skip Level (0 XP)
                            </Button>
                        </div>
                    </Card>
                </div>
            )}
        </div>
    );
}
