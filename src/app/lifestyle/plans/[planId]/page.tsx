
'use client';

import React, { useState, useMemo } from 'react';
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

    // Approval Flow State
    const [approvalNote, setApprovalNote] = useState('');
    const [workedAsExpected, setWorkedAsExpected] = useState('yes');

    const progress = useMemo(() => {
        if (!plan?.strategies?.length) return 0;
        const done = plan.strategies.filter((s: any) => s.completed).length;
        return Math.round((done / plan.strategies.length) * 100);
    }, [plan?.strategies]);

    const handleToggleStrategy = async (id: string) => {
        if (!planRef || !plan) return;
        const updated = plan.strategies.map((s: any) => s.id === id ? { ...s, completed: !s.completed } : s);
        await updateDoc(planRef, { strategies: updated });
    };

    const handleCompletePlan = async () => {
        if (!planRef) return;
        await updateDoc(planRef, { status: 'completed' });
        toast({ title: "Goal Fulfilled! 🏁", description: "The plan is now ready for final approval." });
    };

    const handleApproval = async (approved: boolean) => {
        if (!planRef) return;
        await updateDoc(planRef, {
            approvalStatus: approved ? 'approved' : 'disapproved',
            notes: approvalNote,
            completedAt: approved ? serverTimestamp() : null
        });
        toast({ title: approved ? "Plan Validated! ✨" : "Plan Disapproved", description: approved ? "Strategic success registered." : "Notes saved for future revision." });
    };

    if (isLoading) return <div className="h-screen flex items-center justify-center"><Loader2 className="animate-spin text-primary h-12 w-12" /></div>;
    if (!plan) return <div className="container py-32 text-center">Plan not found.</div>;

    const daysLeft = differenceInDays(plan.deadline.toDate(), new Date());
    const isOverdue = daysLeft < 0 && plan.status !== 'completed';

    return (
        <div className="container max-w-4xl mx-auto py-12 px-4 pb-32 space-y-8 animate-in fade-in duration-500">
            <header className="flex items-center justify-between mb-8">
                <Button variant="ghost" onClick={() => router.back()} className="rounded-full hover:bg-primary/5">
                    <ArrowLeft className="mr-2 h-4 w-4" /> Dashboard
                </Button>
                <div className="flex gap-2">
                    <Button variant="outline" size="icon" className="rounded-xl"><Edit className="h-4 w-4" /></Button>
                    <Button variant="outline" size="icon" className="rounded-xl text-destructive"><Trash2 className="h-4 w-4" /></Button>
                </div>
            </header>

            <div className="grid lg:grid-cols-3 gap-8">
                {/* Left Side: Overview */}
                <div className="lg:col-span-2 space-y-8">
                    <Card className="rounded-[3rem] border-none shadow-2xl bg-gradient-to-br from-background to-muted/20 overflow-hidden">
                        <CardHeader className="p-10">
                            <div className="flex flex-wrap gap-3 mb-6">
                                <Badge className={cn("rounded-full uppercase italic tracking-tighter", plan.priority === 'high' ? 'bg-red-500' : 'bg-primary')}>
                                    {plan.priority} Priority
                                </Badge>
                                <Badge variant="outline" className="rounded-full border-primary/20 text-primary uppercase font-black tracking-widest text-[9px]">
                                    Strategy ID: {planId.substring(0, 8)}
                                </Badge>
                            </div>
                            <CardTitle className="text-5xl font-black italic uppercase tracking-tighter leading-none mb-4">
                                {plan.title}
                            </CardTitle>
                            <p className="text-lg text-muted-foreground font-medium italic">"{plan.description || 'Executing a bold vision...'}"</p>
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
                                <div className={cn(
                                    "p-5 rounded-[2rem] border shadow-inner flex items-center gap-4",
                                    isOverdue ? "bg-red-50 border-red-200" : "bg-background/60"
                                )}>
                                    <div className={cn("h-10 w-10 rounded-2xl flex items-center justify-center", isOverdue ? "bg-red-500 text-white" : "bg-primary/10 text-primary")}><Clock className="h-5 w-5"/></div>
                                    <div>
                                        <p className={cn("text-[10px] font-black uppercase", isOverdue ? "text-red-500" : "opacity-40")}>{isOverdue ? 'Lapsed' : 'Remaining'}</p>
                                        <p className={cn("text-sm font-black italic tracking-tighter", isOverdue && "text-red-600")}>{isOverdue ? 'Overdue' : `${daysLeft} Days`}</p>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-4">
                                <div className="flex justify-between items-end">
                                    <p className="text-[10px] font-black uppercase tracking-widest text-primary">Strategic Completion</p>
                                    <span className="text-2xl font-black italic tracking-tighter text-primary">{progress}%</span>
                                </div>
                                <Progress value={progress} className="h-3 bg-muted shadow-inner" />
                            </div>
                        </CardContent>
                    </Card>

                    {/* Strategies Checklist */}
                    <div className="space-y-4">
                        <h3 className="text-xs font-black uppercase tracking-[0.3em] text-muted-foreground ml-3">Phased Execution</h3>
                        <div className="space-y-3">
                            {plan.strategies.map((s: any) => (
                                <Card key={s.id} className={cn(
                                    "rounded-3xl border-2 transition-all group",
                                    s.completed ? "border-green-500/30 bg-green-500/5 shadow-inner" : "border-muted/30 hover:border-primary/20"
                                )}>
                                    <CardContent className="p-6 flex items-center justify-between gap-6">
                                        <div className="flex items-center gap-4 flex-1">
                                            <Checkbox 
                                                id={s.id} 
                                                checked={s.completed} 
                                                onCheckedChange={() => handleToggleStrategy(s.id)}
                                                className="h-6 w-6 rounded-lg data-[state=checked]:bg-green-500" 
                                            />
                                            <div className="min-w-0">
                                                <label htmlFor={s.id} className={cn(
                                                    "text-lg font-bold block cursor-pointer transition-all",
                                                    s.completed ? "line-through opacity-40 italic" : ""
                                                )}>
                                                    {s.name}
                                                </label>
                                                <p className="text-[10px] uppercase font-black opacity-30 tracking-widest">{s.assignedTo} • {s.timeline}</p>
                                            </div>
                                        </div>
                                        {s.completed && <CheckCircle2 className="h-5 w-5 text-green-500 animate-in zoom-in" />}
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Right Side: Approval & Flow */}
                <div className="space-y-8">
                    {/* Primary Action */}
                    {plan.status === 'in-progress' && (
                        <Card className="rounded-[2.5rem] p-8 text-center bg-primary text-white shadow-2xl shadow-primary/20 space-y-6">
                            <div className="h-16 w-16 bg-white/20 rounded-2xl flex items-center justify-center mx-auto backdrop-blur-md">
                                <Zap className="h-8 w-8" />
                            </div>
                            <div className="space-y-2">
                                <h4 className="text-xl font-black italic uppercase tracking-tighter leading-tight">Seal the Goal</h4>
                                <p className="text-xs text-white/80 font-medium">Once all strategies are in play, mark the plan as complete to begin validation.</p>
                            </div>
                            <Button 
                                disabled={progress < 100} 
                                className="w-full h-14 rounded-2xl bg-white text-primary font-black uppercase italic tracking-widest hover:bg-white/90 disabled:opacity-30"
                                onClick={handleCompletePlan}
                            >
                                {progress < 100 ? `Finish Strategies (${progress}%)` : 'Execute Plan Completion'}
                            </Button>
                        </Card>
                    )}

                    {/* Approval Section */}
                    {plan.status === 'completed' && (
                        <Card className="rounded-[2.5rem] overflow-hidden border-none shadow-2xl bg-card">
                            <div className={cn(
                                "p-6 text-center text-white",
                                plan.approvalStatus === 'pending' ? 'bg-amber-500' :
                                plan.approvalStatus === 'approved' ? 'bg-green-600' : 'bg-red-600'
                            )}>
                                <ShieldCheck className="h-8 w-8 mx-auto mb-2" />
                                <h4 className="text-2xl font-black italic uppercase tracking-tighter leading-none">
                                    {plan.approvalStatus === 'pending' ? 'Strategic Audit' : `Plan ${plan.approvalStatus}`}
                                </h4>
                            </div>
                            
                            <CardContent className="p-8 space-y-6">
                                {plan.approvalStatus === 'pending' ? (
                                    <>
                                        <div className="space-y-3">
                                            <Label className="text-[10px] font-black uppercase tracking-widest opacity-60">Did it work as expected?</Label>
                                            <RadioGroup value={workedAsExpected} onValueChange={setWorkedAsExpected} className="flex gap-4">
                                                <div className="flex items-center space-x-2 bg-muted/40 p-3 rounded-xl flex-1 border">
                                                    <RadioGroupItem value="yes" id="yes" />
                                                    <Label htmlFor="yes" className="font-bold">YES</Label>
                                                </div>
                                                <div className="flex items-center space-x-2 bg-muted/40 p-3 rounded-xl flex-1 border">
                                                    <RadioGroupItem value="no" id="no" />
                                                    <Label htmlFor="no" className="font-bold">NO</Label>
                                                </div>
                                            </RadioGroup>
                                        </div>
                                        <div className="space-y-2">
                                            <Label className="text-[10px] font-black uppercase tracking-widest opacity-60">Post-Action Notes</Label>
                                            <Textarea 
                                                value={approvalNote} 
                                                onChange={e => setApprovalNote(e.target.value)} 
                                                placeholder="Observations, lessons learned..." 
                                                maxLength={300}
                                                className="rounded-xl min-h-[100px]"
                                            />
                                        </div>
                                        <div className="grid grid-cols-2 gap-3 pt-2">
                                            <Button variant="outline" className="rounded-xl h-12 text-destructive border-destructive/20 gap-2" onClick={() => handleApproval(false)}>
                                                <XCircle className="h-4 w-4" /> Fail
                                            </Button>
                                            <Button className="rounded-xl h-12 bg-green-600 hover:bg-green-700 shadow-lg gap-2" onClick={() => handleApproval(true)}>
                                                <CheckCircle2 className="h-4 w-4" /> Approve
                                            </Button>
                                        </div>
                                    </>
                                ) : (
                                    <div className="text-center space-y-6">
                                        <div className="bg-muted/40 p-6 rounded-[2rem] border-2 border-dashed">
                                            <p className="text-sm font-bold italic leading-relaxed">"{plan.notes || 'No approval notes provided.'}"</p>
                                        </div>
                                        {plan.completedAt && (
                                            <div className="flex items-center justify-center gap-2 text-xs font-black uppercase tracking-widest opacity-40">
                                                <Calendar className="h-4 w-4" /> Validated on {format(plan.completedAt.toDate(), 'PPP')}
                                            </div>
                                        )}
                                        <Button variant="ghost" className="rounded-full w-full uppercase font-black text-[10px] tracking-widest" onClick={() => {
                                            updateDoc(planRef, { approvalStatus: 'pending', status: 'completed' });
                                        }}>Re-Audit Plan</Button>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    )}

                    <Card className="bg-muted/20 border-none rounded-[2rem] p-6 space-y-4">
                        <div className="flex items-center gap-2 text-primary">
                            <Info className="h-4 w-4" />
                            <span className="text-[10px] font-black uppercase tracking-widest">Plan Intelligence</span>
                        </div>
                        <p className="text-[11px] leading-relaxed font-medium text-muted-foreground italic">
                            Strategizing allows you to break complex goals into manageable phases. Use the approval flow to learn from what worked and what didn't for future success. 🌿
                        </p>
                    </Card>
                </div>
            </div>
        </div>
    );
}
