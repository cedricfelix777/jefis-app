'use client';

import React, { useState, useMemo, useTransition } from 'react';
import { useFirebase, useCollection, useMemoFirebase, addDocumentNonBlocking } from '@/firebase';
import { collection, query, orderBy, serverTimestamp, Timestamp } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Plus, LayoutList, Calendar, CheckCircle2, Clock, Search, PieChart as PieIcon, Loader2, Zap, Trash2, ChevronRight, Info } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { format, differenceInDays } from 'date-fns';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { SkeletonLoader } from '@/components/SkeletonLoader';
import { audioManager } from '@/lib/audio-manager';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * Strict Dynamic Import: Defer heavy analytical charting nodes.
 */
const StrategyAnalytics = dynamic(() => import('@/components/lifestyle/strategy-analytics').then(mod => mod.StrategyAnalytics), {
    ssr: false,
    loading: () => <div className="h-48 w-48 rounded-full border-8 border-muted/20 animate-pulse flex items-center justify-center bg-muted/5">
        <Loader2 className="h-6 w-6 animate-spin text-primary opacity-20" />
    </div>
});

type Strategy = {
    id: string;
    name: string;
    description: string;
    timeline: string;
    assignedTo: string;
    completed: boolean;
};

type Plan = {
    id: string;
    title: string;
    description: string;
    deadline: Timestamp;
    priority: 'low' | 'medium' | 'high';
    status: 'in-progress' | 'completed' | 'overdue';
    approvalStatus: 'pending' | 'approved' | 'disapproved';
    strategies: Strategy[];
    createdAt: Timestamp;
};

export default function PlansPage() {
    const { user, firestore } = useFirebase();
    const { toast } = useToast();
    const [isPending, startTransition] = useTransition();
    
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [sortBy, setSortBy] = useState('newest');
    
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [newPlan, setNewPlan] = useState({
        title: '',
        description: '',
        deadline: '',
        priority: 'medium' as const
    });
    const [strategies, setStrategies] = useState<Omit<Strategy, 'id' | 'completed'>[]>([]);

    const plansRef = useMemoFirebase(() => {
        if (!user || !firestore) return null;
        return collection(firestore, 'users', user.uid, 'lifestyle', 'plans');
    }, [user, firestore]);

    const plansQuery = useMemoFirebase(() => {
        if (!plansRef) return null;
        return query(plansRef, orderBy('createdAt', 'desc'));
    }, [plansRef]);

    const { data: plans, isLoading } = useCollection<Plan>(plansQuery);

    const filteredPlans = useMemo(() => {
        if (!plans) return [];
        return plans.filter(p => {
            const matchesSearch = p.title.toLowerCase().includes(searchQuery.toLowerCase());
            const matchesStatus = statusFilter === 'all' || p.status === statusFilter || p.approvalStatus === statusFilter;
            return matchesSearch && matchesStatus;
        }).sort((a, b) => {
            if (sortBy === 'deadline') return a.deadline.toMillis() - b.deadline.toDate().getTime();
            if (sortBy === 'priority') {
                const map = { high: 0, medium: 1, low: 2 };
                return map[a.priority] - map[b.priority];
            }
            return b.createdAt.toMillis() - a.createdAt.toMillis();
        });
    }, [plans, searchQuery, statusFilter, sortBy]);

    const stats = useMemo(() => {
        if (!plans) return { total: 0, completed: 0, inProgress: 0, overdue: 0, approved: 0 };
        const total = plans.length;
        const completed = plans.filter(p => p.status === 'completed').length;
        const inProgress = plans.filter(p => p.status === 'in-progress').length;
        const overdue = plans.filter(p => p.status === 'overdue').length;
        const approved = plans.filter(p => p.approvalStatus === 'approved').length;
        return { total, completed, inProgress, overdue, approved };
    }, [plans]);

    const handleAddStrategy = () => {
        audioManager.playSFX('click');
        setStrategies([...strategies, { name: '', description: '', timeline: '', assignedTo: 'Self' }]);
    };

    const handleRemoveStrategy = (index: number) => {
        audioManager.playSFX('pop');
        setStrategies(strategies.filter((_, i) => i !== index));
    };

    const handleCreatePlan = async () => {
        if (!user || !plansRef || !newPlan.title || !newPlan.deadline) {
            toast({ variant: 'destructive', title: "Missing Information" });
            return;
        }

        setIsLoading(true);
        audioManager.vibrate(50);

        const planData = {
            ...newPlan,
            deadline: Timestamp.fromDate(new Date(newPlan.deadline)),
            status: 'in-progress',
            approvalStatus: 'pending',
            strategies: strategies.map(s => ({ ...s, id: Math.random().toString(36).substring(7), completed: false })),
            createdAt: serverTimestamp(),
            userId: user.uid
        };

        try {
            await addDocumentNonBlocking(plansRef, planData);
            toast({ title: "Plan Deployed! 📝✨", description: "Subdivisions are now active." });
            setIsCreateOpen(false);
            setNewPlan({ title: '', description: '', deadline: '', priority: 'medium' });
            setStrategies([]);
        } catch (e) {
            toast({ variant: 'destructive', title: "Deployment Error" });
        } finally {
            setIsLoading(false);
        }
    };

    const handleFilterChange = (f: string) => {
        startTransition(() => {
            setStatusFilter(f);
        });
    };

    return (
        <div className="container max-w-6xl mx-auto py-12 px-4 pb-32 space-y-12 animate-in fade-in duration-700">
            <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                <div className="flex items-center gap-4">
                    <div className="h-14 w-14 rounded-2xl bg-primary/10 flex items-center justify-center text-primary shadow-inner">
                        <LayoutList className="h-8 w-8" />
                    </div>
                    <div>
                        <h1 className="text-4xl font-black italic uppercase tracking-tighter text-primary leading-none">Strategic Plans</h1>
                        <p className="text-sm text-muted-foreground mt-1 font-medium">Track your vision and execute subdivisions.</p>
                    </div>
                </div>
                <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
                    <DialogTrigger asChild>
                        <Button size="lg" className="rounded-2xl h-14 px-8 font-black uppercase italic shadow-xl bg-primary gap-2 transition-transform active:scale-95">
                            <Plus className="h-5 w-5" /> New Plan
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-2xl max-h-[95vh] overflow-hidden flex flex-col rounded-[2.5rem] border-none shadow-2xl p-0 bg-background">
                        <div className="bg-primary p-8 text-white shrink-0">
                            <DialogHeader>
                                <div className="flex items-center gap-3">
                                    <div className="h-12 w-12 rounded-2xl bg-white/20 flex items-center justify-center backdrop-blur-md">
                                        <Zap className="h-6 w-6" />
                                    </div>
                                    <div className="text-left">
                                        <DialogTitle className="text-3xl font-black italic uppercase tracking-tighter">Initialize Goal</DialogTitle>
                                        <DialogDescription className="text-white/80 font-medium italic">Break your vision into manageable stages and tactical phases.</DialogDescription>
                                    </div>
                                </div>
                            </DialogHeader>
                        </div>

                        <ScrollArea className="flex-1">
                            <div className="p-8 space-y-10 pb-40">
                                <section className="space-y-6">
                                    <div className="space-y-4">
                                        <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Plan Coordinates</Label>
                                        <Input placeholder="Plan Title (e.g. New Outlet Launch)" value={newPlan.title} onChange={e => setNewPlan({...newPlan, title: e.target.value})} maxLength={100} className="h-14 rounded-2xl bg-muted/40 border-none shadow-inner font-bold text-lg" />
                                        <Textarea placeholder="Vision description and expected outcomes..." value={newPlan.description} onChange={e => setNewPlan({...newPlan, description: e.target.value})} maxLength={500} className="rounded-2xl min-h-[100px] bg-muted/40 border-none shadow-inner p-4" />
                                        
                                        <div className="grid grid-cols-2 gap-6 pt-2">
                                            <div className="space-y-2">
                                                <Label className="text-[10px] font-black uppercase opacity-40 ml-1">Goal Deadline</Label>
                                                <div className="relative">
                                                    <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-primary" />
                                                    <Input type="date" value={newPlan.deadline} onChange={e => setNewPlan({...newPlan, deadline: e.target.value})} className="h-12 rounded-xl pl-11 bg-muted/40 border-none" />
                                                </div>
                                            </div>
                                            <div className="space-y-2">
                                                <Label className="text-[10px] font-black uppercase opacity-40 ml-1">Critical Priority</Label>
                                                <Select value={newPlan.priority} onValueChange={(v: any) => setNewPlan({...newPlan, priority: v})}>
                                                    <SelectTrigger className="h-12 rounded-xl bg-muted/40 border-none font-bold"><SelectValue /></SelectTrigger>
                                                    <SelectContent className="rounded-xl">
                                                        <SelectItem value="low" className="font-bold">Low Priority</SelectItem>
                                                        <SelectItem value="medium" className="font-bold">Medium Priority</SelectItem>
                                                        <SelectItem value="high" className="font-bold text-red-600">High Priority</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                            </div>
                                        </div>
                                    </div>
                                </section>

                                <section className="space-y-6 pt-8 border-t border-dashed">
                                    <div className="flex items-center justify-between px-1">
                                        <div className="space-y-0.5">
                                            <h3 className="text-sm font-black uppercase tracking-widest text-primary italic">Strategic Stages & Subdivisions</h3>
                                            <p className="text-[10px] text-muted-foreground font-medium italic">Complete the plan by fulfilling these nodes.</p>
                                        </div>
                                        <Button variant="outline" size="sm" className="rounded-full h-10 px-6 gap-2 border-primary/20 text-primary shadow-sm active:scale-95" onClick={handleAddStrategy}>
                                            <Plus className="h-4 w-4" /> Add Stage
                                        </Button>
                                    </div>

                                    <div className="space-y-4">
                                        <AnimatePresence initial={false}>
                                            {strategies.map((s, idx) => (
                                                <motion.div 
                                                    key={idx}
                                                    initial={{ opacity: 0, height: 0, y: -20 }}
                                                    animate={{ opacity: 1, height: 'auto', y: 0 }}
                                                    exit={{ opacity: 0, height: 0, scale: 0.95 }}
                                                    className="bg-muted/30 p-6 rounded-[2rem] border-2 border-dashed border-primary/10 space-y-4 relative group"
                                                >
                                                    <div className="space-y-2">
                                                        <Label className="text-[9px] font-black uppercase opacity-40">Stage Identity</Label>
                                                        <Input placeholder="e.g. Market Analysis Phase" value={s.name} onChange={e => {
                                                            const next = [...strategies];
                                                            next[idx].name = e.target.value;
                                                            setStrategies(next);
                                                        }} className="rounded-xl h-11 bg-background" />
                                                    </div>
                                                    <div className="grid grid-cols-2 gap-4">
                                                        <div className="space-y-1.5">
                                                            <Label className="text-[9px] font-black uppercase opacity-40">Target Timeline</Label>
                                                            <Input placeholder="e.g. Week 1-2" value={s.timeline} onChange={e => {
                                                                const next = [...strategies];
                                                                next[idx].timeline = e.target.value;
                                                                setStrategies(next);
                                                            }} className="rounded-xl h-10 bg-background text-xs" />
                                                        </div>
                                                        <div className="space-y-1.5">
                                                            <Label className="text-[9px] font-black uppercase opacity-40">Assigned Member</Label>
                                                            <Input placeholder="Name or 'Self'" value={s.assignedTo} onChange={e => {
                                                                const next = [...strategies];
                                                                next[idx].assignedTo = e.target.value;
                                                                setStrategies(next);
                                                            }} className="rounded-xl h-10 bg-background text-xs" />
                                                        </div>
                                                    </div>
                                                    <div className="space-y-1.5">
                                                        <Label className="text-[9px] font-black uppercase opacity-40">Objective Details</Label>
                                                        <Input placeholder="Brief specific goal..." value={s.description} onChange={e => {
                                                            const next = [...strategies];
                                                            next[idx].description = e.target.value;
                                                            setStrategies(next);
                                                        }} className="rounded-xl h-10 bg-background text-xs" />
                                                    </div>
                                                    <Button 
                                                        type="button" 
                                                        variant="ghost" 
                                                        size="icon" 
                                                        className="absolute top-2 right-2 text-destructive opacity-20 group-hover:opacity-100 transition-opacity"
                                                        onClick={() => handleRemoveStrategy(idx)}
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </Button>
                                                </motion.div>
                                            ))}
                                        </AnimatePresence>
                                        
                                        {strategies.length === 0 && (
                                            <div className="py-12 text-center bg-muted/10 rounded-[2.5rem] border-2 border-dashed flex flex-col items-center gap-3 opacity-40">
                                                <LayoutList className="h-8 w-8" />
                                                <p className="text-[10px] font-black uppercase tracking-widest">No subdivisions defined yet.</p>
                                            </div>
                                        )}
                                    </div>
                                </section>
                            </div>
                        </ScrollArea>

                        <div className="p-8 border-t bg-background/95 backdrop-blur-md absolute bottom-0 left-0 right-0 z-50">
                            <Button 
                                className="w-full h-16 rounded-[1.5rem] text-xl font-black uppercase italic tracking-widest shadow-2xl shadow-primary/20 bg-primary text-white" 
                                onClick={handleCreatePlan}
                                disabled={isLoading || !newPlan.title}
                            >
                                {isLoading ? <Loader2 className="animate-spin h-6 w-6" /> : "Deploy Strategic Vision"}
                            </Button>
                        </div>
                    </DialogContent>
                </Dialog>
            </header>

            <div className="grid lg:grid-cols-3 gap-8">
                <Card className="lg:col-span-2 border-none shadow-2xl bg-gradient-to-br from-primary/10 via-background to-background rounded-[2.5rem] overflow-hidden">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-xl font-black italic uppercase tracking-tighter flex items-center gap-2">
                            <PieIcon className="h-5 w-5 text-primary" /> Strategy Distribution
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="flex flex-col md:flex-row items-center justify-between gap-8 p-10">
                        <StrategyAnalytics stats={stats} />
                        <div className="flex-1 grid grid-cols-2 gap-6 w-full">
                            <StatBox label="Total Plans" value={stats.total} />
                            <StatBox label="Execution Rate" value={`${stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0}%`} color="text-green-600" />
                            <StatBox label="In Progress" value={stats.inProgress} color="text-yellow-600" />
                            <StatBox label="Overdue" value={stats.overdue} color="text-red-600" />
                        </div>
                    </CardContent>
                </Card>

                <Card className="rounded-[2.5rem] border-dashed border-2 p-8 flex flex-col justify-center gap-4 text-center group hover:bg-muted/10 transition-all">
                    <div className="h-16 w-16 bg-green-500/10 rounded-full flex items-center justify-center text-green-600 mx-auto shadow-inner group-hover:scale-110 transition-transform">
                        <CheckCircle2 className="h-8 w-8" />
                    </div>
                    <div>
                        <h4 className="text-2xl font-black italic uppercase tracking-tighter">{stats.approved} Approved</h4>
                        <p className="text-xs text-muted-foreground font-bold uppercase tracking-widest mt-1">Successfully Fulfilled</p>
                    </div>
                    <Button variant="outline" className="rounded-full mt-2 font-bold h-10 border-primary/20 text-primary" asChild><Link href="/lifestyle/scheduler">Manage Timeline</Link></Button>
                </Card>
            </div>

            <div className="space-y-6">
                <div className="flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
                    <div className="relative flex-1">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input placeholder="Search plans..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} className="pl-11 h-12 rounded-full border-none bg-muted/40 shadow-inner" />
                    </div>
                    <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0 scrollbar-hide">
                        {['all', 'in-progress', 'completed', 'overdue', 'approved'].map(f => (
                            <Button 
                                key={f} 
                                variant={statusFilter === f ? 'default' : 'outline'} 
                                size="sm" 
                                onClick={() => handleFilterChange(f)} 
                                disabled={isPending}
                                className={cn(
                                    "rounded-full capitalize h-10 px-6 font-bold whitespace-nowrap border-primary/10 transition-all",
                                    statusFilter === f && "shadow-lg shadow-primary/20"
                                )}
                            >
                                {f.replace('-', ' ')}
                            </Button>
                        ))}
                    </div>
                </div>

                {isLoading && plans?.length === 0 ? (
                    <SkeletonLoader count={3} variant="card" />
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredPlans.map(plan => (
                            <PlanCard key={plan.id} plan={plan} />
                        ))}
                        {filteredPlans.length === 0 && !isLoading && (
                            <div className="col-span-full py-32 text-center bg-muted/10 rounded-[3rem] border-2 border-dashed">
                                <LayoutList className="h-12 w-12 mx-auto opacity-10 mb-4" />
                                <p className="text-sm font-bold uppercase tracking-widest opacity-30 italic">No plans match your current filter coordinate.</p>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}

function StatBox({ label, value, color }: any) {
    return (
        <div className="p-4 rounded-2xl bg-background/50 border shadow-sm hover:shadow-md transition-shadow">
            <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest mb-1">{label}</p>
            <p className={cn("text-3xl font-black italic tracking-tighter", color)}>{value}</p>
        </div>
    )
}

function PlanCard({ plan }: { plan: Plan }) {
    const daysLeft = differenceInDays(plan.deadline.toDate(), new Date());
    const isOverdue = daysLeft < 0 && plan.status !== 'completed';
    
    return (
        <Link href={`/lifestyle/plans/${plan.id}`}>
            <Card className={cn(
                "h-full rounded-[2.5rem] border-2 transition-all hover:shadow-2xl hover:-translate-y-1 group relative overflow-hidden bg-card",
                plan.status === 'completed' ? "border-green-500/20 bg-green-50/5" : "border-muted/30"
            )}>
                <div className={cn("h-2 w-full", plan.priority === 'high' ? 'bg-red-500' : plan.priority === 'medium' ? 'bg-yellow-500' : 'bg-blue-500')} />
                
                <CardHeader className="p-8 pb-4">
                    <div className="flex justify-between items-start mb-2">
                        <Badge variant="outline" className="rounded-full px-3 text-[9px] font-black uppercase tracking-tighter">
                            {plan.strategies?.length || 0} Subdivisions
                        </Badge>
                        <StatusBadge status={plan.status} overdue={isOverdue} approval={plan.approvalStatus} />
                    </div>
                    <CardTitle className="text-2xl font-black italic uppercase tracking-tighter leading-none line-clamp-1 group-hover:text-primary transition-colors">
                        {plan.title}
                    </CardTitle>
                </CardHeader>
                <CardContent className="px-8 pb-8 space-y-6">
                    <div className="flex items-center justify-between text-xs font-bold text-muted-foreground uppercase tracking-widest">
                        <div className="flex items-center gap-1.5">
                            <Calendar className="h-3 w-3" /> {format(plan.deadline.toDate(), 'MMM dd')}
                        </div>
                        <div className={cn("flex items-center gap-1.5 font-black", isOverdue ? "text-red-500" : "text-primary")}>
                            <Clock className="h-3 w-3" /> {isOverdue ? 'Overdue' : `${daysLeft}d left`}
                        </div>
                    </div>

                    <div className="pt-4 border-t border-dashed flex items-center justify-between">
                         <div className="flex flex-col">
                            <span className="text-[10px] font-black uppercase opacity-40">Audit Logic</span>
                            <span className={cn(
                                "text-[10px] font-black uppercase italic tracking-tighter",
                                plan.approvalStatus === 'approved' ? "text-green-600" : 
                                plan.approvalStatus === 'disapproved' ? "text-red-600" : "text-amber-600"
                            )}>
                                {plan.approvalStatus === 'approved' ? '✓ Validated' : plan.approvalStatus === 'disapproved' ? '✗ Revision Required' : '⏳ Pending Audit'}
                            </span>
                         </div>
                         <div className="h-8 w-8 rounded-full bg-primary/5 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                            <ChevronRight className="h-4 w-4" />
                         </div>
                    </div>
                </CardContent>
            </Card>
        </Link>
    )
}

function StatusBadge({ status, overdue, approval }: any) {
    if (approval === 'approved') return <Badge className="bg-green-600 text-white rounded-full">✓ Approved</Badge>;
    if (approval === 'disapproved') return <Badge className="bg-red-600 text-white rounded-full">✗ Disapproved</Badge>;
    if (overdue) return <Badge variant="destructive" className="rounded-full animate-pulse">OVERDUE</Badge>;
    if (status === 'completed') return <Badge className="bg-green-500 text-white rounded-full">Completed</Badge>;
    return <Badge className="bg-yellow-500 text-white rounded-full">In Progress</Badge>;
}

function User({ className }: { className?: string }) {
    return <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
}