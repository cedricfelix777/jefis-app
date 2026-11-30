"use client";

import React, { useState, useMemo, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useFirebase, useDoc, useMemoFirebase } from '@/firebase';
import { doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Clock, Calendar, Loader2, Zap } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import { format, differenceInDays } from 'date-fns';
import { cn } from '@/lib/utils';
import { audioManager } from '@/lib/audio-manager';

export function PlanView({ planId }: { planId: string }) {
    const { user, firestore } = useFirebase() || {};
    const router = useRouter();
    const { toast } = useToast();

    const planRef = useMemoFirebase(() => {
        if (!user || !firestore || !planId) return null;
        return doc(firestore, 'users', user.uid, 'lifestyle', 'plans_doc', 'plans', planId);
    }, [user, firestore, planId]);

    const { data: plan, isLoading } = useDoc<any>(planRef);

    const progress = useMemo(() => {
        if (!plan?.strategies?.length) return 0;
        const done = plan.strategies.filter((s: any) => s.completed).length;
        return Math.round((done / plan.strategies.length) * 100);
    }, [plan?.strategies]);

    const handleToggleStrategy = async (id: string) => {
        if (!planRef || !plan) return;
        audioManager.vibrate(20);
        const updated = plan.strategies.map((s: any) => s.id === id ? { ...s, completed: !s.completed } : s);
        await updateDoc(planRef, { strategies: updated });
    };

    if (isLoading) return <div className="h-screen flex items-center justify-center"><Loader2 className="animate-spin text-primary h-12 w-12" /></div>;

    return (
        <div className="container max-w-4xl mx-auto py-12 px-4 pb-32 space-y-8 animate-in fade-in duration-500">
            <header className="flex items-center justify-between mb-8">
                <Button variant="ghost" onClick={() => router.back()} className="rounded-full hover:bg-primary/5">
                    <ArrowLeft className="mr-2 h-4 w-4" /> Strategy Hub
                </Button>
            </header>

            <div className="grid lg:grid-cols-3 gap-12">
                <div className="lg:col-span-2 space-y-10">
                    <Card className="rounded-[3rem] border-none shadow-2xl bg-gradient-to-br from-background to-muted/20 overflow-hidden">
                        <CardHeader className="p-10 pb-6">
                            <CardTitle className="text-5xl font-black italic uppercase tracking-tighter leading-none mb-4">
                                {plan?.title || 'Plan Node'}
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="p-10 pt-0 space-y-8">
                            <Progress value={progress} className="h-3" />
                        </CardContent>
                    </Card>

                    <div className="space-y-4">
                        {plan?.strategies?.map((s: any) => (
                            <Card key={s.id} className={cn("rounded-3xl border-2 transition-all", s.completed ? "opacity-60 bg-muted/20" : "border-muted/30")}>
                                <CardContent className="p-6 flex items-start gap-4">
                                    <Checkbox checked={s.completed} onCheckedChange={() => handleToggleStrategy(s.id)} />
                                    <div className="flex-1">
                                        <p className={cn("font-bold text-lg", s.completed && "line-through")}>{s.name}</p>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
