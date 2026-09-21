'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { usePathname } from 'next/navigation';
import { useFirebase, useDoc, useMemoFirebase } from '@/firebase';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { m, AnimatePresence } from 'framer-motion';
import { ChevronRight, ShieldCheck, Loader2 } from 'lucide-react';

/**
 * @fileOverview Interactive Coach Mark Tour for Jefis Ecosystem.
 * Hardened: Complies with Rules of Hooks by moving useEffects above early returns.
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
        targetId: 'ai-chatbot-button',
        title: 'Your AI Assistant',
        text: 'Tap Estel anytime to get help writing product descriptions, finding deals, or getting lifestyle tips.',
        position: 'top'
    }
];

export function FeatureTour() {
    const { user, firestore } = useFirebase();
    const pathname = usePathname();
    const [currentStepIdx, setCurrentStepIdx] = useState(0);
    const [targetRect, setTargetRect] = useState<DOMRect | null>(null);
    const [isMounted, setIsMounted] = useState(false);

    const permissionsRef = useMemoFirebase(() => {
        if (!user || !firestore) return null;
        return doc(firestore, 'users', user.uid, 'onboarding', 'permissions');
    }, [user, firestore]);
    
    const { data: permissionsRecord } = useDoc(permissionsRef);

    const tourRef = useMemoFirebase(() => {
        if (!user || !firestore) return null;
        return doc(firestore, 'users', user.uid, 'onboarding', 'tour');
    }, [user, firestore]);
    
    const { data: tourRecord, isLoading: isChecking } = useDoc(tourRef);

    const completeTour = useCallback(async () => {
        if (!tourRef) return;
        await setDoc(tourRef, {
            completedAt: serverTimestamp(),
            tourCompleted: true
        });
    }, [tourRef]);

    useEffect(() => {
        setIsMounted(true);
    }, []);

    useEffect(() => {
        if (process.env.NEXT_PUBLIC_SKIP_ONBOARDING === 'true') return;
        if (!isMounted || isChecking || tourRecord?.completedAt || !permissionsRecord?.completedAt || pathname !== '/') return;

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
        const interval = setInterval(updateRect, 500);

        return () => {
            window.removeEventListener('resize', updateRect);
            clearInterval(interval);
        };
    }, [currentStepIdx, isMounted, isChecking, tourRecord, permissionsRecord, pathname]);

    const handleNext = () => {
        if (currentStepIdx < TOUR_STEPS.length - 1) {
            setCurrentStepIdx(currentStepIdx + 1);
        } else {
            completeTour();
        }
    };

    if (process.env.NEXT_PUBLIC_SKIP_ONBOARDING === 'true') return null;
    if (!isMounted || isChecking || tourRecord?.completedAt || !permissionsRecord?.completedAt || pathname !== '/' || !targetRect) {
        return null;
    }

    const currentStep = TOUR_STEPS[currentStepIdx];

    const tooltipStyle = {
        position: 'fixed' as const,
        left: targetRect.left + targetRect.width / 2,
        top: currentStep.position === 'top' ? targetRect.top - 20 : targetRect.bottom + 20,
        transform: currentStep.position === 'top' ? 'translate(-50%, -100%)' : 'translate(-50%, 0)',
    };

    return createPortal(
        <div className="fixed inset-0 z-[10000] pointer-events-none">
            <div 
                className="absolute inset-0 bg-black/65 transition-all duration-500 pointer-events-auto"
                style={{
                    clipPath: `polygon(0% 0%, 0% 100%, ${targetRect.left}px 100%, ${targetRect.left}px ${targetRect.top}px, ${targetRect.right}px ${targetRect.top}px, ${targetRect.right}px ${targetRect.bottom}px, ${targetRect.left}px ${targetRect.bottom}px, ${targetRect.left}px 100%, 100% 100%, 100% 0%)`
                }}
            />

            <AnimatePresence mode="wait">
                <m.div
                    key={currentStepIdx}
                    initial={{ opacity: 0, y: currentStep.position === 'top' ? 10 : -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    style={tooltipStyle}
                    className="pointer-events-auto w-[320px] px-4"
                >
                    <Card className="rounded-[2rem] border-none shadow-2xl bg-card overflow-hidden">
                        <CardHeader className="bg-primary/5 p-6 pb-2">
                             <CardTitle className="text-xl font-black italic uppercase tracking-tighter text-primary">{currentStep.title}</CardTitle>
                        </CardHeader>
                        <CardContent className="p-6 pt-2 space-y-6">
                            <p className="text-sm font-medium text-muted-foreground italic leading-relaxed">"{currentStep.text}"</p>
                            <div className="flex gap-2">
                                <Button onClick={handleNext} className="flex-1 rounded-xl h-11 font-black uppercase italic tracking-tighter gap-2">
                                    {currentStepIdx === TOUR_STEPS.length - 1 ? 'Finish' : 'Next Node'}
                                    <ChevronRight className="h-4 w-4" />
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </m.div>
            </AnimatePresence>
        </div>,
        document.body
    );
}
