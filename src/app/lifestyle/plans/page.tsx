
'use client';

import React, { useState, useMemo } from 'react';
import { useFirebase, useCollection, useMemoFirebase, addDocumentNonBlocking } from '@/firebase';
import { collection, query, orderBy, serverTimestamp, Timestamp } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Plus, LayoutList, Calendar, CheckCircle2, Clock, AlertCircle, Search, ArrowUpDown, PieChart as PieIcon, Loader2, Info } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { format, differenceInDays } from 'date-fns';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as ChartTooltip } from 'recharts';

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
    
    // Filters & Sorting
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [sortBy, setSortBy] = useState('newest');
    
    // New Plan Form State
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

    const chartData = [
        { name: 'Completed', value: stats.completed, color: '#10b981' },
        { name: 'In Progress', value: stats.inProgress, color: '#eab308' },
        { name: 'Overdue', value: stats.overdue, color: '#ef4444' },
    ].filter(d => d.value > 0);

    const handleAddStrategy = () => {
        setStrategies([...strategies, { name: '', description: '', timeline: '', assignedTo: 'Self' }]);
    };

    const handleCreatePlan = async () => {
        if (!user || !plansRef || !newPlan.title || !newPlan.deadline) {
            toast({ variant: 'destructive', title: "Missing Information" });
            return;
        }

        const planData = {
            ...newPlan,
            deadline: Timestamp.fromDate(new Date(newPlan.deadline)),
            status: 'in-progress',
            approvalStatus: 'pending',
            strategies: strategies.map(s => ({ ...s, id: Math.random().toString(36).substring(7), completed: false })),
            createdAt: serverTimestamp(),
            userId: user.uid
        };

        await addDocumentNonBlocking(plansRef, planData);
        toast({ title: "Plan Created! 📝", description: "Your strategic goal is now live." });
        setIsCreateOpen(false);
        setNewPlan({ title: '', description: '', deadline: '', priority: 'medium' });
        setStrategies([]);
    };

    if (isLoading) return <div className="h-screen flex items-center justify-center"><Loader2 className="animate-spin text-primary h-12 w-12" /></div>;

    return (
        <div className="container max-w-6xl mx-auto py-12 px-4 pb-32 space-y-12">
            <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                <div className="flex items-center gap-4">
                    <div className="h-14 w-14 rounded-2xl bg-primary/10 flex items-center justify-center text-primary shadow-inner">
                        <LayoutList className="h-8 w-8" />
                    </div>
                    <div>
                        <h1 className="text-4xl font-black italic uppercase tracking-tighter text-primary leading-none">Strategic Plans</h1>
                        <p className="text-sm text-muted-foreground mt-1 font-medium">Track your vision and execute strategies.</p>
                    </div>
                </div>
                <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
                    <DialogTrigger asChild>
                        <Button size="lg" className="rounded-2xl h-14 px-8 font-black uppercase italic shadow-xl bg-primary gap-2">
                            <Plus className="h-5 w-5" /> New Plan
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto rounded-[2rem]">
                        <DialogHeader>
                            <DialogTitle className="text-3xl font-black italic uppercase tracking-tighter">Draft Strategy</DialogTitle>
                        </DialogHeader>
                        <div className="py-6 space-y-8">
                            <div className="space-y-4">
                                <Label className="text-[10px] font-black uppercase tracking-widest opacity-60">Plan Details</Label>
                                <Input placeholder="Plan Title (e.g. Expand to Arusha Market)" value={newPlan.title} onChange={e => setNewPlan({...newPlan, title: e.target.value})} maxLength={100} className="h-12 rounded-xl" />
                                <Textarea placeholder="Vision description..." value={newPlan.description} onChange={e => setNewPlan({...newPlan, description: e.target.value})} maxLength={500} className="rounded-xl min-h-[100px]" />
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label>Deadline</Label>
                                        <Input type="date" value={newPlan.deadline} onChange={e => setNewPlan({...newPlan, deadline: e.target.value})} className="h-12 rounded-xl" />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Priority</Label>
                                        <Select value={newPlan.priority} onValueChange={(v: any) => setNewPlan({...newPlan, priority: v})}>
                                            <SelectTrigger className="h-12 rounded-xl"><SelectValue /></SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="low">Low</SelectItem>
                                                <SelectItem value="medium">Medium</SelectItem>
                                                <SelectItem value="high">High</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-4 pt-6 border-t">
                                <div className="flex items-center justify-between">
                                    <Label className="text-[10px] font-black uppercase tracking-widest opacity-60">Execution Strategies</Label>
                                    <Button variant="outline" size="sm" className="rounded-full h-8 px-4" onClick={handleAddStrategy}><Plus className="h-3 w-3 mr-1" /> Add Phase</Button>
                                </div>
                                <div className="space-y-4">
                                    {strategies.map((s, idx) => (
                                        <div key={idx} className="bg-muted/40 p-4 rounded-2xl border space-y-3">
                                            <Input placeholder="Strategy Name (e.g. Source Suppliers)" value={s.name} onChange={e => {
                                                const next = [...strategies];
                                                next[idx].name = e.target.value;
                                                setStrategies(next);
                                            }} />
                                            <div className="grid grid-cols-2 gap-3">
                                                <Input placeholder="Timeline (e.g. Week 1)" value={s.timeline} onChange={e => {
                                                    const next = [...strategies];
                                                    next[idx].timeline = e.target.value;
                                                    setStrategies(next);
                                                }} />
                                                <Input placeholder="Assigned To" value={s.assignedTo} onChange={e => {
                                                    const next = [...strategies];
                                                    next[idx].assignedTo = e.target.value;
                                                    setStrategies(next);
                                                }} />
                                            </div>
                                        </div>
                                    ))}
                                    {strategies.length === 0 && <p className="text-center py-8 text-xs italic opacity-40">No strategies added yet.</p>}
                                </div>
                            </div>
                        </div>
                        <DialogFooter className="pt-4 border-t">
                            <Button className="w-full h-14 rounded-xl font-black uppercase italic tracking-widest shadow-lg" onClick={handleCreatePlan}>Deploy Strategy</Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </header>

            {/* Summary Dashboard */}
            <div className="grid lg:grid-cols-3 gap-8">
                <Card className="lg:col-span-2 border-none shadow-2xl bg-gradient-to-br from-primary/10 via-background to-background rounded-[2.5rem] overflow-hidden">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-xl font-black italic uppercase tracking-tighter flex items-center gap-2">
                            <PieIcon className="h-5 w-5 text-primary" /> Strategy Distribution
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="flex flex-col md:flex-row items-center justify-between gap-8 p-10">
                        <div className="h-48 w-48 shrink-0">
                            {chartData.length > 0 ? (
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie data={chartData} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                                            {chartData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                                        </Pie>
                                        <ChartTooltip />
                                    </PieChart>
                                </ResponsiveContainer>
                            ) : (
                                <div className="h-full w-full rounded-full border-8 border-muted flex items-center justify-center"><LayoutList className="opacity-10 h-12 w-12" /></div>
                            )}
                        </div>
                        <div className="flex-1 grid grid-cols-2 gap-6 w-full">
                            <StatBox label="Total Plans" value={stats.total} />
                            <StatBox label="Execution Rate" value={`${stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0}%`} color="text-green-600" />
                            <StatBox label="In Progress" value={stats.inProgress} color="text-yellow-600" />
                            <StatBox label="Overdue" value={stats.overdue} color="text-red-600" />
                        </div>
                    </CardContent>
                </Card>

                <Card className="rounded-[2.5rem] border-dashed border-2 p-8 flex flex-col justify-center gap-4 text-center">
                    <div className="h-16 w-16 bg-green-500/10 rounded-full flex items-center justify-center text-green-600 mx-auto shadow-inner">
                        <CheckCircle2 className="h-8 w-8" />
                    </div>
                    <div>
                        <h4 className="text-2xl font-black italic uppercase tracking-tighter">{stats.approved} Approved</h4>
                        <p className="text-xs text-muted-foreground font-bold uppercase tracking-widest mt-1">Successfully Fulfilled</p>
                    </div>
                    <Button variant="outline" className="rounded-full mt-2 font-bold" asChild><Link href="/lifestyle/scheduler">Manage Timeline</Link></Button>
                </Card>
            </div>

            {/* Controls & List */}
            <div className="space-y-6">
                <div className="flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
                    <div className="relative flex-1">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input placeholder="Search plans..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} className="pl-11 h-12 rounded-full border-none bg-muted/40 shadow-inner" />
                    </div>
                    <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0">
                        {['all', 'in-progress', 'completed', 'overdue', 'approved'].map(f => (
                            <Button key={f} variant={statusFilter === f ? 'default' : 'outline'} size="sm" onClick={() => setStatusFilter(f)} className="rounded-full capitalize h-10 px-6 font-bold whitespace-nowrap">
                                {f.replace('-', ' ')}
                            </Button>
                        ))}
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredPlans.map(plan => (
                        <PlanCard key={plan.id} plan={plan} />
                    ))}
                    {filteredPlans.length === 0 && (
                        <div className="col-span-full py-24 text-center space-y-6 bg-muted/20 rounded-[3rem] border-2 border-dashed">
                             <LayoutList className="h-16 w-16 text-muted-foreground mx-auto opacity-20" />
                             <div className="space-y-2">
                                <h3 className="text-xl font-black italic uppercase tracking-tighter opacity-40">No Plans Found</h3>
                                <p className="text-sm text-muted-foreground font-medium">Refine your search or create a new strategic goal.</p>
                             </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

function StatBox({ label, value, color }: any) {
    return (
        <div className="p-4 rounded-2xl bg-background/50 border shadow-sm">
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
                "h-full rounded-[2.5rem] border-2 transition-all hover:shadow-2xl hover:-translate-y-1 group relative overflow-hidden",
                plan.status === 'completed' ? "border-green-500/20 bg-green-500/5" : "border-muted/30"
            )}>
                <div className={cn("h-2 w-full", plan.priority === 'high' ? 'bg-red-500' : plan.priority === 'medium' ? 'bg-yellow-500' : 'bg-blue-500')} />
                
                <CardHeader className="p-8 pb-4">
                    <div className="flex justify-between items-start mb-2">
                        <Badge variant="outline" className="rounded-full px-3 text-[9px] font-black uppercase tracking-tighter">
                            {plan.strategies?.length || 0} Phases
                        </Badge>
                        <StatusBadge status={plan.status} overdue={isOverdue} approval={plan.approvalStatus} />
                    </div>
                    <CardTitle className="text-2xl font-black italic uppercase tracking-tighter leading-tight group-hover:text-primary transition-colors">
                        {plan.title}
                    </CardTitle>
                </CardHeader>
                <CardContent className="px-8 pb-8 space-y-6">
                    <div className="flex items-center justify-between text-xs font-bold text-muted-foreground uppercase tracking-widest">
                        <div className="flex items-center gap-1.5">
                            <Calendar className="h-3 w-3" /> {format(plan.deadline.toDate(), 'MMM dd, yyyy')}
                        </div>
                        <div className={cn("flex items-center gap-1.5 font-black", isOverdue ? "text-red-500" : "text-primary")}>
                            <Clock className="h-3 w-3" /> {isOverdue ? 'Overdue' : `${daysLeft} Days Left`}
                        </div>
                    </div>

                    <div className="pt-4 border-t border-dashed flex items-center justify-between">
                         <div className="flex flex-col">
                            <span className="text-[10px] font-black uppercase opacity-40">Approval</span>
                            <span className={cn(
                                "text-[10px] font-black uppercase italic tracking-tighter",
                                plan.approvalStatus === 'approved' ? "text-green-600" : 
                                plan.approvalStatus === 'disapproved' ? "text-red-600" : "text-amber-600"
                            )}>
                                {plan.approvalStatus === 'approved' ? '✓ Validated' : plan.approvalStatus === 'disapproved' ? '✗ Revision Required' : '⏳ Pending'}
                            </span>
                         </div>
                         <Button variant="ghost" size="icon" className="rounded-full bg-primary/5 text-primary opacity-0 group-hover:opacity-100 transition-opacity"><CheckCircle2 className="h-4 w-4" /></Button>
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
