'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useFirebase, useDoc, useMemoFirebase } from '@/firebase';
import { doc, updateDoc, serverTimestamp, Timestamp } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, CheckCircle2, Clock, Calendar, AlertCircle, Edit, Trash2, Send, XCircle, Loader2, Zap, Info, ShieldCheck } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { format, differenceInDays } from 'date-fns';
import { cn } from '@/lib/utils';
import { audioManager } from '@/lib/audio-manager';

/**
 * @fileOverview High-Fidelity Strategic Plan Node.
 * Static Export Node: Handled as a client-side template.
 */

export async function generateStaticParams() {
    return [{ planId: 'active' }];
}

export default function PlanDetailPage({ params }: { params: Promise<{ planId: string }> }) {
    const { planId } = React.use(params);
    const { user, firestore } = useFirebase();
    const router = useRouter();
    const { toast } = useToast();

    const planRef = useMemoFirebase(() => {
        if (!user || !firestore || !planId) return null;
        return doc(firestore, 'users', user.uid, 'lifestyle', 'plans', planId);
    }, [user, firestore, planId]);

    const { data: plan, isLoading } = useDoc<any>(planRef);

    const [approvalNote, setApprovalNote] = useState('');
    const [workedAsExpected, setWorkedAsExpected] = useState('yes');

    const progress = useMemo(() => {
        if (!plan?.strategies?.length) return 0;
        const done = plan.strategies.filter((s: any) => s.completed).length;
        return Math.round((done / plan.strategies.length) * 100);
    }, [plan?.strategies]);

    useEffect(() => {
        if (progress === 100 && plan?.status === 'in-progress') {
            toast({ 
                title: "Goal Node Primed! 🏁", 
                description: "All subdivisions complete. Execute plan archiving now."
            });
            audioManager.playSFX('victory');
        }
    }, [progress, plan?.status, toast]);

    const handleToggleStrategy = async (id: string) => {
        if (!planRef || !plan) return;
        audioManager.vibrate(20);
        const updated = plan.strategies.map((s: any) => s.id === id ? { ...s, completed: !s.completed } : s);
        await updateDoc(planRef, { strategies: updated });
    };

    const handleCompletePlan = async () => {
        if (!planRef) return;
        audioManager.vibrate([100, 50, 100]);
        await updateDoc(planRef, { status: 'completed' });
        toast({ title: "Plan Archived! 🏁" });
    };

    const handleApproval = async (approved: boolean) => {
        if (!planRef) return;
        audioManager.vibrate(30);
        await updateDoc(planRef, {
            approvalStatus: approved ? 'approved' : 'disapproved',
            notes: approvalNote,
            completedAt: approved ? serverTimestamp() : null
        });
        toast({ title: approved ? "Strategic Success ✨" : "Revision Required" });
    };

    if (isLoading) return <div className="h-screen flex items-center justify-center"><Loader2 className="animate-spin text-primary h-12 w-12" /></div>;
    if (!plan) return <div className="container py-32 text-center italic opacity-40">Strategic node unreachable.</div>;

    const daysLeft = differenceInDays(plan.deadline.toDate(), new Date());
    const isOverdue = daysLeft < 0 && plan.status !== 'completed';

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
                            <div className="flex flex-wrap gap-3 mb-6">
                                <Badge className={cn("rounded-full uppercase italic tracking-tighter h-6 px-4 shadow-sm", plan.priority === 'high' ? 'bg-red-500' : 'bg-primary')}>
                                    {plan.priority} Priority
                                </Badge>
                            </div>
                            <CardTitle className="text-5xl font-black italic uppercase tracking-tighter leading-none mb-4">
                                {plan.title}
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="p-10 pt-0 space-y-8">
                            <div className="grid grid-cols-2 gap-6">
                                <div className="bg-background/60 p-5 rounded-[2rem] border shadow-inner flex items-center gap-4">
                                    <div className="h-10 w-10 rounded-2xl bg-primary/10 flex items-center justify-center text-primary"><Calendar className="h-5 w-5"/></div>
                                    <div>
                                        <p className="text-[10px] font-black uppercase opacity-40">Deadline</p>
                                        <p className="text-sm font-black italic tracking-tighter">{format(plan.deadline.toDate(), 'PPP')}</p>
                                    </div>
                                </div>
                                <div className={cn("p-5 rounded-[2rem] border shadow-inner flex items-center gap-4", isOverdue ? "bg-red-50" : "bg-background/60")}>
                                    <div className={cn("h-10 w-10 rounded-2xl flex items-center justify-center", isOverdue ? "bg-red-500 text-white" : "bg-primary/10 text-primary")}><Clock className="h-5 w-5"/></div>
                                    <div>
                                        <p className="text-[10px] font-black uppercase">{isOverdue ? 'Node Lapsed' : 'Remaining'}</p>
                                        <p className="text-sm font-black italic tracking-tighter">{isOverdue ? 'Overdue' : `${daysLeft} Days`}</p>
                                    </div>
                                </div>
                            </div>
                            <Progress value={progress} className="h-3" />
                        </CardContent>
                    </Card>

                    <div className="space-y-4">
                        {plan.strategies.map((s: any) => (
                            <Card key={s.id} className={cn("rounded-3xl border-2 transition-all", s.completed ? "opacity-60 bg-muted/20" : "border-muted/30")}>
                                <CardContent className="p-6 flex items-start gap-4">
                                    <Checkbox checked={s.completed} onCheckedChange={() => handleToggleStrategy(s.id)} />
                                    <div className="flex-1">
                                        <p className={cn("font-bold text-lg", s.completed && "line-through")}>{s.name}</p>
                                        <p className="text-xs text-muted-foreground italic mt-1">{s.description}</p>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </div>

                <div className="space-y-6">
                    {plan.status === 'in-progress' && (
                        <Card className="rounded-[2.5rem] bg-primary text-white p-8 text-center space-y-6">
                            <Zap className="mx-auto h-10 w-10" />
                            <h4 className="text-2xl font-black italic uppercase tracking-tighter">Goal Audit</h4>
                            <Button disabled={progress < 100} className="w-full bg-white text-primary font-black uppercase italic" onClick={handleCompletePlan}>
                                Archive Plan
                            </Button>
                        </Card>
                    )}
                </div>
            </div>
        </div>
    );
}

function User({ className }: { className?: string }) {
    return <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
}
