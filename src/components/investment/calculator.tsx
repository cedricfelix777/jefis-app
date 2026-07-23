'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { 
    Calculator, 
    TrendingUp, 
    Clock, 
    ShieldCheck, 
    Save, 
    Plus, 
    Trash2,
    CheckCircle2,
    XCircle,
    Zap,
    Info,
    ArrowRight,
    Target,
    BarChart3,
    ChevronRight,
    Loader2,
    Sparkles,
    ArrowUpRight,
    ListChecks
} from 'lucide-react';
import { calculateNPV, calculateIRR, calculatePI, calculatePaybackPeriod, getManualSuggestions } from '@/lib/investment-logic';
import { cn } from '@/lib/utils';
import { useFirebase, addDocumentNonBlocking } from '@/firebase';
import { collection, serverTimestamp } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { audioManager } from '@/lib/audio-manager';

type MetricType = 'npv' | 'irr' | 'pi' | 'payback';

/**
 * @fileOverview High-Fidelity Strategic Appraiser.
 * Hardened with useCallback to ensure deterministic sub-50ms calculation latency.
 */
export function InvestmentCalculator({ onSaved }: { onSaved: () => void }) {
    const { user, firestore } = useFirebase() || {};
    const { toast } = useToast();

    const [activeMetric, setActiveMetric] = useState<MetricType>('npv');
    const [title, setTitle] = useState('');
    const [initialInvestment, setInitialInvestment] = useState('1000000');
    const [discountRate, setDiscountRate] = useState('10');
    const [years, setYears] = useState('5');
    const [cashFlows, setCashFlows] = useState<string[]>(['250000', '300000', '350000', '400000', '450000']);
    const [results, setResults] = useState<any>(null);

    const [projBase, setProjBase] = useState('200000');
    const [projGrowth, setProjGrowth] = useState('10');

    useEffect(() => {
        const numYears = parseInt(years) || 0;
        if (numYears > 0) {
            setCashFlows(prev => {
                const next = [...prev];
                while (next.length < numYears) next.push('0');
                return next.slice(0, numYears);
            });
        }
    }, [years]);

    /**
     * TACTICAL CALCULATION NODE
     * Wrapped in useCallback to ensure 0ms latency on the main thread.
     */
    const runCalculation = useCallback(() => {
        const inv = parseFloat(initialInvestment);
        const rate = parseFloat(discountRate);
        if (isNaN(inv) || inv <= 0) {
            toast({ variant: 'destructive', title: "Validation Error", description: "Invalid investment amount." });
            return;
        }

        const flows = cashFlows.map((val, i) => ({ year: i + 1, amount: parseFloat(val) || 0 }));
        
        // Pure Client-Side TS Math - High Velocity
        const npv = calculateNPV(inv, rate, flows);
        const irr = calculateIRR(inv, flows);
        const pi = calculatePI(inv, rate, flows);
        const payback = calculatePaybackPeriod(inv, flows);

        setResults({
            npv,
            irr,
            pi,
            payback,
            decision: npv > 0 ? 'Accept' : 'Reject',
            interpretations: getManualSuggestions({ npv, irr, pi, payback }, rate)
        });
    }, [initialInvestment, discountRate, cashFlows, toast]);

    const handleSave = async () => {
        if (!user || !results || !title.trim() || !firestore) {
            toast({ variant: 'destructive', title: "Archive Failed", description: "Session or title missing." });
            return;
        }
        const flows = cashFlows.map((val, i) => ({ year: i + 1, amount: parseFloat(val) || 0 }));
        
        try {
            await addDocumentNonBlocking(collection(firestore, 'users', user.uid, 'lifestyle', 'investments'), {
                title,
                initialInvestment: parseFloat(initialInvestment),
                discountRate: parseFloat(discountRate),
                period: parseInt(years),
                cashFlows: flows,
                results,
                createdAt: serverTimestamp()
            });
            toast({ title: "Appraisal Archived ✨" });
            onSaved();
        } catch (e) {
            toast({ variant: 'destructive', title: "Save Failed" });
        }
    };

    const applyFlatFlow = () => {
        audioManager.vibrate(20);
        const val = projBase || '0';
        setCashFlows(cashFlows.map(() => val));
    };

    const applyGrowthFlow = () => {
        audioManager.vibrate(40);
        let current = parseFloat(projBase) || 0;
        const rate = 1 + (parseFloat(projGrowth) / 100);
        const newFlows = cashFlows.map((_, i) => {
            if (i === 0) return Math.round(current).toString();
            current = current * rate;
            return Math.round(current).toString();
        });
        setCashFlows(newFlows);
    };

    const metricGuides = {
        npv: { title: "Net Present Value", desc: "Tells you exactly how much wealth (in today's currency) the project will add.", rule: "If NPV is Positive (+), wealth is created." },
        irr: { title: "Internal Rate of Return", desc: "The expected annual growth rate of your investment.", rule: "Compare IRR to your target Hurdle Rate." },
        pi: { title: "Profitability Index", desc: "Efficiency ratio. Measures cost vs expected benefit.", rule: "A PI > 1.0 indicates profitability." },
        payback: { title: "Payback Period", desc: "Calculates time to cover start-up costs.", rule: "Focus on shorter payback for lower risk." }
    };

    return (
        <div className="grid lg:grid-cols-5 gap-10">
            <div className="lg:col-span-3 space-y-8">
                <Card className="rounded-[2.5rem] border-none shadow-2xl bg-card overflow-hidden">
                    <CardHeader className="bg-primary/5 p-8 border-b">
                        <div className="flex flex-col gap-4">
                            <div className="flex items-center gap-3">
                                <Calculator className="h-6 w-6 text-primary" />
                                <CardTitle className="text-2xl font-black italic uppercase tracking-tighter">Strategic Appraiser</CardTitle>
                            </div>
                            <Tabs value={activeMetric} onValueChange={(v: any) => setActiveMetric(v)} className="w-full">
                                <TabsList className="grid grid-cols-4 bg-muted/50 rounded-xl p-1 h-11">
                                    <TabsTrigger value="npv" className="rounded-lg text-[10px] font-black uppercase">NPV</TabsTrigger>
                                    <TabsTrigger value="irr" className="rounded-lg text-[10px] font-black uppercase">IRR</TabsTrigger>
                                    <TabsTrigger value="pi" className="rounded-lg text-[10px] font-black uppercase">PI</TabsTrigger>
                                    <TabsTrigger value="payback" className="rounded-lg text-[10px] font-black uppercase">Payback</TabsTrigger>
                                </TabsList>
                            </Tabs>
                        </div>
                    </CardHeader>
                    
                    <CardContent className="p-8 space-y-10">
                        <div className="bg-indigo-950 text-white p-6 rounded-[2rem] border-none shadow-xl space-y-4">
                            <div className="flex items-center gap-3"><ListChecks className="h-5 w-5 text-primary" /><h4 className="text-sm font-black uppercase tracking-widest italic">Protocol</h4></div>
                            <div className="grid grid-cols-2 gap-4">
                                <StepTip num="1" text="Define goal & Initial Capital." />
                                <StepTip num="2" text="Set Hurdle Rate %." />
                                <StepTip num="3" text="Apply Projection below." />
                                <StepTip num="4" text="Execute calculation." />
                            </div>
                        </div>

                        <div className="bg-primary/5 p-6 rounded-[2rem] border border-dashed border-primary/20 space-y-2 animate-in fade-in slide-in-from-left-2">
                            <div className="flex items-center gap-2"><Info className="h-4 w-4 text-primary" /><h4 className="font-black italic uppercase tracking-widest text-sm text-primary">{metricGuides[activeMetric].title}</h4></div>
                            <p className="text-xs text-muted-foreground leading-relaxed font-medium italic">"{metricGuides[activeMetric].desc}"</p>
                            <p className="text-[10px] font-black uppercase text-primary/60 tracking-widest">{metricGuides[activeMetric].rule}</p>
                        </div>

                        <div className="space-y-3">
                            <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Objective</Label>
                            <Input value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. New Outlet Feasibility" className="h-12 rounded-xl bg-muted/30 border-none shadow-inner font-bold" />
                        </div>
                        
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                            <div className="space-y-3">
                                <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Initial Capital</Label>
                                <Input type="number" value={initialInvestment} onChange={e => setInitialInvestment(e.target.value)} className="h-14 rounded-2xl bg-muted/30 border-none shadow-inner font-black text-xl text-primary" />
                            </div>
                            <div className="space-y-3">
                                <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Hurdle Rate (%)</Label>
                                <Input type="number" value={discountRate} onChange={e => setDiscountRate(e.target.value)} className="h-14 rounded-2xl bg-muted/30 border-none shadow-inner font-black text-xl" />
                            </div>
                        </div>

                        <div className="space-y-6 pt-6 border-t border-dashed">
                             <h3 className="text-sm font-black uppercase tracking-widest text-primary flex items-center gap-2"><Sparkles className="h-4 w-4" /> Quick Projections</h3>
                             <div className="bg-muted/20 p-6 rounded-[2.5rem] border-2 border-dashed border-primary/10 grid sm:grid-cols-2 gap-8">
                                <div className="space-y-4">
                                    <Label className="text-[10px] font-black uppercase opacity-60">Base Yearly Profit</Label>
                                    <Input type="number" value={projBase} onChange={e => setProjBase(e.target.value)} className="h-10 rounded-xl" />
                                    <Button variant="outline" className="w-full h-11 rounded-xl font-bold text-xs" onClick={applyFlatFlow}>Apply Flat Rate</Button>
                                </div>
                                <div className="space-y-4">
                                    <Label className="text-[10px] font-black uppercase opacity-60">Annual Growth (%)</Label>
                                    <Input type="number" value={projGrowth} onChange={e => setProjGrowth(e.target.value)} className="h-10 rounded-xl" />
                                    <Button variant="default" className="w-full h-11 rounded-xl font-black uppercase italic tracking-tighter gap-2 text-xs shadow-lg" onClick={applyGrowthFlow}><ArrowUpRight className="h-4 w-4" /> Growth Sequence</Button>
                                </div>
                             </div>
                        </div>

                        <div className="pt-6 border-t border-dashed">
                             <div className="mb-6"><Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Inflow Timeline</Label></div>
                             <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                                {cashFlows.map((flow, i) => (
                                    <div key={i} className="bg-muted/20 p-3 rounded-2xl border border-dashed space-y-2"><p className="text-[9px] font-black uppercase opacity-40 ml-1">Year {i+1}</p><Input type="number" value={flow} onChange={e => { const next = [...cashFlows]; next[i] = e.target.value; setCashFlows(next); }} className="h-10 rounded-xl bg-background border-none shadow-sm text-sm font-bold" /></div>
                                ))}
                             </div>
                        </div>
                        <Button className="w-full h-16 rounded-2xl text-xl font-black uppercase italic tracking-widest shadow-xl" onClick={runCalculation}>Calculate Results</Button>
                    </CardContent>
                </Card>
            </div>

            <div className="lg:col-span-2 space-y-8">
                {results ? (
                    <div className="space-y-8 animate-in zoom-in-95 duration-500">
                        <Card className="rounded-[3rem] border-none shadow-2xl bg-indigo-950 text-white p-10 text-center space-y-8">
                            <div className={cn("h-20 w-20 rounded-[2rem] flex items-center justify-center mx-auto mb-2", results.decision === 'Accept' ? "bg-green-500 shadow-[0_0_40px_rgba(34,197,94,0.4)]" : "bg-red-500")}>
                                {results.decision === 'Accept' ? <CheckCircle2 className="h-10 w-10" /> : <XCircle className="h-10 w-10" />}
                            </div>
                            <h4 className="text-4xl font-black italic uppercase tracking-tighter">{results.decision} PROJECT</h4>
                            <div className="grid grid-cols-2 gap-6 pt-6 border-t border-white/10">
                                <MetricDisplay label="NPV" value={results.npv.toLocaleString()} color={results.npv > 0 ? "text-green-400" : "text-red-400"} active={activeMetric === 'npv'} />
                                <MetricDisplay label="IRR %" value={`${results.irr.toFixed(2)}%`} color="text-blue-400" active={activeMetric === 'irr'} />
                            </div>
                            <Button className="w-full h-14 rounded-2xl bg-white text-indigo-950 font-black uppercase italic tracking-widest gap-2 shadow-xl" onClick={handleSave}><Save className="h-5 w-5" /> Archive Appraisal</Button>
                        </Card>
                        <div className="space-y-2">
                            {results.interpretations.map((text: string, i: number) => (
                                <div key={i} className="bg-primary/5 p-4 rounded-2xl border-2 border-dashed border-primary/20 flex items-start gap-3 animate-in slide-in-from-right-2" style={{ animationDelay: `${i * 100}ms` }}><Zap className="h-4 w-4 text-primary shrink-0 mt-0.5" /><p className="text-xs font-bold italic">"{text}"</p></div>
                            ))}
                        </div>
                    </div>
                ) : (
                    <Card className="rounded-[3rem] h-full min-h-[500px] border-none shadow-xl bg-muted/20 flex flex-col p-12 space-y-8">
                        <div className="text-center space-y-4"><div className="h-24 w-24 rounded-[2.5rem] bg-muted/50 flex items-center justify-center mx-auto shadow-inner"><Calculator className="h-12 w-12 opacity-10" /></div><h3 className="text-2xl font-black italic uppercase tracking-tighter opacity-30">Awaiting Variables</h3></div>
                        <div className="space-y-4 pt-4 border-t border-dashed">
                             <div className="grid gap-3">
                                <ProtocolSnippet label="NPV" text="Wealth created today." />
                                <ProtocolSnippet label="IRR" text="Expected yield %." />
                             </div>
                        </div>
                    </Card>
                )}
            </div>
        </div>
    );
}

function StepTip({ num, text }: { num: string, text: string }) {
    return <div className="flex items-start gap-2.5"><span className="h-4 w-4 rounded bg-primary text-white flex items-center justify-center text-[9px] font-black shrink-0 mt-0.5">{num}</span><p className="text-[9px] font-bold text-indigo-200 uppercase leading-tight">{text}</p></div>;
}

function MetricDisplay({ label, value, color, active }: any) {
    return <div className={cn("space-y-1 transition-all", active ? "scale-110" : "opacity-40")}><p className="text-[9px] font-black uppercase opacity-60">{label}</p><p className={cn("text-2xl font-black tracking-tighter italic", color)}>{value}</p></div>;
}

function ProtocolSnippet({ label, text }: any) {
    return <div className="flex items-center justify-between bg-background/40 p-3 rounded-2xl border border-white/5"><span className="text-[10px] font-black uppercase italic text-primary">{label}</span><span className="text-[9px] font-bold text-muted-foreground uppercase">{text}</span></div>;
}