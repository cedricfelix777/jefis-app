'use client';

import React, { useState, useEffect } from 'react';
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
 * Enhanced with deterministic guidance on input sequence and projection logic.
 */
export function InvestmentCalculator({ onSaved }: { onSaved: () => void }) {
    const { user, firestore } = useFirebase();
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

    const runCalculation = () => {
        const inv = parseFloat(initialInvestment);
        const rate = parseFloat(discountRate);
        if (isNaN(inv) || inv <= 0) {
            toast({ variant: 'destructive', title: "Validation Error", description: "Invalid investment amount." });
            return;
        }

        const flows = cashFlows.map((val, i) => ({ year: i + 1, amount: parseFloat(val) || 0 }));
        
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
    };

    const handleSave = async () => {
        if (!user || !results || !title.trim()) {
            toast({ variant: 'destructive', title: "Archive Failed", description: "Please enter a title for this appraisal." });
            return;
        }
        const flows = cashFlows.map((val, i) => ({ year: i + 1, amount: parseFloat(val) || 0 }));
        
        try {
            await addDocumentNonBlocking(collection(firestore!, 'users', user.uid, 'lifestyle', 'investments'), {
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
        toast({ title: "Flat Flow Applied", description: `All years set to TZS ${parseInt(val).toLocaleString()}` });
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
        toast({ title: "Growth Sequence Applied", description: `Inflows compounded by ${projGrowth}% annually.` });
    };

    const metricGuides = {
        npv: {
            title: "Net Present Value",
            desc: "The gold standard of investment appraisal. It tells you exactly how much wealth (in today's shillings) the project will add to your business.",
            rule: "If NPV is Positive (+), the project increases your wealth."
        },
        irr: {
            title: "Internal Rate of Return",
            desc: "The expected annual growth rate of your investment. It essentially finds the 'interest rate' your business project earns.",
            rule: "Compare IRR to your bank loan rate or Hurdle Rate. Higher is better."
        },
        pi: {
            title: "Profitability Index",
            desc: "Efficiency ratio. It measures the relationship between the cost of the project and the expected benefits.",
            rule: "A PI greater than 1.0 indicates that the project is profitable."
        },
        payback: {
            title: "Payback Period",
            desc: "Measures time risk. It calculates how many years it takes for the business inflows to cover the initial start-up costs.",
            rule: "Focus on projects with a payback period shorter than your target timeline."
        }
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
                        {/* Workflow Protocol Guide */}
                        <div className="bg-indigo-950 text-white p-6 rounded-[2rem] border-none shadow-xl space-y-4">
                            <div className="flex items-center gap-3">
                                <ListChecks className="h-5 w-5 text-primary" />
                                <h4 className="text-sm font-black uppercase tracking-widest italic">Workflow Protocol</h4>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <StepTip num="1" text="Define your goal title & Initial Capital." />
                                <StepTip num="2" text="Set Hurdle Rate (e.g. 10% target)." />
                                <StepTip num="3" text="Apply a Quick Projection below." />
                                <StepTip num="4" text="Execute calculation for results." />
                            </div>
                        </div>

                        <div className="bg-primary/5 p-6 rounded-[2rem] border border-dashed border-primary/20 space-y-2 animate-in fade-in slide-in-from-left-2">
                            <div className="flex items-center gap-2">
                                <Info className="h-4 w-4 text-primary" />
                                <h4 className="font-black italic uppercase tracking-widest text-sm text-primary">{metricGuides[activeMetric].title} Protocol</h4>
                            </div>
                            <p className="text-xs text-muted-foreground leading-relaxed font-medium italic">"{metricGuides[activeMetric].desc}"</p>
                            <p className="text-[10px] font-black uppercase text-primary/60 tracking-widest">{metricGuides[activeMetric].rule}</p>
                        </div>

                        <div className="space-y-3">
                            <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Appraisal Objective (Start Here)</Label>
                            <Input value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. New Outlet Feasibility" className="h-12 rounded-xl bg-muted/30 border-none shadow-inner font-bold" />
                        </div>
                        
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                            <div className="space-y-3">
                                <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Initial Capital (TZS)</Label>
                                <Input type="number" value={initialInvestment} onChange={e => setInitialInvestment(e.target.value)} className="h-14 rounded-2xl bg-muted/30 border-none shadow-inner font-black text-xl text-primary" />
                                <p className="text-[9px] text-muted-foreground px-1 italic">Total start-up costs (Equipments, Rent, Stock).</p>
                            </div>

                            {(activeMetric === 'npv' || activeMetric === 'pi') && (
                                <div className="space-y-3 animate-in zoom-in-95">
                                    <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Hurdle Rate (%)</Label>
                                    <Input type="number" value={discountRate} onChange={e => setDiscountRate(e.target.value)} className="h-14 rounded-2xl bg-muted/30 border-none shadow-inner font-black text-xl" />
                                    <p className="text-[9px] text-muted-foreground px-1 italic">Minimum required growth or bank interest.</p>
                                </div>
                            )}

                            <div className="space-y-3">
                                <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Strategy Horizon (Years)</Label>
                                <Input type="number" value={years} onChange={e => setYears(e.target.value)} className="h-14 rounded-2xl bg-muted/30 border-none shadow-inner font-black text-xl" />
                                <p className="text-[9px] text-muted-foreground px-1 italic">Total project lifespan for this appraisal.</p>
                            </div>
                        </div>

                        {/* Projection Formulas UI */}
                        <div className="space-y-6 pt-6 border-t border-dashed">
                             <div className="flex items-center justify-between px-1">
                                <div className="space-y-1">
                                    <h3 className="text-sm font-black uppercase tracking-widest text-primary flex items-center gap-2">
                                        <Sparkles className="h-4 w-4" /> Quick Projections
                                    </h3>
                                    <p className="text-[9px] text-muted-foreground font-medium italic">Auto-generate timeline using deterministic logic.</p>
                                </div>
                             </div>

                             <div className="bg-muted/20 p-6 rounded-[2.5rem] border-2 border-dashed border-primary/10 grid sm:grid-cols-2 gap-8">
                                <div className="space-y-4">
                                    <div className="space-y-2">
                                        <Label className="text-[10px] font-black uppercase opacity-60">Base Yearly Profit</Label>
                                        <Input type="number" value={projBase} onChange={e => setProjBase(e.target.value)} className="h-10 rounded-xl" />
                                    </div>
                                    <div className="space-y-3">
                                        <Button variant="outline" className="w-full h-11 rounded-xl font-bold gap-2 text-xs" onClick={applyFlatFlow}>
                                            Apply Flat Rate
                                        </Button>
                                        <p className="text-[8px] font-bold text-muted-foreground uppercase text-center px-4 leading-tight italic">
                                            "Choose for steady income like rentals or fixed services."
                                        </p>
                                    </div>
                                </div>
                                <div className="space-y-4">
                                    <div className="space-y-2">
                                        <Label className="text-[10px] font-black uppercase opacity-60">Annual Growth (%)</Label>
                                        <Input type="number" value={projGrowth} onChange={e => setProjGrowth(e.target.value)} className="h-10 rounded-xl" />
                                    </div>
                                    <div className="space-y-3">
                                        <Button variant="default" className="w-full h-11 rounded-xl font-black uppercase italic tracking-tighter gap-2 text-xs shadow-lg" onClick={applyGrowthFlow}>
                                            <ArrowUpRight className="h-4 w-4" /> Growth Sequence
                                        </Button>
                                        <p className="text-[8px] font-bold text-muted-foreground uppercase text-center px-4 leading-tight italic">
                                            "Choose for scaling ventures with compounding market share."
                                        </p>
                                    </div>
                                </div>
                             </div>
                        </div>

                        <div className="pt-6 border-t border-dashed">
                             <div className="mb-6">
                                <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Inflow Timeline (Manual Edit)</Label>
                                <p className="text-[9px] text-muted-foreground font-medium italic mt-1">Expected profit (Revenue minus Expenses) per year.</p>
                             </div>
                             <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                                {cashFlows.map((flow, i) => (
                                    <div key={i} className="bg-muted/20 p-3 rounded-2xl border border-dashed space-y-2 transition-all hover:bg-muted/30">
                                        <p className="text-[9px] font-black uppercase opacity-40 ml-1">Year {i+1}</p>
                                        <Input 
                                            type="number" 
                                            value={flow} 
                                            onChange={e => {
                                                const next = [...cashFlows];
                                                next[i] = e.target.value;
                                                setCashFlows(next);
                                            }}
                                            className="h-10 rounded-xl bg-background border-none shadow-sm text-sm font-bold"
                                        />
                                    </div>
                                ))}
                             </div>
                        </div>
                        <Button className="w-full h-16 rounded-2xl text-xl font-black uppercase italic tracking-widest shadow-xl shadow-primary/20 transition-all hover:scale-[1.02]" onClick={runCalculation}>
                            Calculate {activeMetric.toUpperCase()} Results
                        </Button>
                    </CardContent>
                </Card>
            </div>

            <div className="lg:col-span-2 space-y-8">
                {results ? (
                    <div className="space-y-8 animate-in zoom-in-95 duration-500">
                        <Card className="rounded-[3rem] border-none shadow-2xl bg-indigo-950 text-white overflow-hidden p-10 text-center space-y-8">
                            <div className={cn(
                                "h-20 w-20 rounded-[2rem] flex items-center justify-center mx-auto mb-2",
                                results.decision === 'Accept' ? "bg-green-500 shadow-[0_0_40px_rgba(34,197,94,0.4)]" : "bg-red-500"
                            )}>
                                {results.decision === 'Accept' ? <CheckCircle2 className="h-10 w-10" /> : <XCircle className="h-10 w-10" />}
                            </div>
                            <div>
                                <h4 className="text-4xl font-black italic uppercase tracking-tighter">{results.decision} PROJECT</h4>
                                <p className="text-[10px] font-bold uppercase tracking-widest opacity-40 mt-2">Strategic Recommendation</p>
                            </div>
                            
                            <div className="grid grid-cols-2 gap-6 pt-6 border-t border-white/10">
                                <MetricDisplay label="NPV" value={results.npv.toLocaleString()} color={results.npv > 0 ? "text-green-400" : "text-red-400"} active={activeMetric === 'npv'} />
                                <MetricDisplay label="IRR %" value={`${results.irr.toFixed(2)}%`} color="text-blue-400" active={activeMetric === 'irr'} />
                                <MetricDisplay label="PI Ratio" value={results.pi.toFixed(2)} color="text-purple-400" active={activeMetric === 'pi'} />
                                <MetricDisplay label="Payback" value={`${results.payback.toFixed(1)}y`} color="text-amber-400" active={activeMetric === 'payback'} />
                            </div>

                            <Button className="w-full h-14 rounded-2xl bg-white text-indigo-950 font-black uppercase italic tracking-widest gap-2 shadow-xl" onClick={handleSave}>
                                <Save className="h-5 w-5" /> Archive Appraisal
                            </Button>
                        </Card>

                        <div className="space-y-4">
                            <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-primary ml-4">Detailed Strategic Audit</h3>
                            <div className="space-y-3">
                                {results.interpretations.map((text: string, i: number) => (
                                    <div key={i} className="bg-primary/5 p-5 rounded-[1.8rem] border-2 border-dashed border-primary/20 flex items-start gap-4 animate-in slide-in-from-right-2 shadow-sm" style={{ animationDelay: `${i * 100}ms` }}>
                                        <div className="h-8 w-8 rounded-xl bg-white flex items-center justify-center shrink-0 shadow-sm">
                                            <Zap className="h-4 w-4 text-primary" />
                                        </div>
                                        <p className="text-sm font-black italic leading-relaxed text-foreground/90">"{text}"</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                ) : (
                    <Card className="rounded-[3rem] h-full min-h-[500px] border-none shadow-xl bg-muted/20 flex flex-col p-12 space-y-8">
                        <div className="text-center space-y-4">
                            <div className="h-24 w-24 rounded-[2.5rem] bg-muted/50 flex items-center justify-center mx-auto shadow-inner">
                                <Calculator className="h-12 w-12 opacity-10" />
                            </div>
                            <div className="space-y-2">
                                <h3 className="text-2xl font-black italic uppercase tracking-tighter opacity-30">Awaiting Variables</h3>
                                <p className="text-xs font-bold text-muted-foreground uppercase opacity-40 leading-relaxed">Select a metric and input the required financial coordinates to generate a strategic projection.</p>
                            </div>
                        </div>

                        <div className="space-y-4 pt-4 border-t border-dashed">
                             <p className="text-[10px] font-black uppercase tracking-widest opacity-30 text-center">Protocol Reference</p>
                             <div className="grid gap-3">
                                <ProtocolSnippet 
                                    label="NPV" 
                                    text="Net wealth created in today's value." 
                                />
                                <ProtocolSnippet 
                                    label="IRR" 
                                    text="The annual yield of the investment." 
                                />
                                <ProtocolSnippet 
                                    label="PI" 
                                    text="Value efficiency ratio." 
                                />
                                <ProtocolSnippet 
                                    label="Payback" 
                                    text="Time risk measure." 
                                />
                             </div>
                        </div>
                    </Card>
                )}
            </div>
        </div>
    );
}

function StepTip({ num, text }: { num: string, text: string }) {
    return (
        <div className="flex items-start gap-2.5">
            <span className="h-4 w-4 rounded bg-primary text-white flex items-center justify-center text-[9px] font-black shrink-0 mt-0.5">{num}</span>
            <p className="text-[9px] font-bold text-indigo-200 uppercase leading-tight">{text}</p>
        </div>
    );
}

function MetricDisplay({ label, value, color, active }: { label: string, value: string, color: string, active: boolean }) {
    return (
        <div className={cn("space-y-1 transition-all", active ? "scale-110" : "opacity-40")}>
            <p className="text-[9px] font-black uppercase opacity-60">{label}</p>
            <p className={cn("text-2xl font-black tracking-tighter italic", color)}>{value}</p>
        </div>
    );
}

function ProtocolSnippet({ label, text }: { label: string, text: string }) {
    return (
        <div className="flex items-center justify-between bg-background/40 p-3 rounded-2xl border border-white/5">
            <span className="text-[10px] font-black uppercase italic text-primary">{label}</span>
            <span className="text-[9px] font-bold text-muted-foreground uppercase">{text}</span>
        </div>
    );
}
