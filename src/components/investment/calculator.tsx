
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
    Zap
} from 'lucide-react';
import { calculateNPV, calculateIRR, calculatePI, calculatePaybackPeriod, getManualSuggestion } from '@/lib/investment-logic';
import { cn } from '@/lib/utils';
import { useFirebase, addDocumentNonBlocking } from '@/firebase';
import { collection, serverTimestamp } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';

export function InvestmentCalculator({ onSaved }: { onSaved: () => void }) {
    const { user, firestore } = useFirebase();
    const { toast } = useToast();

    const [title, setTitle] = useState('');
    const [initialInvestment, setInitialInvestment] = useState('');
    const [discountRate, setDiscountRate] = useState('10');
    const [years, setYears] = useState('5');
    const [cashFlows, setCashFlows] = useState<string[]>(['0', '0', '0', '0', '0']);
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
            decision: npv > 0 ? 'Accept' : 'Reject'
        });
    };

    const handleSave = async () => {
        if (!user || !results || !title.trim()) return;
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
        <div className="grid lg:grid-cols-5 gap-8">
            <div className="lg:col-span-3 space-y-6">
                <Card className="rounded-[2.5rem] border-none shadow-2xl bg-card overflow-hidden">
                    <CardHeader className="bg-primary/5 p-8 border-b">
                        <CardTitle className="text-2xl font-black italic uppercase tracking-tighter flex items-center gap-3">
                            <Calculator className="h-6 w-6 text-primary" />
                            Variables
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="p-8 space-y-6">
                        <div className="space-y-2">
                            <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Appraisal Title</Label>
                            <Input value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Arusha Retail Branch Expansion" className="h-12 rounded-xl" />
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                            <div className="space-y-2">
                                <Label className="text-[10px] font-black uppercase opacity-60">Initial Capital</Label>
                                <Input type="number" value={initialInvestment} onChange={e => setInitialInvestment(e.target.value)} placeholder="0.00" className="h-11 rounded-xl" />
                            </div>
                            <div className="space-y-2">
                                <Label className="text-[10px] font-black uppercase opacity-60">Discount Rate (%)</Label>
                                <Input type="number" value={discountRate} onChange={e => setDiscountRate(e.target.value)} className="h-11 rounded-xl" />
                            </div>
                            <div className="space-y-2">
                                <Label className="text-[10px] font-black uppercase opacity-60">Years</Label>
                                <Input type="number" value={years} onChange={e => setYears(e.target.value)} className="h-11 rounded-xl" />
                            </div>
                        </div>

                        <div className="pt-4 border-t border-dashed">
                             <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1 mb-4 block">Projected Annual Inflow</Label>
                             <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                                {cashFlows.map((flow, i) => (
                                    <div key={i} className="space-y-1">
                                        <p className="text-[8px] font-black uppercase opacity-40 ml-1">Year {i+1}</p>
                                        <Input 
                                            type="number" 
                                            value={flow} 
                                            onChange={e => {
                                                const next = [...cashFlows];
                                                next[i] = e.target.value;
                                                setCashFlows(next);
                                            }}
                                            className="h-10 rounded-lg text-xs"
                                        />
                                    </div>
                                ))}
                             </div>
                        </div>
                        <Button className="w-full h-14 rounded-2xl text-lg font-black uppercase italic tracking-widest shadow-xl" onClick={runCalculation}>
                            Run Appraisal Engine
                        </Button>
                    </CardContent>
                </Card>
            </div>

            <div className="lg:col-span-2 space-y-6">
                {results ? (
                    <div className="space-y-6 animate-in zoom-in-95 duration-500">
                        <Card className="rounded-[2.5rem] border-none shadow-2xl bg-indigo-950 text-white overflow-hidden p-8 text-center space-y-6">
                            <div className={cn(
                                "h-16 w-16 rounded-2xl flex items-center justify-center mx-auto mb-2",
                                results.decision === 'Accept' ? "bg-green-500 shadow-[0_0_20px_rgba(34,197,94,0.4)]" : "bg-red-500"
                            )}>
                                {results.decision === 'Accept' ? <CheckCircle2 className="h-8 w-8" /> : <XCircle className="h-8 w-8" />}
                            </div>
                            <div>
                                <h4 className="text-3xl font-black italic uppercase tracking-tighter">{results.decision} PROJECT</h4>
                                <p className="text-[10px] font-bold uppercase tracking-widest opacity-40">Strategic Recommendation</p>
                            </div>
                            
                            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/10">
                                <div className="space-y-1">
                                    <p className="text-[8px] font-black uppercase opacity-40">NPV Result</p>
                                    <p className={cn("text-xl font-black tracking-tighter italic", results.npv > 0 ? "text-green-400" : "text-red-400")}>
                                        {results.npv.toLocaleString()}
                                    </p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-[8px] font-black uppercase opacity-40">IRR %</p>
                                    <p className="text-xl font-black tracking-tighter italic text-blue-400">{results.irr.toFixed(2)}%</p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-[8px] font-black uppercase opacity-40">Efficiency (PI)</p>
                                    <p className="text-xl font-black tracking-tighter italic text-purple-400">{results.pi.toFixed(2)}</p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-[8px] font-black uppercase opacity-40">Payback Yrs</p>
                                    <p className="text-xl font-black tracking-tighter italic text-amber-400">{results.payback.toFixed(1)}</p>
                                </div>
                            </div>

                            <Button className="w-full h-12 rounded-xl bg-white text-indigo-950 font-black uppercase italic tracking-widest gap-2" onClick={handleSave}>
                                <Save className="h-4 w-4" /> Archive Appraisal
                            </Button>
                        </Card>

                        <Card className="rounded-[2.5rem] p-6 bg-primary/5 border-primary/20 border-2 border-dashed flex items-start gap-4">
                            <Zap className="h-6 w-6 text-primary shrink-0 mt-0.5" />
                            <div className="space-y-1">
                                <p className="text-[10px] font-black uppercase text-primary">Automated Interpretation</p>
                                <p className="text-xs font-bold italic leading-relaxed">"{getManualSuggestion(results)}"</p>
                            </div>
                        </Card>
                    </div>
                ) : (
                    <Card className="rounded-[2.5rem] h-full min-h-[400px] border-none shadow-xl bg-muted/20 flex flex-col items-center justify-center p-12 text-center space-y-4">
                        <Calculator className="h-16 w-16 opacity-10" />
                        <h3 className="text-xl font-black italic uppercase tracking-tighter opacity-30">Awaiting Variables</h3>
                        <p className="text-xs font-bold text-muted-foreground uppercase opacity-40">Define your investment coordinates to see the strategic analysis.</p>
                    </Card>
                )}
            </div>
        </div>
    );
}
