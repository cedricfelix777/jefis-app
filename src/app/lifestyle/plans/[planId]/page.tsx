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

    // Handle last strategy completion notification
    useEffect(() => {
        if (progress === 100 && plan?.status === 'in-progress') {
            toast({ 
                title: "Goal Node Primed! 🏁", 
                description: "All subdivisions complete. Execute plan archiving now.",
                icon: <Zap className="h-4 w-4 text-primary" />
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
        toast({ title: "Plan Archived! 🏁", description: "The strategy is now ready for final audit." });
    };

    const handleApproval = async (approved: boolean) => {
        if (!planRef) return;
        audioManager.vibrate(30);
        await updateDoc(planRef, {
            approvalStatus: approved ? 'approved' : 'disapproved',
            notes: approvalNote,
            completedAt: approved ? serverTimestamp() : null
        });
        toast({ title: approved ? "Strategic Success ✨" : "Revision Required", description: approved ? "Plan verified and closed." : "Audit notes saved." });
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
                <div className="flex gap-2">
                    <Button variant="outline" size="icon" className="rounded-xl h-10 w-10 border-primary/10"><Edit className="h-4 w-4" /></Button>
                    <Button variant="outline" size="icon" className="rounded-xl h-10 w-10 border-red-100 text-red-500"><Trash2 className="h-4 w-4" /></Button>
                </div>
            </header>

            <div className="grid lg:grid-cols-3 gap-12">
                {/* Left Side: Overview */}
                <div className="lg:col-span-2 space-y-10">
                    <Card className="rounded-[3rem] border-none shadow-2xl bg-gradient-to-br from-background to-muted/20 overflow-hidden">
                        <CardHeader className="p-10 pb-6">
                            <div className="flex flex-wrap gap-3 mb-6">
                                <Badge className={cn("rounded-full uppercase italic tracking-tighter h-6 px-4 shadow-sm", plan.priority === 'high' ? 'bg-red-500' : 'bg-primary')}>
                                    {plan.priority} Priority
                                </Badge>
                                <Badge variant="outline" className="rounded-full border-primary/20 text-primary uppercase font-black tracking-widest text-[9px] h-6 px-4">
                                    ID: {planId.substring(0, 8)}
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
                                        <p className="text-[10px] font-black uppercase opacity-40">Target Deadline</p>
                                        <p className="text-sm font-black italic tracking-tighter">{format(plan.deadline.toDate(), 'PPP')}</p>
                                    </div>
                                </div>
                                <div className={cn(
                                    "p-5 rounded-[2rem] border shadow-inner flex items-center gap-4 transition-colors",
                                    isOverdue ? "bg-red-50 border-red-200" : "bg-background/60"
                                )}>
                                    <div className={cn("h-10 w-10 rounded-2xl flex items-center justify-center", isOverdue ? "bg-red-500 text-white shadow-lg" : "bg-primary/10 text-primary")}><Clock className="h-5 w-5"/></div>
                                    <div>
                                        <p className={cn("text-[10px] font-black uppercase", isOverdue ? "text-red-500" : "opacity-40")}>{isOverdue ? 'Node Lapsed' : 'Remaining'}</p>
                                        <p className={cn("text-sm font-black italic tracking-tighter", isOverdue && "text-red-600")}>{isOverdue ? 'Overdue' : `${daysLeft} Days`}</p>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-4 pt-4">
                                <div className="flex justify-between items-end">
                                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-primary leading-none">Completion Status</p>
                                    <span className="text-3xl font-black italic tracking-tighter text-primary">{progress}%</span>
                                </div>
                                <Progress value={progress} className="h-3 bg-muted shadow-inner" />
                            </div>
                        </CardContent>
                    </Card>

                    {/* Strategies Checklist */}
                    <div className="space-y-6">
                        <div className="flex items-center gap-3 ml-3">
                            <h3 className="text-xs font-black uppercase tracking-[0.3em] text-muted-foreground">Strategic Subdivisions</h3>
                            <div className="h-px flex-1 bg-muted/40" />
                        </div>
                        <div className="space-y-4">
                            {plan.strategies.map((s: any) => (
                                <Card key={s.id} className={cn(
                                    "rounded-3xl border-2 transition-all duration-300 group overflow-hidden",
                                    s.completed ? "border-green-500/30 bg-green-50/5 shadow-inner opacity-70" : "border-muted/30 hover:border-primary/20 hover:shadow-xl hover:-translate-y-0.5"
                                )}>
                                    <CardContent className="p-8 flex items-start justify-between gap-6">
                                        <div className="flex items-start gap-5 flex-1">
                                            <div className="pt-1">
                                                <Checkbox 
                                                    id={s.id} 
                                                    checked={s.completed} 
                                                    onCheckedChange={() => handleToggleStrategy(s.id)}
                                                    className="h-7 w-7 rounded-xl data-[state=checked]:bg-green-600 border-2" 
                                                />
                                            </div>
                                            <div className="min-w-0 space-y-2">
                                                <label htmlFor={s.id} className={cn(
                                                    "text-xl font-black italic uppercase tracking-tighter block cursor-pointer transition-all leading-tight",
                                                    s.completed ? "line-through opacity-40" : ""
                                                )}>
                                                    {s.name}
                                                </label>
                                                {s.description && !s.completed && (
                                                    <p className="text-xs font-medium italic text-muted-foreground leading-relaxed">
                                                        "{s.description}"
                                                    </p>
                                                )}
                                                <div className="flex flex-wrap gap-4 pt-1">
                                                     <div className="flex items-center gap-1.5 text-[9px] font-black uppercase tracking-widest opacity-40">
                                                        <Clock className="h-3 w-3" /> {s.timeline}
                                                     </div>
                                                     <div className="flex items-center gap-1.5 text-[9px] font-black uppercase tracking-widest opacity-40">
                                                        <User className="h-3 w-3" /> Assigned: {s.assignedTo}
                                                     </div>
                                                </div>
                                            </div>
                                        </div>
                                        {s.completed && <CheckCircle2 className="h-6 w-6 text-green-500 animate-in zoom-in shrink-0 mt-1" />}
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
                        <Card className="rounded-[3rem] p-10 text-center bg-primary text-white shadow-2xl shadow-primary/20 space-y-8 relative overflow-hidden group">
                            <div className="absolute top-0 right-0 p-8 opacity-10 rotate-12 transition-transform group-hover:scale-110"><Zap className="h-32 w-32" /></div>
                            <div className="h-20 w-20 bg-white/20 rounded-[2rem] flex items-center justify-center mx-auto backdrop-blur-md shadow-inner">
                                <Zap className="h-10 w-10 text-white animate-pulse" />
                            </div>
                            <div className="space-y-3 relative z-10">
                                <h4 className="text-2xl font-black italic uppercase tracking-tighter leading-none">Goal Fulfillment</h4>
                                <p className="text-xs text-white/80 font-medium leading-relaxed italic px-4">
                                    "Archive the goal once all subdivisions are checked. This initiates the final strategic audit node."
                                </p>
                            </div>
                            <Button 
                                disabled={progress < 100} 
                                className="w-full h-18 rounded-[1.8rem] bg-white text-primary font-black uppercase italic tracking-widest hover:bg-white/90 disabled:opacity-30 shadow-xl relative z-10 transition-all active:scale-95"
                                onClick={handleCompletePlan}
                            >
                                {progress < 100 ? `Finish Stages (${progress}%)` : 'Archive Complete Plan'}
                            </Button>
                        </Card>
                    )}

                    {/* Approval Section */}
                    {plan.status === 'completed' && (
                        <Card className="rounded-[3rem] overflow-hidden border-none shadow-2xl bg-card">
                            <div className={cn(
                                "p-8 text-center text-white space-y-2",
                                plan.approvalStatus === 'pending' ? 'bg-amber-500' :
                                plan.approvalStatus === 'approved' ? 'bg-green-600' : 'bg-red-600'
                            )}>
                                <ShieldCheck className="h-10 w-10 mx-auto mb-2" />
                                <h4 className="text-3xl font-black italic uppercase tracking-tighter leading-none">
                                    {plan.approvalStatus === 'pending' ? 'Strategic Audit' : `Plan ${plan.approvalStatus}`}
                                </h4>
                                <p className="text-[10px] font-bold uppercase tracking-widest opacity-80">Verification Mode</p>
                            </div>
                            
                            <CardContent className="p-8 space-y-8">
                                {plan.approvalStatus === 'pending' ? (
                                    <>
                                        <div className="space-y-4">
                                            <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Performance Logic</Label>
                                            <p className="text-xs font-bold italic text-muted-foreground">Did the execution node work as expected?</p>
                                            <RadioGroup value={workedAsExpected} onValueChange={setWorkedAsExpected} className="flex gap-4">
                                                <div className={cn("flex items-center space-x-2 p-4 rounded-2xl border transition-all cursor-pointer flex-1", workedAsExpected === 'yes' ? "bg-green-50 border-green-200" : "bg-muted/30")} onClick={() => setWorkedAsExpected('yes')}>
                                                    <RadioGroupItem value="yes" id="yes" />
                                                    <Label htmlFor="yes" className="font-black italic uppercase cursor-pointer">YES</Label>
                                                </div>
                                                <div className={cn("flex items-center space-x-2 p-4 rounded-2xl border transition-all cursor-pointer flex-1", workedAsExpected === 'no' ? "bg-red-50 border-red-200" : "bg-muted/30")} onClick={() => setWorkedAsExpected('no')}>
                                                    <RadioGroupItem value="no" id="no" />
                                                    <Label htmlFor="no" className="font-black italic uppercase cursor-pointer">NO</Label>
                                                </div>
                                            </RadioGroup>
                                        </div>
                                        <div className="space-y-3">
                                            <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Archive Notes</Label>
                                            <Textarea 
                                                value={approvalNote} 
                                                onChange={e => setApprovalNote(e.target.value)} 
                                                placeholder="Observations, specific failures, or lessons for future nodes..." 
                                                maxLength={300}
                                                className="rounded-2xl min-h-[120px] bg-muted/30 border-none shadow-inner p-4 font-medium"
                                            />
                                        </div>
                                        <div className="grid grid-cols-2 gap-4 pt-2">
                                            <Button variant="outline" className="rounded-2xl h-14 text-red-600 border-red-100 font-black uppercase italic tracking-tighter gap-2 hover:bg-red-50" onClick={() => handleApproval(false)}>
                                                <XCircle className="h-5 w-5" /> Fail Node
                                            </Button>
                                            <Button className="rounded-2xl h-14 bg-green-600 hover:bg-green-700 shadow-xl font-black uppercase italic tracking-widest gap-2" onClick={() => handleApproval(true)}>
                                                <CheckCircle2 className="h-5 w-5" /> Approve
                                            </Button>
                                        </div>
                                    </>
                                ) : (
                                    <div className="text-center space-y-8 py-4">
                                        <div className="bg-muted/40 p-8 rounded-[2.5rem] border-2 border-dashed relative">
                                            <p className="text-base font-bold italic leading-relaxed text-foreground/80">"{plan.notes || 'No audit notes archived.'}"</p>
                                            <Zap className="absolute bottom-4 right-4 h-4 w-4 text-primary opacity-20" />
                                        </div>
                                        {plan.completedAt && (
                                            <div className="flex items-center justify-center gap-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-60">
                                                <Calendar className="h-4 w-4" /> Validated on {format(plan.completedAt.toDate(), 'PPPP')}
                                            </div>
                                        )}
                                        <Button variant="ghost" className="rounded-full w-full uppercase font-black text-[10px] tracking-[0.3em] opacity-40 hover:opacity-100 transition-opacity" onClick={() => {
                                            updateDoc(planRef, { approvalStatus: 'pending', status: 'completed' });
                                        }}>Re-Open Audit Node</Button>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    )}

                    <Card className="bg-primary/5 border-2 border-dashed border-primary/20 rounded-[2.5rem] p-8 space-y-6">
                        <div className="flex items-center gap-3 text-primary">
                            <div className="h-10 w-10 rounded-xl bg-background flex items-center justify-center shadow-sm"><Info className="h-5 w-5" /></div>
                            <span className="text-xs font-black uppercase tracking-widest">Plan Intelligence</span>
                        </div>
                        <p className="text-xs leading-relaxed font-medium text-muted-foreground italic">
                            "Break complex goals into manageable subdivisions. Enforce discipline by only completing the primary plan once every tactical stage is checked." 🌿
                        </p>
                    </Card>
                </div>
            </div>
        </div>
    );
}

function User({ className }: { className?: string }) {
    return <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
}
