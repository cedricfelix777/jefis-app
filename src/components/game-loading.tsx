'use client';

import React from 'react';
import { Loader2, Gamepad2, Zap } from 'lucide-react';

/**
 * @fileOverview Universal High-Fidelity Loading Node for Jefis Games.
 * Optimized with hardware-accelerated animations and will-change protocol.
 */
export function GameLoading({ title = "Synchronizing Arena" }: { title?: string }) {
    return (
        <div className="fixed inset-0 z-[2000] flex flex-col items-center justify-center bg-slate-950 overflow-hidden">
            <div className="relative mb-8 animate-in zoom-in duration-700">
                <div className="h-32 w-32 bg-primary/10 rounded-[3rem] flex items-center justify-center shadow-[0_0_50px_rgba(217,72,15,0.1)] border-2 border-primary/20">
                    <Gamepad2 className="h-16 w-16 text-primary animate-pulse" />
                </div>
                <div className="absolute -top-2 -right-2 bg-yellow-400 p-2 rounded-xl shadow-lg animate-bounce">
                    <Zap className="h-5 w-5 text-black fill-current" />
                </div>
                {/* Orbital nodes with will-change to optimize paint thread */}
                <div 
                    className="absolute inset-[-20px] border-2 border-dashed border-primary/20 rounded-full animate-spin-slow opacity-20" 
                    style={{ willChange: 'transform' }}
                />
            </div>
            
            <div className="text-center space-y-2 animate-in slide-in-from-bottom-4 duration-1000">
                <h2 className="text-2xl font-black italic uppercase tracking-tighter text-white">{title}</h2>
                <div className="flex items-center justify-center gap-2">
                    <Loader2 className="h-3 w-3 animate-spin text-primary" />
                    <p className="text-[10px] font-black uppercase tracking-[0.4em] text-primary/40">Jefis Gaming Zone Protocol</p>
                </div>
            </div>

            <style jsx global>{`
                @keyframes spin-slow {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }
                .animate-spin-slow {
                    animation: spin-slow 12s linear infinite;
                }
            `}</style>
        </div>
    );
}
