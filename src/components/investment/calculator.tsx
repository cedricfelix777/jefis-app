'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { 
    Calculator, 
    ShieldCheck, 
    Save, 
    CheckCircle2,
    XCircle,
    Zap,
    Info,
    Loader2,
    Sparkles,
    ArrowUpRight,
    ListChecks,
    TrendingUp
} from 'lucide-react';
import { calculateNPV, calculateIRR, calculatePI, calculatePaybackPeriod, getManualSuggestions } from '@/lib/investment-logic';
import { cn } from '@/lib/utils';
import { useFirebase, addDocumentNonBlocking } from '@/firebase';
import { collection, serverTimestamp } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { audioManager } from '@/lib/audio-manager';

type MetricType = 'npv' | 'irr' | 'pi' | 'payback';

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
        if (!user || !results || !title.trim()) return;
        try {
            await addDocumentNonBlocking(collection(firestore!, 'users', user.uid, 'lifestyle', 'investments'), {
                title,
                results,
                createdAt: serverTimestamp()
            });
            onSaved();
        } catch (e) { toast({ variant: 'destructive', title: "Save Failed" }); }
    };

    return (
        <div className="grid lg:grid-cols-5 gap-10">
            <div className="lg:col-span-3 space-y-8">
                <Card className="rounded-[2.5rem] border-none shadow-2xl bg-card overflow-hidden">
                    <CardHeader className="bg-primary/5 p-8 border-b">
                        <CardTitle className="text-2xl font-black italic uppercase tracking-tighter flex items-center gap-3">
                            <Calculator className="h-8 w-8 text-primary" />
                            Studio Appraiser
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="p-8 space-y-10">
                        <div className="space-y-3">
                            <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Appraisal Objective</Label>
                            <Input value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. New Outlet" className="h-12 rounded-xl" />
                        </div>
                        <Button className="w-full h-16 rounded-2xl text-xl font-black uppercase italic" onClick={runCalculation}>
                            Calculate Results
                        </Button>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}

function MetricDisplay({ label, value, color, active }: any) {
    return (
        <div className={cn("space-y-1 transition-all", active ? "scale-110" : "opacity-40")}>
            <p className="text-[9px] font-black uppercase opacity-60">{label}</p>
            <p className={cn("text-2xl font-black tracking-tighter italic", color)}>{value}</p>
        </div>
    );
}
