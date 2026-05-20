'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useFirebase } from '@/firebase';
import { doc, serverTimestamp, setDoc, getDoc } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Loader2, ArrowLeft, Target, RotateCcw, AlertTriangle, ChevronRight, Trophy, Sparkles, Timer, Bot } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { 
  Bubble, 
  generateLogoGrid, 
  gridToPixel, 
  pixelToGrid, 
  findContiguousMatches, 
  ICON_SET, 
  BUBBLE_RADIUS, 
  BUBBLE_DIAMETER, 
  GRID_MAX_WIDTH, 
  GRID_MAX_HEIGHT 
} from '@/lib/logo-crush-logic';
import { audioManager } from '@/lib/audio-manager';
import { getNatureBg } from '@/lib/sensory-utils';
import Link from 'next/link';

export default function LogoCrushGameplay({ params }: { params: Promise<{ levelId: string }> }) {
    const { levelId: levelIdStr } = React.use(params);
    const levelId = parseInt(levelIdStr);
    const { user, firestore, isUserLoading } = useFirebase();
    const router = useRouter();
    const { toast } = useToast();

    const [grid, setGrid] = useState<(Bubble | null)[][]>([]);
    const [currentProjectile, setCurrentProjectile] = useState<string>('');
    const [nextProjectile, setNextProjectile] = useState<string>('');
    const [timeLeft, setTimeLeft] = useState(45 + Math.min(60, levelId * 5));
    const [score, setScore] = useState(0);
    const [status, setStatus] = useState<'playing' | 'animating' | 'won' | 'lost'>('playing');
    const [aimAngle, setAimAngle] = useState(-Math.PI / 2);

    const canvasRef = useRef<HTMLDivElement>(null);

    const initLevel = useCallback(() => {
        const newGrid = generateLogoGrid(GRID_MAX_HEIGHT, GRID_MAX_WIDTH);
        setGrid(newGrid);
        
        const typesCount = Math.min(2 + Math.floor(levelId / 5), ICON_SET.length);
        setCurrentProjectile(ICON_SET[Math.floor(Math.random() * typesCount)].id);
        setNextProjectile(ICON_SET[Math.floor(Math.random() * typesCount)].id);
        
        setStatus('playing');
        setScore(0);
        setTimeLeft(45 + Math.min(60, levelId * 3)); 
        audioManager.playBGM();
    }, [levelId]);

    useEffect(() => {
        initLevel();
        return () => audioManager.stopBGM();
    }, [initLevel]);

    useEffect(() => {
        if (status !== 'playing') return;
        const timer = setInterval(() => {
            setTimeLeft(prev => {
                if (prev <= 1) {
                    setStatus('lost');
                    audioManager.playSFX('error');
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);
        return () => clearInterval(timer);
    }, [status]);

    const handleMouseMove = (e: React.MouseEvent | React.TouchEvent) => {
        if (status !== 'playing' || !canvasRef.current) return;
        
        const rect = canvasRef.current.getBoundingClientRect();
        const clientX = 'touches' in e ? (e as React.TouchEvent).touches[0].clientX : (e as React.MouseEvent).clientX;
        const clientY = 'touches' in e ? (e as React.TouchEvent).touches[0].clientY : (e as React.MouseEvent).clientY;
        
        const mouseX = clientX - rect.left;
        const mouseY = clientY - rect.top;
        
        const cannonX = rect.width / 2;
        const cannonY = rect.height - 40;
        
        const angle = Math.atan2(mouseY - cannonY, mouseX - cannonX);
        if (angle < -0.2 && angle > -Math.PI + 0.2) {
             setAimAngle(angle);
        }
    };

    const handleShoot = () => {
        if (!user || isUserLoading) return;
        if (status !== 'playing') return;

        setStatus('animating');
        audioManager.vibrate(40);
        audioManager.playSFX('pop');

        let hitRow = -1;
        let hitCol = -1;

        const startX = (GRID_MAX_WIDTH * BUBBLE_DIAMETER) / 2;
        const startY = GRID_MAX_HEIGHT * BUBBLE_DIAMETER + 100;
        const dx = Math.cos(aimAngle);
        const dy = Math.sin(aimAngle);

        // Simulation for bubble landing
        for (let t = 0; t < 1000; t += 5) {
            const px = startX + dx * t;
            const py = startY + dy * t;
            const { row, col } = pixelToGrid(px, py);
            
            if (row >= 0 && row < GRID_MAX_HEIGHT && col >= 0 && col < GRID_MAX_WIDTH) {
                if (grid[row][col] === null) {
                    hitRow = row;
                    hitCol = col;
                } else {
                    break;
                }
            }
        }

        processHit(hitRow, hitCol);
    };

    const processHit = async (r: number, c: number) => {
        if (r === -1 || c === -1) {
            setStatus('playing');
            return;
        }

        const newGrid = [...grid];
        newGrid[r][c] = { id: `proj-${Date.now()}`, type: currentProjectile, row: r, col: c };

        const matches = findContiguousMatches(newGrid, r, c);
        if (matches.length >= 3) {
            matches.forEach(m => { newGrid[m.row][m.col] = null; });
            setScore(prev => prev + matches.length * 10);
            audioManager.vibrate(80);
            audioManager.playSFX('match');
        }

        setGrid(newGrid);
        setCurrentProjectile(nextProjectile);
        const typesCount = Math.min(2 + Math.floor(levelId / 5), ICON_SET.length);
        setNextProjectile(ICON_SET[Math.floor(Math.random() * typesCount)].id);
        
        const isClear = newGrid.every(row => row.every(cell => cell === null));
        if (isClear) {
            handleWin();
        } else {
            setStatus('playing');
        }
    };

    const handleWin = async () => {
        setStatus('won');
        audioManager.vibrate([150, 50, 150]);
        audioManager.playSFX('victory');
        if (user && firestore) {
            const statsRef = doc(firestore, 'users', user.uid, 'gameStats', 'logoCrush');
            const snap = await getDoc(statsRef);
            const currentMax = snap.exists() ? snap.data().maxLevel : 1;
            await setDoc(statsRef, {
                maxLevel: Math.max(currentMax, levelId + 1),
                totalScore: (snap.exists() ? snap.data().totalScore : 0) + score,
                lastPlayed: serverTimestamp()
            }, { merge: true });
        }
    };

    const projectileIcon = ICON_SET.find(i => i.id === currentProjectile);

    if (isUserLoading || grid.length === 0) {
        return (
            <div className="h-screen flex flex-col items-center justify-center bg-slate-950 gap-4">
                <Loader2 className="animate-spin text-primary h-10 w-10" />
                <p className="text-[10px] font-black uppercase tracking-[0.3em] text-primary/40">Calibrating Cannon</p>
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
                        <h2 className="text-3xl font-black italic uppercase tracking-tighter text-white">Secure Grid</h2>
                        <p className="text-xs font-bold text-muted-foreground uppercase leading-relaxed">Sign in to deploy to the icon grid and save your high scores.</p>
                    </div>
                    <Button className="w-full h-14 rounded-xl font-black uppercase italic tracking-widest shadow-xl bg-primary text-white" asChild>
                        <Link href="/login">Authenticate Session</Link>
                    </Button>
                </Card>
            </div>
        );
    }

    return (
        <div className={cn(
            "min-h-screen transition-all duration-1000 flex flex-col p-4 pb-24 overflow-hidden relative bg-cover bg-center",
            status === 'won' ? "bg-indigo-950" : "bg-slate-950"
        )}
        style={{ backgroundImage: `linear-gradient(rgba(0,0,0,0.7), rgba(0,0,0,0.7)), url(${getNatureBg(levelId)})` }}
        >
            <header className="max-w-xl mx-auto w-full flex items-center justify-between py-6 relative z-10">
                <Button variant="ghost" onClick={() => router.push('/gaming/logo-crush')} className="text-white hover:bg-white/10 rounded-full h-10 px-4">
                    <ArrowLeft className="mr-2 h-4 w-4" /> Quit
                </Button>
                <div className="text-center">
                    <h2 className="text-2xl font-black italic uppercase tracking-tighter text-primary">LEVEL {levelId}</h2>
                    <p className="text-[10px] font-black uppercase text-muted-foreground">Score: {score}</p>
                </div>
                <div className={cn(
                    "flex items-center gap-2 font-mono text-xl font-black px-4 py-1 rounded-full bg-slate-900/80 backdrop-blur border border-white/10 shadow-xl",
                    timeLeft < 10 ? "text-red-500 animate-pulse" : "text-yellow-400"
                )}>
                    <Timer className="h-5 w-5" />
                    {timeLeft}s
                </div>
            </header>

            <main className="flex-1 flex flex-col items-center justify-center relative z-10 touch-none" onMouseMove={handleMouseMove} onTouchMove={handleMouseMove} onClick={handleShoot}>
                <div 
                    ref={canvasRef}
                    className="relative bg-slate-900/40 border-4 border-white/5 rounded-[2.5rem] overflow-hidden shadow-2xl backdrop-blur-md"
                    style={{ 
                        width: GRID_MAX_WIDTH * BUBBLE_DIAMETER + 40, 
                        height: GRID_MAX_HEIGHT * BUBBLE_DIAMETER + 150,
                        maxWidth: '95vw'
                    }}
                >
                    <div className="grid grid-cols-6 gap-2 p-4">
                        {grid.map((row, r) => row.map((bubble, c) => (
                            <div key={`${r}-${c}`} className="aspect-square rounded-2xl bg-white/5 flex items-center justify-center border border-white/5">
                                {bubble && (
                                    <div className={cn("h-[80%] w-[80%] rounded-xl flex items-center justify-center animate-in zoom-in", ICON_SET.find(i => i.id === bubble.type)?.bg)}>
                                        {React.createElement(ICON_SET.find(i => i.id === bubble.type)!.icon, { className: "h-5 w-5 text-white" })}
                                    </div>
                                )}
                            </div>
                        )))}
                    </div>

                    {/* Manual Cannon */}
                    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex flex-col items-center gap-4">
                        <div className="h-16 w-16 rounded-full bg-primary flex items-center justify-center shadow-2xl ring-4 ring-primary/20">
                            {projectileIcon && React.createElement(projectileIcon.icon, { className: "h-8 w-8 text-white" })}
                        </div>
                    </div>
                </div>
            </main>

            {/* Success Modal */}
            {status === 'won' && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/70 backdrop-blur-xl animate-in fade-in duration-500">
                    <Card className="max-w-sm w-full bg-slate-900 border-primary/50 p-10 text-center space-y-8 animate-in zoom-in-110 shadow-[0_0_100px_rgba(var(--primary),0.3)]">
                        <Trophy className="h-28 w-28 text-yellow-400 mx-auto animate-bounce" />
                        <h2 className="text-5xl font-black italic uppercase tracking-tighter text-white">RECLAIMED!</h2>
                        <div className="bg-white/5 p-5 rounded-2xl border border-white/10">
                            <p className="text-muted-foreground font-black text-[10px] uppercase mb-1">Grid Score</p>
                            <p className="text-5xl font-black text-white">{score}</p>
                        </div>
                        <Button size="lg" className="w-full h-16 text-xl rounded-full bg-primary" onClick={() => router.push(`/gaming/logo-crush/${levelId + 1}`)}>
                            Next Level <ChevronRight className="ml-2 h-6 w-6" />
                        </Button>
                    </Card>
                </div>
            )}

            {/* Defeat Modal */}
            {status === 'lost' && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/90 backdrop-blur-md">
                    <Card className="max-w-sm w-full bg-slate-950 border-red-500/30 p-10 text-center space-y-8 animate-in zoom-in-95">
                        <AlertTriangle className="h-24 w-24 text-red-500 mx-auto" />
                        <h2 className="text-4xl font-black italic uppercase tracking-tighter text-white">TIME EXPIRED</h2>
                        <p className="text-muted-foreground font-medium">Grid security breached. Manual reset required.</p>
                        <Button size="lg" className="w-full h-16 text-xl rounded-full bg-red-600" onClick={() => window.location.reload()}>
                            <RotateCcw className="mr-2 h-5 w-5" /> Retry Race
                        </Button>
                    </Card>
                </div>
            )}
        </div>
    );
}
