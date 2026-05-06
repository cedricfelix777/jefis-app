'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useFirebase } from '@/firebase';
import { doc, serverTimestamp, setDoc, getDoc } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Loader2, ArrowLeft, Zap, Target, RotateCcw, AlertTriangle, ChevronRight, Trophy, Sparkles, Crosshair } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { 
  Bubble, 
  generateLevel, 
  gridToPixel, 
  pixelToGrid, 
  findMatchCluster, 
  findFallingBubbles, 
  ICON_SET, 
  BUBBLE_RADIUS, 
  BUBBLE_DIAMETER, 
  GRID_WIDTH, 
  GRID_HEIGHT 
} from '@/lib/logo-crush-logic';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { DEFAULT_SETTINGS, type GameSettings, vibrate, playSound, getNatureBg } from '@/lib/sensory-utils';

export default function LogoCrushGameplay({ params }: { params: Promise<{ levelId: string }> }) {
    const { levelId: levelIdStr } = React.use(params);
    const levelId = parseInt(levelIdStr);
    const { user, firestore } = useFirebase();
    const router = useRouter();
    const { toast } = useToast();
    const [gameSettings] = useLocalStorage<GameSettings>('gameSettings', DEFAULT_SETTINGS);

    // Game State
    const [grid, setGrid] = useState<(Bubble | null)[][]>([]);
    const [currentProjectile, setCurrentProjectile] = useState<string>('');
    const [nextProjectile, setNextProjectile] = useState<string>('');
    const [shotsLeft, setShotsCount] = useState(25 + Math.floor(levelId / 5));
    const [score, setScore] = useState(0);
    const [status, setStatus] = useState<'playing' | 'animating' | 'won' | 'lost'>('playing');
    const [aimAngle, setAimAngle] = useState(0);

    const canvasRef = useRef<HTMLDivElement>(null);

    const initLevel = useCallback(() => {
        const newGrid = generateLevel(levelId);
        setGrid(newGrid);
        
        // Use fewer types for early levels
        const typesCount = Math.min(2 + Math.floor(levelId / 20), 8);
        setCurrentProjectile(ICON_SET[Math.floor(Math.random() * typesCount)].id);
        setNextProjectile(ICON_SET[Math.floor(Math.random() * typesCount)].id);
        
        setStatus('playing');
        setScore(0);
        setShotsCount(30 - Math.min(10, Math.floor(levelId / 10))); 
        playSound('click', gameSettings);
    }, [levelId, gameSettings]);

    useEffect(() => {
        initLevel();
    }, [initLevel]);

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
        if (status !== 'playing' || shotsLeft <= 0) return;

        setStatus('animating');
        setShotsCount(prev => prev - 1);
        vibrate(30, gameSettings);
        playSound('click', gameSettings);

        let hitRow = -1;
        let hitCol = -1;

        const startX = (GRID_WIDTH * BUBBLE_DIAMETER) / 2;
        const startY = GRID_HEIGHT * BUBBLE_DIAMETER - 40;
        const dx = Math.cos(aimAngle);
        const dy = Math.sin(aimAngle);

        for (let t = 0; t < 1200; t += 5) {
            const px = startX + dx * t;
            const py = startY + dy * t;

            const maxWidth = GRID_WIDTH * BUBBLE_DIAMETER;
            if (px < 0 || px > maxWidth) break; 
            if (py < 0) break;

            const { row, col } = pixelToGrid(px, py);
            if (row >= 0 && row < GRID_HEIGHT && col >= 0 && col < GRID_WIDTH) {
                if (grid[row][col]) {
                  const prevPos = pixelToGrid(px - dx * 15, py - dy * 15);
                  hitRow = prevPos.row;
                  hitCol = prevPos.col;
                  break;
                }
            }
        }

        if (hitRow === -1) {
            const { row, col } = pixelToGrid(startX + dx * 1000, 10);
            hitRow = 0;
            hitCol = Math.max(0, Math.min(GRID_WIDTH - 1, col));
        }

        processHit(hitRow, hitCol);
    };

    const processHit = async (r: number, c: number) => {
        if (r < 0 || r >= GRID_HEIGHT || c < 0 || c >= GRID_WIDTH || grid[r][c]) {
            setStatus('playing');
            return;
        }

        const { x, y } = gridToPixel(r, c);
        const newBubble: Bubble = { id: `proj-${Date.now()}`, type: currentProjectile, row: r, col: c, x, y };
        
        const newGrid = [...grid];
        newGrid[r][c] = newBubble;

        const cluster = findMatchCluster(newGrid, r, c);
        if (cluster.length >= 3) {
            cluster.forEach(b => { newGrid[b.row][b.col] = null; });
            const falling = findFallingBubbles(newGrid);
            falling.forEach(b => { newGrid[b.row][b.col] = null; });
            
            setScore(prev => prev + cluster.length * 10 + falling.length * 25);
            
            // Sensory feedback for burst
            vibrate(150, gameSettings);
            playSound('match', gameSettings);
        } else {
            vibrate(50, gameSettings);
            playSound('pop', gameSettings);
        }

        setGrid(newGrid);
        
        const typesCount = Math.min(2 + Math.floor(levelId / 20), 8);
        setCurrentProjectile(nextProjectile);
        setNextProjectile(ICON_SET[Math.floor(Math.random() * typesCount)].id);
        
        const isClear = newGrid.every(row => row.every(cell => cell === null));
        if (isClear) {
            handleWin();
        } else if (shotsLeft <= 1 && cluster.length < 3) {
            setStatus('lost');
            vibrate([30, 20, 30], gameSettings);
            playSound('error', gameSettings);
        } else {
            setStatus('playing');
        }
    };

    const handleWin = async () => {
        setStatus('won');
        vibrate([100, 50, 100], gameSettings);
        playSound('victory', gameSettings);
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
    const nextIcon = ICON_SET.find(i => i.id === nextProjectile);

    if (grid.length === 0) return <div className="h-screen flex items-center justify-center bg-slate-950"><Loader2 className="animate-spin text-primary" /></div>;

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
                    <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Score: {score}</p>
                </div>
                <div className={cn(
                    "flex items-center gap-2 font-mono text-xl font-black px-4 py-1 rounded-full bg-slate-900/80 backdrop-blur border border-white/10 shadow-xl",
                    shotsLeft < 5 ? "text-red-500 animate-pulse" : "text-yellow-400"
                )}>
                    <Target className="h-5 w-5" />
                    {shotsLeft}
                </div>
            </header>

            <main className="flex-1 flex flex-col items-center justify-center relative z-10 touch-none" onMouseMove={handleMouseMove} onTouchMove={handleMouseMove} onClick={handleShoot}>
                <div 
                    ref={canvasRef}
                    className="relative bg-slate-900/40 border-4 border-white/5 rounded-[2.5rem] overflow-hidden shadow-2xl backdrop-blur-md"
                    style={{ 
                        width: GRID_WIDTH * BUBBLE_DIAMETER, 
                        height: GRID_HEIGHT * BUBBLE_DIAMETER,
                        maxWidth: '95vw'
                    }}
                >
                    {/* Grid Bubbles */}
                    {grid.map((row, r) => row.map((bubble, c) => (
                        bubble && (
                            <div 
                                key={bubble.id}
                                className={cn(
                                    "absolute rounded-full flex items-center justify-center shadow-lg border-2 border-white/20 transition-all duration-300 animate-in zoom-in",
                                    ICON_SET.find(i => i.id === bubble.type)?.bg
                                )}
                                style={{
                                    left: bubble.x - BUBBLE_RADIUS,
                                    top: bubble.y - BUBBLE_RADIUS,
                                    width: BUBBLE_DIAMETER,
                                    height: BUBBLE_DIAMETER
                                }}
                            >
                                {React.createElement(ICON_SET.find(i => i.id === bubble.type)!.icon, { 
                                    className: cn("h-5 w-5", ICON_SET.find(i => i.id === bubble.type)?.color) 
                                })}
                            </div>
                        )
                    )))}

                    {/* Aiming Beam */}
                    {status === 'playing' && (
                        <div 
                            className="absolute bottom-10 left-1/2 w-0.5 bg-gradient-to-t from-primary/80 to-transparent origin-bottom pointer-events-none"
                            style={{ 
                                height: 500,
                                transform: `translateX(-50%) rotate(${aimAngle + Math.PI/2}rad)`
                            }}
                        >
                            <div className="absolute top-0 left-1/2 -translate-x-1/2 h-4 w-4 rounded-full bg-primary/60 blur-[6px] animate-pulse" />
                        </div>
                    )}

                    {/* Cannon Controls */}
                    <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex items-center justify-center gap-6 p-4">
                        <div className="h-16 w-16 rounded-full bg-slate-800 border-4 border-primary flex items-center justify-center relative overflow-hidden shadow-2xl ring-4 ring-primary/20">
                             {projectileIcon && React.createElement(projectileIcon.icon, { className: cn("h-8 w-8", projectileIcon.color) })}
                             <div className="absolute inset-0 bg-white/5 pointer-events-none" />
                        </div>
                        <div className="h-10 w-10 rounded-full bg-slate-800/80 border border-white/20 flex items-center justify-center opacity-70">
                             {nextIcon && React.createElement(nextIcon.icon, { className: cn("h-5 w-5", nextIcon.color) })}
                        </div>
                    </div>
                </div>
            </main>

            {/* Success Modal */}
            {status === 'won' && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/70 backdrop-blur-xl animate-in fade-in duration-500">
                    <Card className="max-w-sm w-full bg-slate-900 border-primary/50 p-10 text-center space-y-8 animate-in zoom-in-110 shadow-[0_0_100px_rgba(var(--primary),0.3)]">
                        <div className="relative inline-block">
                            <Trophy className="h-28 w-28 text-yellow-400 animate-bounce" />
                            <Sparkles className="absolute -top-4 -right-4 h-12 w-12 text-primary animate-pulse" />
                        </div>
                        <h2 className="text-5xl font-black italic uppercase tracking-tighter text-white">LOGO MASTER!</h2>
                        <div className="bg-white/5 p-5 rounded-2xl border border-white/10">
                            <p className="text-muted-foreground font-black text-[10px] uppercase tracking-widest mb-1">Total Score</p>
                            <p className="text-5xl font-black text-white">{score}</p>
                        </div>
                        <div className="grid gap-3">
                            <Button size="lg" className="w-full h-16 text-xl rounded-full gap-3 bg-primary hover:bg-primary/90 shadow-xl" onClick={() => router.push(`/gaming/logo-crush/${levelId + 1}`)}>
                                Next Level <ChevronRight className="h-6 w-6" />
                            </Button>
                            <Button variant="ghost" className="w-full text-muted-foreground font-bold" onClick={() => router.push('/gaming/logo-crush')}>
                                Return to Map
                            </Button>
                        </div>
                    </Card>
                </div>
            )}

            {/* Defeat Modal */}
            {status === 'lost' && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/90 backdrop-blur-md">
                    <Card className="max-w-sm w-full bg-slate-950 border-red-500/30 p-10 text-center space-y-8 animate-in zoom-in-95">
                        <AlertTriangle className="h-24 w-24 text-red-500 mx-auto" />
                        <h2 className="text-4xl font-black italic uppercase tracking-tighter text-white">GRID STANDING</h2>
                        <p className="text-muted-foreground font-medium">You've depleted your icon stock. Try again?</p>
                        <div className="grid gap-3">
                            <Button size="lg" className="w-full h-16 text-xl rounded-full bg-red-600 hover:bg-red-500 shadow-xl" onClick={() => window.location.reload()}>
                                <RotateCcw className="mr-2 h-5 w-5" /> Re-attempt
                            </Button>
                            <Button variant="ghost" className="w-full text-muted-foreground font-bold" onClick={() => router.push('/gaming/logo-crush')}>
                                Give Up
                            </Button>
                        </div>
                    </Card>
                </div>
            )}
        </div>
    );
}
