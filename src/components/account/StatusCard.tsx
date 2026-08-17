'use client';

import React, { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Sparkles, Zap, ShieldCheck, ArrowRight, Clock } from 'lucide-react';
import { cn } from '@/lib/utils';
import { differenceInDays } from 'date-fns';

/**
 * @fileOverview Account Status Card Node.
 * Manages tier visualization (Freemium/Pro) and dynamic expiry tracking.
 */
export function AccountStatusCard({ profile }: { profile: any }) {
    const isPro = profile?.subscriptionPlan === 'pro';
    
    const daysRemaining = useMemo(() => {
        if (!isPro || !profile?.subscriptionExpiresAt) return 0;
        const expiry = profile.subscriptionExpiresAt.toDate ? profile.subscriptionExpiresAt.toDate() : new Date(profile.subscriptionExpiresAt);
        return Math.max(0, differenceInDays(expiry, new Date()));
    }, [isPro, profile?.subscriptionExpiresAt]);

    return (
        <Card className={cn(
            "rounded-[2.5rem] border-none shadow-xl overflow-hidden relative group",
            isPro ? "bg-gradient-to-br from-indigo-900 to-black text-white" : "bg-card"
        )}>
            <div className="absolute top-0 right-0 p-8 opacity-10 rotate-12 transition-transform group-hover:scale-110">
                {isPro ? <Sparkles className="h-48 w-48" /> : <Zap className="h-48 w-48" />}
            </div>

            <CardHeader className="p-10 pb-4 relative z-10">
                <div className="flex justify-between items-start">
                    <div className="space-y-1">
                        <p className={cn("text-[10px] font-black uppercase tracking-[0.3em]", isPro ? "text-primary" : "text-muted-foreground")}>Ecosystem Tier</p>
                        <CardTitle className="text-5xl font-black italic uppercase tracking-tighter leading-none">
                            {isPro ? 'Pro Member' : 'Freemium'}
                        </CardTitle>
                    </div>
                    <Badge className={cn(
                        "rounded-full h-8 px-5 font-black uppercase italic tracking-widest border-2",
                        isPro ? "bg-primary/20 text-primary border-primary/20" : "bg-muted text-muted-foreground"
                    )}>
                        {isPro ? 'Active Pulse' : 'Basic Node'}
                    </Badge>
                </div>
            </CardHeader>

            <CardContent className="p-10 pt-0 relative z-10 space-y-10">
                {isPro ? (
                    <div className="space-y-6">
                        <div className="flex items-center gap-6 pt-6 border-t border-white/5">
                            <div className="bg-white/5 px-6 py-3 rounded-2xl border border-white/10 backdrop-blur-md">
                                <div className="flex items-center gap-2 mb-1">
                                    <Clock className="h-3 w-3 text-primary" />
                                    <span className="text-[10px] font-black uppercase tracking-widest text-primary">Time Remaining</span>
                                </div>
                                <p className="text-3xl font-black italic tracking-tighter">{daysRemaining} Days</p>
                            </div>
                            <p className="text-xs text-indigo-100/60 leading-relaxed font-medium italic max-w-[200px]">
                                "Premium discovery algorithms and high-velocity trade nodes are active."
                            </p>
                        </div>
                        <Button variant="outline" className="rounded-xl h-12 border-white/20 text-white hover:bg-white/5 font-black uppercase italic tracking-widest">
                            Extend Subscription
                        </Button>
                    </div>
                ) : (
                    <div className="space-y-8 pt-6 border-t border-dashed">
                        <div className="grid grid-cols-2 gap-4">
                            <FeatureNode text="High-Velocity Listings" />
                            <FeatureNode text="Pro Badge Identity" />
                            <FeatureNode text="Exclusive Trade Nodes" />
                            <FeatureNode text="Neural Search Priority" />
                        </div>
                        <Button className="w-full h-16 rounded-[1.5rem] bg-primary text-white font-black uppercase italic tracking-widest shadow-2xl shadow-primary/20 gap-3 transition-all active:scale-[0.98]">
                            <Sparkles className="h-5 w-5 fill-current" /> Upgrade to Pro Protocol <ArrowRight className="h-5 w-5" />
                        </Button>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}

function FeatureNode({ text }: { text: string }) {
    return (
        <div className="flex items-center gap-2">
            <CheckCircle2 className="h-3.5 w-3.5 text-primary" />
            <span className="text-[10px] font-bold uppercase text-muted-foreground">{text}</span>
        </div>
    );
}
