'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useFirebase, useCollection, useMemoFirebase } from '@/firebase';
import { doc, serverTimestamp, setDoc, collection, query, orderBy, limit, getDocs } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { 
    Sparkles, Trophy, Lock, Play, ArrowLeft, Gamepad2, Loader2, 
    Star, Info, Target, Zap, Timer, Brain, Rocket, RefreshCcw, 
    ArrowRight, ChevronRight, AlertTriangle 
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Progress } from '@/components/ui/progress';
import { 
    generateLogoGrid, 
    findContiguousMatches, 
    getGreedyAiMove, 
    ICON_SET,
    type Grid,
    type BubbleType
} from '@/lib/logo-crush-logic';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';

type GameMode = 'idle' | 'mode-selection' | 'difficulty-selection' | 'level-grid' | 'playing' | 'results';
type PlayMode = 'solo' | 'ai' | 'endless';

export default function LogoCrushPage() {
    const router = useRouter();
    const { user, firestore } = useFirebase();
    const { toast } = useToast();

    // UI States
    const [gameState, setGameState] = useState<GameMode>('mode-selection');
    const [playMode, setPlayMode] = useState<PlayMode>('solo');
    const [selectedTier, setSelectedTier] = useState<'simple' | 'medium' | 'hard' | null>(null);
    const [currentLevel, setCurrentLevel] = useState<number>(1);
    
    // Game Engine States
    const [playerGrid, setPlayerGrid] = useState<Grid>([]);
    const [aiGrid, setAiGrid] = useState<Grid>([]);
    const [timeLeft, setTimeLeft] = useState(0);
    const [playerScore, setPlayerScore] = useState(0);
    const [aiScore, setAiScore] = useState(0);
    const [steps, setSteps] = useState(0);
    const [isBeeping, setIsBeBeeping] = useState(false);
    
    // Leaderboard & Progress
    const [globalBest, setGlobalBest] = useState<any>(null);
    const [progress, setProgress] = useState<number>(0);

    const gameTimer = useRef<NodeJS.Timeout | null>(null);
    const aiTimer = useRef<NodeJS.Timeout | null>(null);

    // Level Config Resolver
    const getLevelConfig = useCallback((lvl: number) => {
        const size = lvl <= 10 ? 4 : lvl <= 20 ? 5 : 6;
        let time = 10;
        if (lvl <= 10) time = 10 - (lvl - 1) * 0.4;
        else if (lvl <= 20) time = 6 - (lvl - 11) * 0.3;
        else time = 8 - (lvl - 21) * 0.5;

        return { size, timeLimit: Math.max(time, 3) };
    }, []);

    const fetchProgress = useCallback(async () => {
        if (!user || !firestore) return;
        const colRef = collection(firestore, 'users', user.uid, 'gameProgress', 'logoCrush', 'soleLevels');
        const snap = await getDocs(colRef);
        setProgress(snap.size);
    }, [user, firestore]);

    useEffect(() => {
        if (gameState === 'mode-selection') fetchProgress();
    }, [gameState, fetchProgress]);

    // Audio Simulation
    const playBeep = (freq: number) => {
        if (typeof window === 'undefined') return;
        try {
            const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.frequency.setValueAtTime(freq, ctx.currentTime);
            gain.gain.setValueAtTime(0.1, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start();
            osc.stop(ctx.currentTime + 0.1);
        } catch (e) {}
    };

    const startLevel = (lvl: number) => {
        const config = getLevelConfig(lvl);
        setCurrentLevel(lvl);
        setPlayerGrid(generateLogoGrid(config.size, config.size));
        if (playMode === 'ai') setAiGrid(generateLogoGrid(config.size, config.size));
        setPlayerScore(0);
        setAiScore(0);
        setSteps(0);
        setTimeLeft(config.timeLimit);
        setGameState('playing');

        if (gameTimer.current) clearInterval(gameTimer.current);
        gameTimer.current = setInterval(() => {
            setTimeLeft(prev => {
                if (prev <= 0.1) {
                    endGame();
                    return 0;
                }
                const next = prev - 0.1;
                if (next < 3 && Math.floor(next * 10) % 5 === 0) playBeep(440);
                return next;
            });
        }, 100);

        if (playMode === 'ai') {
            if (aiTimer.current) clearInterval(aiTimer.current);
            aiTimer.current = setInterval(() => {
                setAiGrid(prev => {
                    const move = getGreedyAiMove(prev);
                    if (move) {
                        const matches = findContiguousMatches(prev, move.row, move.col);
                        setAiScore(s => s + matches.length * 100);
                        const newGrid = prev.map(row => [...row]);
                        matches.forEach(m => { newGrid[m.row][m.col] = null; });
                        return newGrid;
                    }
                    return prev;
                });
            }, 1000 - (lvl * 10)); // AI speeds up per level
        }
    };

    const handleBubbleClick = (r: number, c: number) => {
        if (gameState !== 'playing' || !playerGrid[r][c]) return;

        const matches = findContiguousMatches(playerGrid, r, c);
        const minRequired = currentLevel <= 10 ? 1 : currentLevel <= 20 ? 2 : 3;

        if (matches.length < minRequired) {
            toast({ variant: 'destructive', title: `Need ${minRequired}+ match!` });
            return;
        }

        setSteps(s => s + 1);
        setPlayerScore(s => s + matches.length * 100);

        const newGrid = playerGrid.map(row => [...row]);
        matches.forEach(m => { newGrid[m.row][m.col] = null; });
        setPlayerGrid(newGrid);

        // Check if cleared
        const isClear = newGrid.every(row => row.every(cell => cell === null));
        if (isClear) endGame(true);
    };

    const endGame = async (wonManually = false) => {
        if (gameTimer.current) clearInterval(gameTimer.current);
        if (aiTimer.current) clearInterval(aiTimer.current);
        
        const finalScore = Math.round(playerScore + (timeLeft * 50) + (1000 / Math.max(steps, 1)));
        const isWin = playMode === 'ai' ? playerScore > aiScore : (wonManually || playerScore > 100);

        if (isWin && user && firestore) {
            // Save Progress
            await setDoc(doc(firestore, 'users', user.uid, 'gameProgress', 'logoCrush', 'soleLevels', currentLevel.toString()), {
                completed: true,
                bestScore: finalScore,
                bestTime: (getLevelConfig(currentLevel).timeLimit - timeLeft).toFixed(2),
                bestSteps: steps,
                completedAt: serverTimestamp()
            }, { merge: true });

            // Save Leaderboard
            await setDoc(doc(firestore, 'leaderboards', 'logoCrush', 'scores', `${currentLevel}_${user.uid}`), {
                userId: user.uid,
                displayName: user.displayName || 'Player',
                level: currentLevel,
                score: finalScore,
                timeTaken: parseFloat((getLevelConfig(currentLevel).timeLimit - timeLeft).toFixed(2)),
                stepsUsed: steps,
                completedAt: serverTimestamp()
            });
        }

        setGameState('results');
    };

    if (gameState === 'mode-selection') {
        return (
            <div className="container max-w-4xl mx-auto py-12 px-4 pb-24 text-center space-y-12 animate-in fade-in duration-500">
                <Button variant="ghost" onClick={() => router.push('/gaming')} className="mb-4"><ArrowLeft className="mr-2 h-4 w-4" /> Gaming Hub</Button>
                <div className="space-y-4">
                    <h1 className="text-6xl font-black italic uppercase tracking-tighter text-primary">Logo Crush</h1>
                    <p className="text-muted-foreground uppercase tracking-[0.2em] text-xs font-bold">Bubble Tactics & Speed</p>
                </div>

                <div className="grid md:grid-cols-2 gap-8">
                    <ModeCard 
                        title="Solo vs AI" 
                        desc="Outpace Estel's greedy algorithms across 30 levels." 
                        icon={<Brain className="h-20 w-20 text-primary" />}
                        onClick={() => { setPlayMode('ai'); setGameState('difficulty-selection'); }}
                    />
                    <ModeCard 
                        title="Endless Mode" 
                        desc="Infinite grids. No AI. Just high-score chasing." 
                        icon={<RefreshCcw className="h-20 w-20 text-emerald-500" />}
                        onClick={() => { setPlayMode('solo'); setGameState('difficulty-selection'); }}
                    />
                </div>
            </div>
        );
    }

    if (gameState === 'difficulty-selection') {
        return (
            <div className="container max-w-2xl mx-auto py-12 px-4 pb-24 text-center space-y-8 animate-in slide-in-from-bottom-4">
                <Button variant="ghost" onClick={() => setGameState('mode-selection')}><ArrowLeft className="mr-2 h-4 w-4" /> Mode Selection</Button>
                <h2 className="text-4xl font-black uppercase italic tracking-tighter">Difficulty Tier</h2>
                <div className="space-y-4">
                     <Progress value={(progress / 30) * 100} className="h-2" />
                     <p className="text-[10px] font-black uppercase opacity-60">{progress} / 30 Levels Mastered</p>
                </div>
                <div className="grid gap-4">
                    <DifficultyBtn tier="simple" label="Easy (Levels 1-10)" color="text-green-500" icon={<Zap/>} onClick={() => { setSelectedTier('simple'); setGameState('level-grid'); }} />
                    <DifficultyBtn tier="medium" label="Medium (Levels 11-20)" color="text-amber-500" icon={<Target/>} onClick={() => { setSelectedTier('medium'); setGameState('level-grid'); }} />
                    <DifficultyBtn tier="hard" label="Hard (Levels 21-30)" color="text-red-500" icon={<Rocket/>} onClick={() => { setSelectedTier('hard'); setGameState('level-grid'); }} />
                </div>
            </div>
        );
    }

    if (gameState === 'level-grid') {
        const start = selectedTier === 'simple' ? 1 : selectedTier === 'medium' ? 11 : 21;
        const levels = Array.from({ length: 10 }, (_, i) => start + i);
        return (
            <div className="container max-w-4xl mx-auto py-12 px-4 pb-24 space-y-8 animate-in zoom-in-95">
                <Button variant="ghost" onClick={() => setGameState('difficulty-selection')}><ArrowLeft className="mr-2 h-4 w-4" /> Back to Tiers</Button>
                <div className="text-center">
                    <h2 className="text-5xl font-black uppercase italic tracking-tighter">Level Selection</h2>
                    <p className="text-muted-foreground font-bold text-xs uppercase mt-2 tracking-widest">{selectedTier} Arena</p>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
                    {levels.map(lvl => (
                        <Button 
                            key={lvl} 
                            variant="outline" 
                            className="h-24 rounded-3xl text-2xl font-black font-mono hover:bg-primary hover:text-white transition-all shadow-md"
                            onClick={() => startLevel(lvl)}
                        >
                            {lvl}
                        </Button>
                    ))}
                </div>
            </div>
        );
    }

    if (gameState === 'playing') {
        return (
            <div className="min-h-screen bg-slate-950 flex flex-col p-4 pb-24 text-white overflow-hidden relative">
                <header className="flex justify-between items-center py-4 border-b border-white/10 mb-8">
                    <div className="flex flex-col">
                        <span className="text-[10px] font-black uppercase text-primary tracking-widest">Level {currentLevel}</span>
                        <span className="text-xs opacity-60">Complete in {getLevelConfig(currentLevel).timeLimit}s</span>
                    </div>
                    
                    <div className={cn(
                        "text-4xl font-black font-mono transition-all",
                        timeLeft < 3 ? "text-red-500 animate-pulse scale-125" : "text-white"
                    )}>
                        {timeLeft.toFixed(1)}s
                    </div>

                    <div className="text-right">
                        <span className="text-[10px] font-black uppercase text-muted-foreground">Steps</span>
                        <p className="text-xl font-black">{steps}</p>
                    </div>
                </header>

                <main className={cn(
                    "flex-1 flex items-center justify-center gap-8 transition-all",
                    playMode === 'ai' ? "flex-row" : "flex-col"
                )}>
                    {/* Player Grid */}
                    <div className="space-y-4">
                        <p className="text-center text-[10px] font-black uppercase tracking-[0.3em] text-primary">Your Grid</p>
                        <div 
                            className="grid gap-2 p-4 bg-slate-900 rounded-[2rem] border-4 border-white/5 shadow-2xl"
                            style={{ 
                                gridTemplateColumns: `repeat(${playerGrid[0]?.length}, minmax(0, 1fr))`,
                                width: playMode === 'ai' ? '40vw' : 'min(90vw, 450px)',
                                maxWidth: '450px'
                            }}
                        >
                            {playerGrid.map((row, r) => row.map((cell, c) => (
                                <button 
                                    key={cell?.id || `${r}-${c}`}
                                    disabled={!cell}
                                    onClick={() => handleBubbleClick(r, c)}
                                    className={cn(
                                        "aspect-square rounded-2xl flex items-center justify-center transition-all duration-300 transform active:scale-90",
                                        cell ? cn(ICON_SET.find(i => i.id === cell.type)?.bg, "border-2 border-white/10") : "bg-transparent opacity-0"
                                    )}
                                >
                                    {cell && React.createElement(ICON_SET.find(i => i.id === cell.type)!.icon, { className: "h-6 w-6" })}
                                </button>
                            )))}
                        </div>
                        <div className="text-center font-black text-2xl tracking-tighter text-primary">SCORE: {playerScore}</div>
                    </div>

                    {/* AI Grid */}
                    {playMode === 'ai' && (
                        <div className="space-y-4 opacity-60">
                            <p className="text-center text-[10px] font-black uppercase tracking-[0.3em] text-amber-500">Estel AI</p>
                            <div 
                                className="grid gap-2 p-4 bg-slate-900 rounded-[2rem] border-4 border-amber-500/20 shadow-2xl"
                                style={{ 
                                    gridTemplateColumns: `repeat(${aiGrid[0]?.length}, minmax(0, 1fr))`,
                                    width: '40vw',
                                    maxWidth: '450px'
                                }}
                            >
                                {aiGrid.map((row, r) => row.map((cell, c) => (
                                    <div 
                                        key={cell?.id || `${r}-${c}`}
                                        className={cn(
                                            "aspect-square rounded-2xl flex items-center justify-center transition-all duration-500",
                                            cell ? cn(ICON_SET.find(i => i.id === cell.type)?.bg, "border-2 border-white/5 scale-90 grayscale") : "bg-transparent opacity-0"
                                        )}
                                    >
                                        {cell && React.createElement(ICON_SET.find(i => i.id === cell.type)!.icon, { className: "h-4 w-4" })}
                                    </div>
                                )))}
                            </div>
                             <div className="text-center font-black text-2xl tracking-tighter text-amber-500">AI: {aiScore}</div>
                        </div>
                    )}
                </main>
            </div>
        );
    }

    if (gameState === 'results') {
        const isWin = playMode === 'ai' ? playerScore > aiScore : playerScore > 100;
        const total = Math.round(playerScore + (timeLeft * 50) + (1000 / Math.max(steps, 1)));
        
        return (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-xl p-6">
                <Card className="max-w-md w-full bg-slate-900 border-4 border-primary/20 rounded-[3rem] p-10 text-center space-y-8 animate-in zoom-in-110 duration-500">
                    {isWin ? (
                        <Trophy className="h-24 w-24 mx-auto text-yellow-400 animate-bounce" />
                    ) : (
                        <AlertTriangle className="h-24 w-24 mx-auto text-red-500" />
                    )}
                    
                    <div className="space-y-2">
                        <h2 className={cn("text-5xl font-black italic uppercase tracking-tighter", isWin ? "text-primary" : "text-red-500")}>
                            {isWin ? "VICTORY!" : "DEFEAT"}
                        </h2>
                        <p className="text-muted-foreground font-bold uppercase tracking-widest text-xs">Level {currentLevel} Results</p>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <ResultStat label="Score" value={total.toLocaleString()} color="text-white" />
                        <ResultStat label="Left" value={`${timeLeft.toFixed(1)}s`} color="text-primary" />
                        {playMode === 'ai' && (
                             <div className="col-span-2 p-4 bg-white/5 rounded-2xl border border-white/10 flex justify-between items-center">
                                <div className="text-left">
                                    <p className="text-[10px] font-black uppercase opacity-40">AI Score</p>
                                    <p className="text-xl font-black text-amber-500">{aiScore.toLocaleString()}</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-[10px] font-black uppercase opacity-40">Difference</p>
                                    <p className="text-xl font-black text-green-500">+{playerScore - aiScore}</p>
                                </div>
                             </div>
                        )}
                    </div>

                    <div className="grid gap-3 pt-4">
                        {isWin && (
                             <Button size="lg" className="w-full h-16 text-xl rounded-full gap-3 bg-primary" onClick={() => startLevel(currentLevel + 1)}>
                                Next Level <ArrowRight className="h-6 w-6" />
                             </Button>
                        )}
                        <Button variant="outline" className="w-full h-14 rounded-full gap-2 border-white/20 text-white" onClick={() => startLevel(currentLevel)}>
                            <RefreshCcw className="h-4 w-4" /> Retry Level
                        </Button>
                        <Button variant="ghost" className="w-full text-muted-foreground uppercase font-black tracking-widest text-xs" onClick={() => setGameState('mode-selection')}>
                            Exit to Hub
                        </Button>
                    </div>
                </Card>
            </div>
        );
    }

    return null;
}

function ModeCard({ title, desc, icon, onClick }: any) {
    return (
        <Card className="hover:shadow-2xl transition-all cursor-pointer group rounded-[2.5rem] border-2 border-transparent hover:border-primary/20 overflow-hidden bg-card" onClick={onClick}>
            <div className="h-48 bg-primary/5 flex items-center justify-center transition-transform group-hover:scale-110">
                {icon}
            </div>
            <CardHeader>
                <CardTitle className="text-2xl font-black uppercase italic tracking-tighter">{title}</CardTitle>
                <CardDescription>{desc}</CardDescription>
            </CardHeader>
        </Card>
    );
}

function DifficultyBtn({ tier, label, color, icon, onClick }: any) {
    return (
        <Button 
            variant="outline" 
            className={cn("h-24 rounded-[1.5rem] border-2 flex items-center justify-between px-8 text-xl font-black uppercase italic tracking-tighter", color)}
            onClick={onClick}
        >
            <div className="flex items-center gap-4">
                <span className="h-8 w-8">{icon}</span>
                <span>{label}</span>
            </div>
            <ChevronRight className="h-6 w-6 opacity-30" />
        </Button>
    );
}

function ResultStat({ label, value, color }: any) {
    return (
        <div className="bg-white/5 p-4 rounded-3xl border border-white/5 text-center">
            <p className="text-[10px] font-black uppercase opacity-40 mb-1">{label}</p>
            <p className={cn("text-2xl font-black", color)}>{value}</p>
        </div>
    );
}
