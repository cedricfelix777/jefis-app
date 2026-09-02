'use client';

import React, { useState } from 'react';
import { useFirebase } from '@/firebase';
import { 
    Sheet, 
    SheetContent, 
    SheetHeader, 
    SheetTitle, 
    SheetDescription,
    SheetFooter
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { ShieldAlert, Zap, ArrowRight, UserPlus, Lock } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { audioManager } from '@/lib/audio-manager';

interface GuestWriteGuardProps {
    children: React.ReactNode;
    actionLabel?: string;
    className?: string;
}

/**
 * @fileOverview High-Fidelity Permission Interceptor Node.
 * Implements strict dual-state boundary: Read = Allowed, Write = Auth Required.
 * Displays a tactical Login Drawer for guest interactions.
 */
export function GuestWriteGuard({ children, actionLabel = "this action", className }: GuestWriteGuardProps) {
    const { user } = useFirebase() || {};
    const router = useRouter();
    const [showInterception, setShowInterception] = useState(false);

    const isGuest = !user || user.isAnonymous;

    const handleInterception = (e: React.MouseEvent) => {
        if (isGuest) {
            e.preventDefault();
            e.stopPropagation();
            audioManager.vibrate([50, 30, 50]);
            setShowInterception(true);
        }
    };

    const handleEstablishIdentity = () => {
        setShowInterception(false);
        router.push('/login');
    };

    return (
        <>
            <div onClickCapture={handleInterception} className={className}>
                {children}
            </div>

            <Sheet open={showInterception} onOpenChange={setShowInterception}>
                <SheetContent side="bottom" className="rounded-t-[3.5rem] border-none p-0 overflow-hidden bg-background shadow-2xl z-[5002]">
                    <div className="bg-primary p-10 text-white text-center relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-8 opacity-10 rotate-12">
                            <Lock className="h-40 w-40" />
                        </div>
                        <div className="relative z-10 space-y-4">
                            <div className="h-16 w-16 bg-white/20 rounded-[1.5rem] flex items-center justify-center mx-auto backdrop-blur-md">
                                <ShieldAlert className="h-8 w-8 text-white" />
                            </div>
                            <SheetHeader>
                                <SheetTitle className="text-4xl font-black italic uppercase tracking-tighter text-white leading-none">Identity Required</SheetTitle>
                                <SheetDescription className="text-white/80 font-medium italic">Establishing an identity node is required to {actionLabel}.</SheetDescription>
                            </SheetHeader>
                        </div>
                    </div>

                    <div className="p-10 space-y-8">
                        <div className="bg-primary/5 p-6 rounded-[2.5rem] border-2 border-dashed border-primary/10 space-y-4">
                             <div className="flex items-center gap-3">
                                <Zap className="h-5 w-5 text-primary animate-pulse" />
                                <p className="text-sm font-black italic uppercase tracking-tighter">Member Benefits</p>
                             </div>
                             <ul className="grid grid-cols-2 gap-4 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                                <li className="flex items-center gap-2"><div className="h-1.5 w-1.5 rounded-full bg-primary" /> Permanent Portfolio</li>
                                <li className="flex items-center gap-2"><div className="h-1.5 w-1.5 rounded-full bg-primary" /> Verified Signal Hub</li>
                                <li className="flex items-center gap-2"><div className="h-1.5 w-1.5 rounded-full bg-primary" /> Jefis Wallet Access</li>
                                <li className="flex items-center gap-2"><div className="h-1.5 w-1.5 rounded-full bg-primary" /> Group Discussions</li>
                             </ul>
                        </div>

                        <div className="flex flex-col gap-4">
                            <Button className="w-full h-18 rounded-[2rem] text-xl font-black uppercase italic tracking-widest bg-primary text-white shadow-xl shadow-primary/20" onClick={handleEstablishIdentity}>
                                Establish Identity <ArrowRight className="ml-2 h-6 w-6" />
                            </Button>
                            <Button variant="ghost" className="w-full h-12 text-[10px] font-black uppercase tracking-[0.3em] opacity-40 hover:opacity-100" onClick={() => setShowInterception(false)}>
                                Continue Browsing
                            </Button>
                        </div>
                    </div>

                    <div className="p-6 border-t bg-muted/20 text-center pb-12">
                        <div className="flex items-center justify-center gap-2 opacity-20">
                            <UserPlus className="h-4 w-4" />
                            <span className="text-[8px] font-black uppercase tracking-[0.4em]">Ecosystem Access Protocol v2.5</span>
                        </div>
                    </div>
                </SheetContent>
            </Sheet>
        </>
    );
}
