'use client';

import React from 'react';
import { useGamificationStore } from '@/lib/gamification-store';
import { Flame, Target } from 'lucide-react';
import { m, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';

/**
 * @fileOverview TopBar Gamification Node.
 * Displays high-velocity streak and level signals with motion physics.
 */
export function StreakDisplay() {
    const { streak, level } = useGamificationStore();

    return (
        <div className="flex items-center gap-3 pr-2">
            <AnimatePresence mode="wait">
                <m.div 
                    key={streak}
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className={cn(
                        "flex items-center gap-1.5 px-3 py-1 rounded-full shadow-sm border transition-all",
                        streak > 0 ? "bg-orange-500/10 border-orange-200 text-orange-600" : "bg-muted opacity-40 border-transparent"
                    )}
                >
                    <Flame className={cn("h-3.5 w-3.5", streak > 0 && "fill-current animate-pulse")} />
                    <span className="text-[10px] font-black font-mono leading-none">{streak}</span>
                </m.div>
            </AnimatePresence>

            <div className="hidden xs:flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-200 text-blue-600">
                <Target className="h-3.5 w-3.5" />
                <span className="text-[10px] font-black uppercase tracking-tighter leading-none">LVL {level}</span>
            </div>
        </div>
    );
}
