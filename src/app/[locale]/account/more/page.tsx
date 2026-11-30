"use client";

import { cn } from "@/lib/utils";
import React from 'react';
import { useRouter } from 'next/navigation';
import { useFirebase, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { 
    ArrowLeft, 
    ShieldCheck, 
    Zap, 
    CreditCard, 
    Package, 
    Clock, 
    User,
    Loader2,
    CheckCircle2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { AccountStatusCard } from '@/components/account/StatusCard';
import { WalletCard } from '@/components/account/WalletCard';
import { OrderTrackerCard } from '@/components/account/OrderTrackerCard';

/**
 * @fileOverview High-Fidelity Account 'More' Hub.
 * Features 3 distinct nodes: Subscription Status, Wallet Assets, and Logistics Pulse.
 */
export default function AccountMorePage() {
    const { user, firestore } = useFirebase() || {};
    const router = useRouter();

    const userRef = useMemoFirebase(() => (firestore && user ? doc(firestore, 'users', user.uid) : null), [firestore, user]);
    const { data: profile, isLoading: isProfileLoading } = useDoc<any>(userRef);

    if (isProfileLoading) return (
        <div className="h-screen flex flex-col items-center justify-center bg-background gap-4">
            <Loader2 className="h-10 w-10 animate-spin text-primary opacity-20" />
            <p className="text-[10px] font-black uppercase tracking-[0.3em] opacity-40">Synchronizing Vault</p>
        </div>
    );

    return (
        <div className="container max-w-4xl mx-auto py-12 px-4 pb-32 space-y-12 animate-in fade-in duration-500">
            <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                <div className="flex items-center gap-4">
                    <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full bg-muted/20">
                        <ArrowLeft className="h-5 w-5" />
                    </Button>
                    <div>
                        <h1 className="text-4xl font-black italic uppercase tracking-tighter text-primary leading-none">Account Hub</h1>
                        <p className="text-sm text-muted-foreground font-medium mt-1 uppercase tracking-widest opacity-60">Verified Member Node</p>
                    </div>
                </div>
                
                <div className="bg-primary/5 border border-primary/20 px-4 py-2 rounded-full flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 text-primary" />
                    <span className="text-[9px] font-black uppercase tracking-widest text-primary">Identity Secured</span>
                </div>
            </header>

            <div className="grid lg:grid-cols-12 gap-8">
                {/* PRIMARY COLUMN */}
                <div className="lg:col-span-8 space-y-8">
                    <AccountStatusCard profile={profile} />
                    <OrderTrackerCard />
                </div>

                {/* SIDEBAR COLUMN */}
                <div className="lg:col-span-4 space-y-8">
                    <WalletCard />
                    
                    <Card className="rounded-[2.5rem] bg-indigo-950 text-white p-8 border-none shadow-2xl relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-4 opacity-10 rotate-12 transition-transform group-hover:scale-110">
                            <Zap className="h-24 w-24" />
                        </div>
                        <div className="relative z-10 space-y-4">
                            <h4 className="text-xl font-black italic uppercase tracking-tighter">Ecosystem Reputation</h4>
                            <div className="space-y-4 pt-2">
                                <RepItem label="Trust Score" val="98.4%" />
                                <RepItem label="Response Pulse" val="Fast" />
                                <RepItem label="Trade Rank" val="#240" />
                            </div>
                        </div>
                    </Card>
                </div>
            </div>

            <footer className="pt-12 border-t border-dashed text-center space-y-4 opacity-20">
                <div className="flex items-center justify-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-primary" />
                    <span className="text-[8px] font-black uppercase tracking-[0.4em]">Jefis Standard Protocol v2.5</span>
                </div>
            </footer>
        </div>
    );
}

function RepItem({ label, val }: { label: string, val: string }) {
    return (
        <div className="flex justify-between items-center py-2 border-b border-white/5">
            <span className="text-[10px] font-bold uppercase tracking-widest text-white/40">{label}</span>
            <span className="text-sm font-black italic text-primary">{val}</span>
        </div>
    );
}

function Card({ className, children }: any) {
    return <div className={cn("bg-card border rounded-[2rem] shadow-sm", className)}>{children}</div>;
}
