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

export default function LogoCrushGameplay({ params }: { params: Promise<{ levelId: string }> }) {
    const { levelId: levelIdStr } = React.use(params);
    const levelId = parseInt(levelIdStr);
    const { user, firestore } = useFirebase();
    const router = useRouter();
    const { toast } = useToast();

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
        setCurrentProjectile(ICON_SET[Math.floor(Math.random() * 4)].id);
        setNextProjectile(ICON_SET[Math.floor(Math.random() * 4)].id);
        setStatus('playing');
        setScore(0);
    }, [levelId]);

    useEffect(() => {
        initLevel();
    }, [initLevel]);

    const handleMouseMove = (e: React.MouseEvent | React.TouchEvent) => {
        if (status !== 'playing' || !canvasRef.current) return;
        
        const rect = canvasRef.current.getBoundingClientRect();
        const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
        const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
        
        const mouseX = clientX - rect.left;
        const mouseY = clientY - rect.top;
        
        // Cannon position is bottom center
        const cannonX = rect.width / 2;
        const cannonY = rect.height - 40;
        
        const angle = Math.atan2(mouseY - cannonY, mouseX - cannonX);
        setAimAngle(angle);
    };

    const handleShoot = () => {
        if (status !== 'playing' || shotsLeft <= 0) return;

        setStatus('animating');
        setShotsCount(prev => prev - 1);

        // Simulation: Instead of full projectile physics, we find the first empty grid cell along the ray
        // This is an optimized mobile-first implementation
        let hitRow = -1;
        let hitCol = -1;

        // Trace ray from cannon
        const startX = (GRID_WIDTH * BUBBLE_DIAMETER) / 2;
        const startY = GRID_HEIGHT * BUBBLE_DIAMETER - 40;
        const dx = Math.cos(aimAngle);
        const dy = Math.sin(aimAngle);

        for (let t = 0; t < 1000; t += 5) {
            const px = startX + dx * t;
            const py = startY + dy * t;

            // Wall bounce
            const maxWidth = GRID_WIDTH * BUBBLE_DIAMETER;
            if (px < 0 || px > maxWidth) break; 
            if (py < 0) break;

            const { row, col } = pixelToGrid(px, py);
            if (row >= 0 && row < GRID_HEIGHT && col >= 0 && col < GRID_WIDTH) {
                if (grid[row][col]) {
                  // Hit something! Backtrack to find empty neighbor
                  const prevPos = pixelToGrid(px - dx * 10, py - dy * 10);
                  hitRow = prevPos.row;
                  hitCol = prevPos.col;
                  break;
                }
            }
        }

        // If no hit, we might have hit the ceiling
        if (hitRow === -1) {
            const topY = 0;
            const distToTop = (startY - topY) / Math.abs(dy);
            const topX = startX + dx * distToTop;
            const { row, col } = pixelToGrid(topX, BUBBLE_RADIUS);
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

        // Check for matches
        const cluster = findMatchCluster(newGrid, r, c);
        if (cluster.length >= 3) {
            cluster.forEach(b => { newGrid[b.row][b.col] = null; });
            const falling = findFallingBubbles(newGrid);
            falling.forEach(b => { newGrid[b.row][b.col] = null; });
            
            setScore(prev => prev + cluster.length * 10 + falling.length * 20);
            toast({ title: "Boom!", description: `Cleared ${cluster.length + falling.length} icons!` });
        }

        setGrid(newGrid);
        setCurrentProjectile(nextProjectile);
        setNextProjectile(ICON_SET[Math.floor(Math.random() * ICON_SET.length)].id);
        
        // Check win/loss
        const isClear = newGrid.every(row => row.every(cell => cell === null));
        if (isClear) {
            handleWin();
        } else if (shotsLeft <= 1 && cluster.length < 3) {
            setStatus('lost');
        } else {
            setStatus('playing');
        }
    };

    const handleWin = async () => {
        setStatus('won');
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

    if (grid.length === 0) return <div className="h-screen flex items-center justify-center"><Loader2 className="animate-spin text-primary" /></div>;

    return (
        <div className={cn(
            "min-h-screen transition-colors duration-1000 flex flex-col p-4 pb-24 overflow-hidden relative",
            status === 'won' ? "bg-indigo-950" : "bg-slate-950"
        )}>
            <header className="max-w-xl mx-auto w-full flex items-center justify-between py-6 relative z-10">
                <Button variant="ghost" onClick={() => router.push('/gaming/logo-crush')} className="text-white hover:bg-white/10">
                    <ArrowLeft className="mr-2 h-4 w-4" /> Quit
                </Button>
                <div className="text-center">
                    <h2 className="text-2xl font-black italic uppercase tracking-tighter text-primary">LEVEL {levelId}</h2>
                    <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Score: {score}</p>
                </div>
                <div className={cn(
                    "flex items-center gap-2 font-mono text-xl font-black px-4 py-1 rounded-full bg-slate-900 border border-white/10",
                    shotsLeft < 5 ? "text-red-500 animate-pulse" : "text-yellow-400"
                )}>
                    <Target className="h-5 w-5" />
                    {shotsLeft}
                </div>
            </header>

            <main className="flex-1 flex flex-col items-center justify-center relative z-10 touch-none" onMouseMove={handleMouseMove} onTouchMove={handleMouseMove} onClick={handleShoot}>
                <div 
                    ref={canvasRef}
                    className="relative bg-slate-900/50 border-4 border-slate-800 rounded-3xl overflow-hidden shadow-2xl"
                    style={{ 
                        width: GRID_WIDTH * BUBBLE_DIAMETER, 
                        height: GRID_HEIGHT * BUBBLE_DIAMETER,
                        maxWidth: '95vw'
                    }}
                >
                    {/* Bubbles */}
                    {grid.map((row, r) => row.map((bubble, c) => (
                        bubble && (
                            <div 
                                key={bubble.id}
                                className={cn(
                                    "absolute rounded-full flex items-center justify-center shadow-lg border-2 border-white/10 transition-all duration-300",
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

                    {/* Aiming Line */}
                    {status === 'playing' && (
                        <div 
                            className="absolute bottom-10 left-1/2 w-0.5 bg-primary/30 origin-bottom pointer-events-none"
                            style={{ 
                                height: 500,
                                transform: `translateX(-50%) rotate(${aimAngle + Math.PI/2}rad)`
                            }}
                        >
                            <div className="absolute top-0 left-1/2 -translate-x-1/2 h-2 w-2 rounded-full bg-primary/60 shadow-[0_0_10px_rgba(var(--primary),0.8)]" />
                        </div>
                    )}

                    {/* Cannon */}
                    <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex items-center justify-center gap-4">
                        <div className="h-12 w-12 rounded-full bg-slate-800 border-4 border-primary flex items-center justify-center relative overflow-hidden">
                             {projectileIcon && React.createElement(projectileIcon.icon, { className: cn("h-6 w-6", projectileIcon.color) })}
                        </div>
                        <div className="h-8 w-8 rounded-full bg-slate-800/50 border border-white/10 flex items-center justify-center opacity-60">
                             {nextIcon && React.createElement(nextIcon.icon, { className: cn("h-4 w-4", nextIcon.color) })}
                        </div>
                    </div>
                </div>
            </main>

            {/* End Game Modals */}
            {status === 'won' && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/60 backdrop-blur-md">
                    <Card className="max-w-sm w-full bg-slate-900 border-primary p-8 text-center space-y-8 animate-in zoom-in-110">
                        <Trophy className="h-24 w-24 text-yellow-400 mx-auto animate-bounce" />
                        <h2 className="text-5xl font-black italic uppercase tracking-tighter text-white">LEVEL CLEAR!</h2>
                        <div className="bg-white/5 p-4 rounded-2xl border border-white/10">
                            <p className="text-muted-foreground font-black text-[10px] uppercase">Final Score</p>
                            <p className="text-4xl font-black text-white">{score}</p>
                        </div>
                        <div className="grid gap-3">
                            <Button size="lg" className="w-full h-16 text-xl rounded-full gap-3 bg-primary" onClick={() => router.push(`/gaming/logo-crush/${levelId + 1}`)}>
                                Next Level <ChevronRight className="h-6 w-6" />
                            </Button>
                            <Button variant="ghost" className="w-full text-muted-foreground" onClick={() => router.push('/gaming/logo-crush')}>
                                Return to Map
                            </Button>
                        </div>
                    </Card>
                </div>
            )}

            {status === 'lost' && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/80 backdrop-blur-xl">
                    <Card className="max-w-sm w-full bg-slate-900 border-red-500/50 p-8 text-center space-y-8 animate-in zoom-in-95">
                        <AlertTriangle className="h-20 w-20 text-red-500 mx-auto" />
                        <h2 className="text-4xl font-black italic uppercase tracking-tighter text-white">OUT OF SHOTS</h2>
                        <p className="text-muted-foreground">The board is still standing. Try again?</p>
                        <div className="grid gap-3">
                            <Button size="lg" className="w-full h-16 text-xl rounded-full bg-red-600 hover:bg-red-500" onClick={() => window.location.reload()}>
                                <RotateCcw className="mr-2" /> Re-attempt
                            </Button>
                            <Button variant="ghost" className="w-full text-muted-foreground" onClick={() => router.push('/gaming/logo-crush')}>
                                Abandon Level
                            </Button>
                        </div>
                    </Card>
                </div>
            )}
        </div>
    );
}
