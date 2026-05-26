'use client';

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { createPortal } from 'react-dom';
import { usePathname } from 'next/navigation';
import { useFirebase, useDoc, useMemoFirebase } from '@/firebase';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronRight, Sparkles, Zap, ShieldCheck } from 'lucide-react';

/**
 * @fileOverview Interactive Coach Mark Tour for Jefis Ecosystem.
 * Guides new members through core navigation and AI features.
 */

type TourStep = {
    targetId: string;
    title: string;
    text: string;
    position: 'top' | 'bottom';
};

const TOUR_STEPS: TourStep[] = [
    {
        targetId: 'bottom-nav-bar',
        title: 'Your 5 Main Zones',
        text: 'Home is your marketplace feed. Reels are short business videos. Publish lets you list items or post content. Socialize is your community. Messages is your inbox.',
        position: 'top'
    },
    {
        targetId: 'publish-button',
        title: 'Sell or Share Anything',
        text: 'Tap Publish to list a product for sale, upload a reel, or write a social post. Your listing goes live instantly.',
        position: 'top'
    },
    {
        targetId: 'global-search-input',
        title: 'Find Anything Fast',
        text: 'Search for phones, laptops, sellers, or social posts across the whole Jefis ecosystem.',
        position: 'bottom'
    },
    {
        targetId: 'gaming-zone-link',
        title: 'Play & Win',
        text: 'Tactical games built right into Jefis. Play Checkers, Last Card, or circuit puzzles. Win matches to climb the leaderboard.',
        position: 'bottom'
    },
    {
        targetId: 'ai-chatbot-button',
        title: 'Your AI Assistant',
        text: 'Tap Estel anytime to get help writing product descriptions, finding deals, or getting lifestyle tips.',
        position: 'top'
    },
    {
        targetId: 'notification-bell-trigger',
        title: 'Your Alerts',
        text: 'See when sellers reply, when your post gets likes, or when a game match is ready.',
        position: 'bottom'
    }
];

export function FeatureTour() {
    const { user, firestore } = useFirebase();
    const pathname = usePathname();
    const [currentStepIdx, setCurrentStepIdx] = useState(0);
    const [targetRect, setTargetRect] = useState<DOMRect | null>(null);
    const [isMounted, setIsMounted] = useState(false);

    // Prerequisite: Check if permissions are done
    const permissionsRef = useMemoFirebase(() => {
        if (!user || !firestore) return null;
        return doc(firestore, 'users', user.uid, 'onboarding', 'permissions');
    }, [user, firestore]);
    const { data: permissionsRecord } = useDoc(permissionsRef);

    // Tour Completion Check
    const tourRef = useMemoFirebase(() => {
        if (!user || !firestore) return null;
        return doc(firestore, 'users', user.uid, 'onboarding', 'tour');
    }, [user, firestore]);
    const { data: tourRecord, isLoading: isChecking } = useDoc(tourRef);

    useEffect(() => {
        setIsMounted(true);
    }, []);

    // Check bypass at the very start of the function body
    if (process.env.NEXT_PUBLIC_SKIP_ONBOARDING === 'true') {
        return null;
    }

    // Effect to track the target element position
    useEffect(() => {
        if (!isMounted || isChecking || tourRecord?.completedAt || !permissionsRecord?.completedAt || pathname !== '/' || process.env.NEXT_PUBLIC_SKIP_ONBOARDING === 'true') return;

        const updateRect = () => {
            const step = TOUR_STEPS[currentStepIdx];
            const el = document.getElementById(step.targetId);
            if (el) {
                setTargetRect(el.getBoundingClientRect());
            } else {
                setTargetRect(null);
            }
        };

        updateRect();
        window.addEventListener('resize', updateRect);
        // Polling for elements that might render late
        const interval = setInterval(updateRect, 500);

        return () => {
            window.removeEventListener('resize', updateRect);
            clearInterval(interval);
        };
    }, [currentStepIdx, isMounted, isChecking, tourRecord, permissionsRecord, pathname]);

    if (!isMounted || isChecking || tourRecord?.completedAt || !permissionsRecord?.completedAt || pathname !== '/' || !targetRect) {
        return null;
    }

    const currentStep = TOUR_STEPS[currentStepIdx];

    const handleNext = () => {
        if (currentStepIdx < TOUR_STEPS.length - 1) {
            setCurrentStepIdx(currentStepIdx + 1);
        } else {
            completeTour();
        }
    };

    const completeTour = async () => {
        if (!tourRef) return;
        await setDoc(tourRef, {
            completedAt: serverTimestamp(),
            tourCompleted: true
        });
    };

    const tooltipStyle = {
        position: 'fixed' as const,
        left: targetRect.left + targetRect.width / 2,
        top: currentStep.position === 'top' ? targetRect.top - 20 : targetRect.bottom + 20,
        transform: currentStep.position === 'top' ? 'translate(-50%, -100%)' : 'translate(-50%, 0)',
    };

    return createPortal(
        <div className="fixed inset-0 z-[10000] pointer-events-none">
            {/* Spotlight Overlay */}
            <div 
                className="absolute inset-0 bg-black/65 transition-all duration-500 pointer-events-auto"
                style={{
                    clipPath: `polygon(
                        0% 0%, 
                        0% 100%, 
                        ${targetRect.left}px 100%, 
                        ${targetRect.left}px ${targetRect.top}px, 
                        ${targetRect.right}px ${targetRect.top}px, 
                        ${targetRect.right}px ${targetRect.bottom}px, 
                        ${targetRect.left}px ${targetRect.bottom}px, 
                        ${targetRect.left}px 100%, 
                        100% 100%, 
                        100% 0%
                    )`
                }}
            />

            {/* Tooltip Content */}
            <AnimatePresence mode="wait">
                <motion.div
                    key={currentStepIdx}
                    initial={{ opacity: 0, y: currentStep.position === 'top' ? 10 : -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    style={tooltipStyle}
                    className="pointer-events-auto w-[320px] px-4"
                >
                    <Card className="rounded-[2rem] border-none shadow-2xl bg-card overflow-hidden">
                        <CardHeader className="bg-primary/5 p-6 pb-2">
                             <div className="flex justify-between items-center mb-1">
                                <span className="text-[10px] font-black uppercase tracking-[0.3em] text-primary opacity-60">Step {currentStepIdx + 1} of {TOUR_STEPS.length}</span>
                                <div className="flex gap-1">
                                    {[...Array(TOUR_STEPS.length)].map((_, i) => (
                                        <div key={i} className={cn("h-1 w-2 rounded-full transition-all", i === currentStepIdx ? "bg-primary w-4" : "bg-primary/20")} />
                                    ))}
                                </div>
                             </div>
                             <CardTitle className="text-xl font-black italic uppercase tracking-tighter text-primary">{currentStep.title}</CardTitle>
                        </CardHeader>
                        <CardContent className="p-6 pt-2 space-y-6">
                            <p className="text-sm font-medium text-muted-foreground leading-relaxed italic">
                                "{currentStep.text}"
                            </p>
                            
                            <div className="flex gap-2">
                                <Button 
                                    onClick={handleNext}
                                    className="flex-1 rounded-xl h-11 font-black uppercase tracking-tighter italic gap-2 shadow-lg"
                                >
                                    {currentStepIdx === TOUR_STEPS.length - 1 ? 'Finish Tour' : 'Next Node'}
                                    <ChevronRight className="h-4 w-4" />
                                </Button>
                                <Button 
                                    variant="ghost" 
                                    onClick={completeTour}
                                    className="rounded-xl h-11 text-[9px] font-black uppercase tracking-widest opacity-40 hover:opacity-100"
                                >
                                    Skip
                                </Button>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Pointer Arrow */}
                    <div 
                        className={cn(
                            "absolute left-1/2 -translate-x-1/2 w-0 h-0 border-x-[10px] border-x-transparent",
                            currentStep.position === 'top' ? "bottom-[-10px] border-t-[10px] border-t-card" : "top-[-10px] border-b-[10px] border-b-primary/5"
                        )}
                    />
                </motion.div>
            </AnimatePresence>

            <div className="fixed bottom-24 left-1/2 -translate-x-1/2 flex items-center gap-2 bg-black/40 backdrop-blur-md px-4 py-2 rounded-full border border-white/10 opacity-60">
                <ShieldCheck className="h-3 w-3 text-primary" />
                <span className="text-[8px] font-black uppercase tracking-widest text-white">Interactive Ecosystem Map</span>
            </div>
        </div>,
        document.body
    );
}
