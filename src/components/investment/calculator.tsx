'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { 
    Calculator, 
    Save, 
    Zap,
    Info,
    ArrowUpRight,
    ListChecks,
    CheckCircle2,
    XCircle,
    Loader2
} from 'lucide-react';
import { calculateNPV, calculateIRR, calculatePI, calculatePaybackPeriod, getManualSuggestions } from '@/lib/investment-logic';
import { cn } from '@/lib/utils';
import { useFirebase, addDocumentNonBlocking } from '@/firebase';
import { collection, serverTimestamp } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { audioManager } from '@/lib/audio-manager';

type MetricType = 'npv' | 'irr' | 'pi' | 'payback';

/**
 * @fileOverview Refactored Strategic Appraiser.
 * Optimization: All math is executed 100% on the client via useMemo.
 * cost: $0 Server compute for real-time adjustments.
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
    const [isSaving, setIsSaving] = useState(false);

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
     * ZERO-COMPUTE CALCULATION ENGINE
     * Wrapping deterministic math in useMemo for instant, free UI updates.
     */
    const results = useMemo(() => {
        const inv = parseFloat(initialInvestment);
        const rate = parseFloat(discountRate);
        if (isNaN(inv) || inv <= 0) return null;

        const flows = cashFlows.map((val, i) => ({ year: i + 1, amount: parseFloat(val) || 0 }));
        
        const npv = calculateNPV(inv, rate, flows);
        const irr = calculateIRR(inv, flows);
        const pi = calculatePI(inv, rate, flows);
        const payback = calculatePaybackPeriod(inv, flows);

        return {
            npv,
            irr,
            pi,
            payback,
            decision: npv > 0 ? 'Accept' : 'Reject',
            interpretations: getManualSuggestions({ npv, irr, pi, payback }, rate)
        };
    }, [initialInvestment, discountRate, cashFlows]);

    const handleSave = async () => {
        if (!user || !results || !title.trim() || !firestore) {
            toast({ variant: 'destructive', title: "Archive Error", description: "Identity node or title missing." });
            return;
        }
        
        setIsSaving(true);
        audioManager.vibrate(30);
        
        try {
            await addDocumentNonBlocking(collection(firestore, 'users', user.uid, 'lifestyle', 'investments'), {
                title,
                initialInvestment: parseFloat(initialInvestment),
                discountRate: parseFloat(discountRate),
                period: parseInt(years),
                results,
                createdAt: serverTimestamp()
            });
            toast({ title: "Appraisal Archived ✨" });
            onSaved();
        } catch (e) {
            toast({ variant: 'destructive', title: "Sync Failed" });
        } finally {
            setIsSaving(false);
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
                                    <TabsTrigger value="payback" className="rounded-lg text-[10px] font-black uppercase">Time</TabsTrigger>
                                </TabsList>
                            </Tabs>
                        </div>
                    </CardHeader>
                    
                    <CardContent className="p-8 space-y-10">
                        <div className="space-y-3">
                            <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Plan Title</Label>
                            <Input value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Real Estate Acquisition" className="h-12 rounded-xl bg-muted/30 border-none shadow-inner font-bold" />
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

                        <div className="pt-6 border-t border-dashed">
                             <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1 block mb-4">Timeline Projections</Label>
                             <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                                {cashFlows.map((flow, i) => (
                                    <div key={i} className="bg-muted/20 p-3 rounded-2xl border border-dashed space-y-2">
                                        <p className="text-[9px] font-black uppercase opacity-40 ml-1">Year {i+1}</p>
                                        <Input type="number" value={flow} onChange={e => {
                                            const next = [...cashFlows];
                                            next[i] = e.target.value;
                                            setCashFlows(next);
                                        }} className="h-10 rounded-xl bg-background border-none shadow-sm text-sm font-bold" />
                                    </div>
                                ))}
                             </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            <div className="lg:col-span-2 space-y-8">
                {results ? (
                    <div className="space-y-8 animate-in zoom-in-95 duration-500">
                        <Card className="rounded-[3rem] border-none shadow-2xl bg-indigo-950 text-white p-10 text-center space-y-8">
                            <div className={cn("h-20 w-20 rounded-[2rem] flex items-center justify-center mx-auto mb-2", results.decision === 'Accept' ? "bg-green-500" : "bg-red-500")}>
                                {results.decision === 'Accept' ? <CheckCircle2 className="h-10 w-10" /> : <XCircle className="h-10 w-10" />}
                            </div>
                            <h4 className="text-4xl font-black italic uppercase tracking-tighter">{results.decision} PROJECT</h4>
                            
                            <div className="grid grid-cols-2 gap-6 pt-6 border-t border-white/10">
                                <MetricResult label="NPV" value={results.npv.toLocaleString()} color={results.npv > 0 ? "text-green-400" : "text-red-400"} />
                                <MetricResult label="IRR %" value={`${results.irr.toFixed(2)}%`} color="text-blue-400" />
                            </div>

                            <Button className="w-full h-14 rounded-2xl bg-white text-indigo-950 font-black uppercase italic tracking-widest gap-2 shadow-xl" onClick={handleSave} disabled={isSaving}>
                                {isSaving ? <Loader2 className="animate-spin" /> : <Save className="h-5 w-5" />} Archive Appraisal
                            </Button>
                        </Card>

                        <div className="space-y-3">
                            {results.interpretations.map((text, i) => (
                                <div key={i} className="bg-primary/5 p-4 rounded-2xl border-2 border-dashed border-primary/20 flex items-start gap-3 animate-in slide-in-from-right-2" style={{ animationDelay: `${i * 100}ms` }}>
                                    <Zap className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                                    <p className="text-xs font-bold italic">"{text}"</p>
                                </div>
                            ))}
                        </div>
                    </div>
                ) : (
                    <Card className="rounded-[3rem] h-full min-h-[500px] border-none shadow-xl bg-muted/20 flex flex-col p-12 space-y-8 text-center">
                        <div className="h-24 w-24 rounded-[2.5rem] bg-muted/50 flex items-center justify-center mx-auto shadow-inner opacity-20">
                            <Calculator className="h-12 w-12" />
                        </div>
                        <h3 className="text-2xl font-black italic uppercase tracking-tighter opacity-30">Awaiting Variables</h3>
                        <p className="text-xs font-bold text-muted-foreground uppercase opacity-40 leading-relaxed italic">"Input your capital and expected inflows to establish a strategic projection node."</p>
                    </Card>
                )}
            </div>
        </div>
    );
}

function StepTip({ num, text }: { num: string, text: string }) {
    return <div className="flex items-start gap-2.5"><span className="h-4 w-4 rounded bg-primary text-white flex items-center justify-center text-[9px] font-black shrink-0 mt-0.5">{num}</span><p className="text-[9px] font-bold text-indigo-200 uppercase leading-tight">{text}</p></div>;
}

function MetricResult({ label, value, color }: any) {
    return (
        <div className="space-y-1">
            <p className="text-[9px] font-black uppercase opacity-60">{label}</p>
            <p className={cn("text-2xl font-black tracking-tighter italic", color)}>{value}</p>
        </div>
    );
}
