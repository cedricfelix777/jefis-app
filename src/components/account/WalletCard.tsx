'use client';

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Coins, TrendingUp, ArrowUpRight, ArrowDownLeft, ShieldCheck, Loader2 } from 'lucide-react';
import { useFirebase, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { cn } from '@/lib/utils';
import { audioManager } from '@/lib/audio-manager';

/**
 * @fileOverview Jefis Wallet Status Card.
 * Pulse sync with wallets/{userId} for real-time liquidity tracking.
 */
export function WalletCard() {
    const { user, firestore } = useFirebase() || {};

    const walletRef = useMemoFirebase(() => (firestore && user ? doc(firestore, 'wallets', user.uid) : null), [firestore, user]);
    const { data: wallet, isLoading } = useDoc<any>(walletRef);

    const balance = wallet?.balance || 0;

    const handleAction = (type: string) => {
        audioManager.vibrate(30);
        // Transaction logic would be established here
    };

    return (
        <Card className="rounded-[2.5rem] border-none shadow-xl bg-card overflow-hidden">
            <CardHeader className="bg-primary/5 p-8 border-b">
                <CardTitle className="text-xl font-black italic uppercase tracking-tighter flex items-center gap-3">
                    <Coins className="h-5 w-5 text-primary" />
                    Jefis Wallet
                </CardTitle>
            </CardHeader>
            <CardContent className="p-8 space-y-8">
                <div className="space-y-1">
                    <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest ml-1 opacity-60">Available Liquidity</p>
                    <div className="flex items-baseline gap-2">
                        {isLoading ? (
                            <Loader2 className="h-8 w-8 animate-spin text-primary opacity-20" />
                        ) : (
                            <h3 className="text-4xl font-black italic tracking-tighter text-primary">
                                {balance.toLocaleString()}
                            </h3>
                        )}
                        <span className="text-xs font-black uppercase opacity-40">TZS</span>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                    <Button 
                        variant="default" 
                        className="rounded-xl h-12 font-black uppercase italic text-[10px] tracking-widest gap-2 shadow-lg"
                        onClick={() => handleAction('deposit')}
                    >
                        <ArrowDownLeft className="h-3.5 w-3.5" /> Deposit
                    </Button>
                    <Button 
                        variant="outline" 
                        className="rounded-xl h-12 font-black uppercase italic text-[10px] tracking-widest gap-2 border-primary/20 text-primary"
                        onClick={() => handleAction('withdraw')}
                    >
                        <ArrowUpRight className="h-3.5 w-3.5" /> Withdraw
                    </Button>
                </div>

                <div className="pt-4 border-t border-dashed flex items-center justify-between">
                    <div className="flex items-center gap-1.5 opacity-40">
                        <ShieldCheck className="h-3 w-3 text-primary" />
                        <span className="text-[8px] font-black uppercase tracking-widest">Escrow Secured Node</span>
                    </div>
                    <Button variant="link" className="h-auto p-0 text-[9px] font-black uppercase text-primary/60">History Node</Button>
                </div>
            </CardContent>
        </Card>
    );
}
