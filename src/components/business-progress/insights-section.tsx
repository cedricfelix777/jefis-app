
'use client';

import React, { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ProgressEntry } from '@/lib/types/business-progress';
import { BarChart3, TrendingUp, TrendingDown, Clock, Target, Zap, ShieldCheck } from 'lucide-react';
import { cn } from '@/lib/utils';
import { differenceInDays, startOfDay, subDays } from 'date-fns';

export function InsightsSection({ entries }: { entries: ProgressEntry[] }) {
    const stats = useMemo(() => {
        if (!entries || entries.length === 0) return null;

        const incomeEntries = entries.filter(e => e.type === 'income');
        const expenseEntries = entries.filter(e => e.type === 'expense');

        const totalIncome = incomeEntries.reduce((s, e) => s + e.amount, 0);
        const totalExpense = expenseEntries.reduce((s, e) => s + e.amount, 0);
        
        // Find best day
        const dayMap = new Map<string, number>();
        entries.forEach(e => {
            const day = e.date;
            dayMap.set(day, (dayMap.get(day) || 0) + (e.type === 'income' ? e.amount : -e.amount));
        });
        
        let bestDay = { date: '', val: -Infinity };
        dayMap.forEach((v, d) => {
            if (v > bestDay.val) bestDay = { date: d, val: v };
        });

        // Burn Rate (Last 30 days expenses)
        const thirtyDaysAgo = subDays(new Date(), 30);
        const recentExpenses = expenseEntries.filter(e => new Date(e.date) >= thirtyDaysAgo);
        const dailyBurn = recentExpenses.reduce((s, e) => s + e.amount, 0) / 30;

        return {
            totalIncome,
            totalExpense,
            avgTransaction: (totalIncome + totalExpense) / entries.length,
            bestDay,
            dailyBurn,
            margin: totalIncome > 0 ? ((totalIncome - totalExpense) / totalIncome) * 100 : 0
        };
    }, [entries]);

    if (!stats) {
        return (
            <div className="py-40 text-center opacity-20 italic flex flex-col items-center gap-4">
                <BarChart3 className="h-16 w-16" />
                <h3 className="text-xl font-black uppercase tracking-[0.3em]">Awaiting Data Node Transmission</h3>
            </div>
        );
    }

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                <InsightCard 
                    label="Operational Margin" 
                    value={`${stats.margin.toFixed(1)}%`} 
                    icon={<Target/>} 
                    color="text-primary" 
                    desc="Profit ratio relative to total inflow."
                />
                <InsightCard 
                    label="Daily Burn Rate" 
                    value={`TZS ${Math.round(stats.dailyBurn).toLocaleString()}`} 
                    icon={<TrendingDown/>} 
                    color="text-red-500" 
                    desc="Average expenditure protocol over 30 days."
                />
                <InsightCard 
                    label="Best Operating Day" 
                    value={stats.bestDay.date} 
                    icon={<Zap/>} 
                    color="text-yellow-500" 
                    desc={`Peak node result: TZS ${stats.bestDay.val.toLocaleString()}`}
                />
            </div>

            <div className="grid lg:grid-cols-2 gap-8">
                <Card className="rounded-[3rem] border-none shadow-xl bg-slate-950 text-white p-10 space-y-8 overflow-hidden relative group">
                    <div className="absolute top-0 right-0 p-8 opacity-10 rotate-12 transition-transform group-hover:scale-110"><ShieldCheck className="h-32 w-32" /></div>
                    <div className="space-y-2 relative z-10">
                        <h4 className="text-2xl font-black italic uppercase tracking-tighter">Business Velocity</h4>
                        <p className="text-xs text-indigo-300 font-bold uppercase tracking-widest opacity-60">Deterministic Performance Audit</p>
                    </div>
                    <div className="space-y-6 relative z-10">
                        <MetricRow label="Avg. Transmission Value" value={`TZS ${Math.round(stats.avgTransaction).toLocaleString()}`} />
                        <MetricRow label="Node Count" value={entries.length.toString()} />
                        <MetricRow label="Ecosystem Standing" value={stats.margin > 20 ? 'Optimal' : 'Audit Required'} />
                    </div>
                </Card>

                <Card className="rounded-[3rem] border-dashed border-4 border-primary/20 bg-primary/5 p-10 flex flex-col justify-center text-center space-y-6">
                    <div className="h-20 w-20 bg-background rounded-[2rem] flex items-center justify-center mx-auto shadow-xl ring-8 ring-primary/5">
                        <BarChart3 className="h-10 w-10 text-primary" />
                    </div>
                    <div className="space-y-2">
                        <h4 className="text-3xl font-black italic uppercase tracking-tighter">Verified Protocol</h4>
                        <p className="text-sm text-muted-foreground font-medium leading-relaxed italic px-6">
                            "Insights are generated using fixed-parameter logic. No predictive AI is used to ensure 100% factual accuracy of your financial coordinates."
                        </p>
                    </div>
                </Card>
            </div>
        </div>
    );
}

function InsightCard({ label, value, icon, color, desc }: any) {
    return (
        <Card className="rounded-[2.5rem] border-none shadow-lg overflow-hidden group">
            <CardContent className="p-8 space-y-4">
                <div className="flex justify-between items-start">
                    <div className={cn("h-12 w-12 rounded-2xl bg-muted flex items-center justify-center transition-transform group-hover:scale-110 shadow-inner", color)}>
                        {React.cloneElement(icon, { className: "h-6 w-6" })}
                    </div>
                    <span className="text-[8px] font-black uppercase tracking-widest opacity-20">Live Sync</span>
                </div>
                <div>
                    <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest mb-1 opacity-60">{label}</p>
                    <p className={cn("text-3xl font-black italic tracking-tighter", color)}>{value}</p>
                </div>
                <p className="text-[10px] font-medium italic opacity-60 leading-relaxed">"{desc}"</p>
            </CardContent>
        </Card>
    );
}

function MetricRow({ label, value }: { label: string, value: string }) {
    return (
        <div className="flex justify-between items-center py-3 border-b border-white/5">
            <span className="text-[10px] font-black uppercase tracking-widest text-white/40">{label}</span>
            <span className="text-lg font-black italic tracking-tighter text-primary">{value}</span>
        </div>
    )
}
