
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
    BarChart3
} from 'lucide-react';
import { calculateNPV, calculateIRR, calculatePI, calculatePaybackPeriod, getManualSuggestions } from '@/lib/investment-logic';
import { cn } from '@/lib/utils';
import { useFirebase, addDocumentNonBlocking } from '@/firebase';
import { collection, serverTimestamp } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';

export function InvestmentCalculator({ onSaved }: { onSaved: () => void }) {
    const { user, firestore } = useFirebase();
    const { toast } = useToast();

    const [title, setTitle] = useState('');
    const [initialInvestment, setInitialInvestment] = useState('1000000');
    const [discountRate, setDiscountRate] = useState('10');
    const [years, setYears] = useState('5');
    const [cashFlows, setCashFlows] = useState<string[]>(['250000', '300000', '350000', '400000', '450000']);
    const [results, setResults] = useState<any>(null);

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
        if (isNaN(inv) || inv <= 0 || rate >= 100) {
            toast({ variant: 'destructive', title: "Validation Error", description: "Invalid investment or rate." });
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

    return (
        <div className="grid lg:grid-cols-5 gap-10">
            <div className="lg:col-span-3 space-y-8">
                <Card className="rounded-[2.5rem] border-none shadow-2xl bg-card overflow-hidden">
                    <CardHeader className="bg-primary/5 p-10 border-b">
                        <CardTitle className="text-2xl font-black italic uppercase tracking-tighter flex items-center gap-3">
                            <Calculator className="h-6 w-6 text-primary" />
                            Calculation Inputs
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="p-10 space-y-8">
                        <div className="space-y-3">
                            <div className="space-y-1">
                                <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Appraisal Title</Label>
                                <p className="text-[10px] text-muted-foreground font-medium italic px-1">Give your project a unique name. This helps you identify and compare different business visions in your archive later.</p>
                            </div>
                            <Input value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Mwanza Expansion Project" className="h-12 rounded-xl bg-muted/30 border-none shadow-inner font-bold" />
                        </div>
                        
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-6">
                            <div className="space-y-3">
                                <div className="space-y-1">
                                    <Label className="text-[10px] font-black uppercase opacity-60">Initial Capital (TZS)</Label>
                                    <p className="text-[9px] text-muted-foreground leading-tight italic px-1">Total upfront cost. Sum up equipment costs, rent deposits, licenses, and initial stock.</p>
                                </div>
                                <Input type="number" value={initialInvestment} onChange={e => setInitialInvestment(e.target.value)} className="h-12 rounded-xl bg-muted/30 border-none shadow-inner font-bold" />
                            </div>
                            <div className="space-y-3">
                                <div className="space-y-1">
                                    <Label className="text-[10px] font-black uppercase opacity-60">Hurdle Rate (%)</Label>
                                    <p className="text-[9px] text-muted-foreground leading-tight italic px-1">Minimum profit % needed. Usually matches current bank interest or your required margin.</p>
                                </div>
                                <Input type="number" value={discountRate} onChange={e => setDiscountRate(e.target.value)} className="h-12 rounded-xl bg-muted/30 border-none shadow-inner font-bold" />
                            </div>
                            <div className="space-y-3">
                                <div className="space-y-1">
                                    <Label className="text-[10px] font-black uppercase opacity-60">Horizon (Years)</Label>
                                    <p className="text-[9px] text-muted-foreground leading-tight italic px-1">Project lifespan. How many years do you plan to run this specific business vision?</p>
                                </div>
                                <Input type="number" value={years} onChange={e => setYears(e.target.value)} className="h-12 rounded-xl bg-muted/30 border-none shadow-inner font-bold" />
                            </div>
                        </div>

                        <div className="pt-6 border-t border-dashed">
                             <div className="mb-6 space-y-1">
                                <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1 block">Projected Cash Flow Timeline</Label>
                                <p className="text-[10px] text-muted-foreground font-medium italic px-1">Your expected profit per year. Calculate this by taking Projected Revenue minus Projected Expenses for each year.</p>
                             </div>
                             <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                                {cashFlows.map((flow, i) => (
                                    <div key={i} className="bg-muted/20 p-3 rounded-2xl border border-dashed space-y-2">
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
                        <Button className="w-full h-16 rounded-2xl text-xl font-black uppercase italic tracking-widest shadow-2xl shadow-primary/20 transition-all hover:scale-[1.02]" onClick={runCalculation}>
                            Run Strategic Appraisal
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
                                <p className="text-[10px] font-bold uppercase tracking-widest opacity-40 mt-2">Executive Recommendation</p>
                            </div>
                            
                            <div className="grid grid-cols-2 gap-6 pt-6 border-t border-white/10">
                                <MetricDisplay label="NPV" value={results.npv.toLocaleString()} color={results.npv > 0 ? "text-green-400" : "text-red-400"} desc="Net Present Value: Total profit created in today's currency value." />
                                <MetricDisplay label="IRR %" value={`${results.irr.toFixed(2)}%`} color="text-blue-400" desc="Internal Rate: The annual percentage profit this project returns." />
                                <MetricDisplay label="PI Ratio" value={results.pi.toFixed(2)} color="text-purple-400" desc="Profit Index: How much value is created for every shilling spent." />
                                <MetricDisplay label="Payback" value={`${results.payback.toFixed(1)}y`} color="text-amber-400" desc="Recovery Speed: Time needed to get your initial capital back." />
                            </div>

                            <Button className="w-full h-14 rounded-2xl bg-white text-indigo-950 font-black uppercase italic tracking-widest gap-2 shadow-xl" onClick={handleSave}>
                                <Save className="h-5 w-5" /> Archive Appraisal
                            </Button>
                        </Card>

                        <div className="space-y-3">
                            <h3 className="text-[10px] font-black uppercase tracking-widest opacity-40 ml-4">Strategic Interpretation</h3>
                            <div className="space-y-2">
                                {results.interpretations.map((text: string, i: number) => (
                                    <div key={i} className="bg-primary/5 p-4 rounded-2xl border-2 border-dashed border-primary/20 flex items-start gap-3 animate-in slide-in-from-right-2" style={{ animationDelay: `${i * 100}ms` }}>
                                        <Zap className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                                        <p className="text-xs font-bold italic leading-relaxed">"{text}"</p>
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
                                <p className="text-xs font-bold text-muted-foreground uppercase opacity-40 leading-relaxed">Define project capital and projected inflows to generate a high-precision strategic appraisal.</p>
                            </div>
                        </div>

                        <div className="space-y-4 pt-4 border-t border-dashed">
                             <p className="text-[10px] font-black uppercase tracking-widest opacity-30 text-center">Protocol Explanation</p>
                             <div className="grid gap-3">
                                <ExplanationSnippet 
                                    icon={<TrendingUp className="h-4 w-4 text-green-600" />} 
                                    title="NPV (Net Wealth Created)" 
                                    text="Shows if the project creates wealth. A positive number means you are winning." 
                                />
                                <ExplanationSnippet 
                                    icon={<BarChart3 className="h-4 w-4 text-blue-600" />} 
                                    title="IRR (Annual Return %)" 
                                    text="The annual profit percentage. Aim for higher than bank interest." 
                                />
                                <ExplanationSnippet 
                                    icon={<Target className="h-4 w-4 text-purple-600" />} 
                                    title="PI (Value Efficiency)" 
                                    text="Efficiency ratio. Above 1.0 means every shilling spent is working hard." 
                                />
                                <ExplanationSnippet 
                                    icon={<Clock className="h-4 w-4 text-amber-600" />} 
                                    title="Payback (Speed of Recovery)" 
                                    text="How fast you get your money back. Lower years mean lower risk." 
                                />
                             </div>
                        </div>
                    </Card>
                )}
            </div>
        </div>
    );
}

function MetricDisplay({ label, value, color, desc }: { label: string, value: string, color: string, desc: string }) {
    return (
        <div className="space-y-1">
            <p className="text-[9px] font-black uppercase opacity-40">{label}</p>
            <p className={cn("text-2xl font-black tracking-tighter italic", color)}>{value}</p>
            <p className="text-[8px] font-bold text-white/30 uppercase leading-tight mt-1">{desc}</p>
        </div>
    );
}

function ExplanationSnippet({ icon, title, text }: { icon: React.ReactNode, title: string, text: string }) {
    return (
        <div className="flex items-start gap-3 bg-background/40 p-3 rounded-2xl border border-white/5 shadow-sm">
            <div className="h-8 w-8 rounded-lg bg-muted flex items-center justify-center shrink-0">{icon}</div>
            <div>
                <p className="text-[10px] font-black uppercase italic leading-none mb-1 opacity-60">{title}</p>
                <p className="text-[9px] font-bold text-muted-foreground leading-relaxed uppercase">{text}</p>
            </div>
        </div>
    );
}
