'use client';

import React, { useState, useMemo, useRef } from 'react';
import { m, AnimatePresence, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { Button } from '@/components/ui/button';
import { 
    Calculator, Save, Zap, Info, ArrowUpRight, 
    CheckCircle2, XCircle, Loader2, Sparkles, 
    Bot, TrendingUp, TrendingDown 
} from 'lucide-react';
import { 
    BarChart, Bar, XAxis, YAxis, CartesianGrid, 
    Tooltip as ChartTooltip, ResponsiveContainer, Cell 
} from 'recharts';
import { calculateNPV, calculateIRR, calculatePI, calculatePaybackPeriod, getManualSuggestions } from '@/lib/investment-logic';
import { useFirebase, addDocumentNonBlocking } from '@/firebase';
import { collection, serverTimestamp } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { audioManager } from '@/lib/audio-manager';
import { cn } from '@/lib/utils';

const PRESETS = [
    { label: "🏠 Commercial Build", inv: 50000000, rate: 12, cash: [8000000, 12000000, 15000000, 18000000, 25000000] },
    { label: "🚀 Tech Venture", inv: 15000000, rate: 15, cash: [2000000, 5000000, 12000000, 25000000, 45000000] },
    { label: "☕ Retail Shop", inv: 5000000, rate: 10, cash: [1500000, 2000000, 2500000, 3000000, 3500000] }
];

export function InvestmentCalculator({ onSaved }: { onSaved: () => void }) {
    const { user, firestore } = useFirebase() || {};
    const { toast } = useToast();

    const [title, setTitle] = useState('');
    const [initialInvestment, setInitialInvestment] = useState(1000000);
    const [discountRate, setDiscountRate] = useState(10);
    const [cashFlows, setCashFlows] = useState<number[]>([250000, 300000, 350000, 400000, 450000]);
    const [isSaving, setIsSaving] = useState(false);

    const x = useMotionValue(0);
    const y = useMotionValue(0);
    const mouseXSpring = useSpring(x);
    const mouseYSpring = useSpring(y);
    const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ["10deg", "-10deg"]);
    const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ["-10deg", "10deg"]);

    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const width = rect.width;
        const height = rect.height;
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;
        x.set(mouseX / width - 0.5);
        y.set(mouseY / height - 0.5);
    };

    const results = useMemo(() => {
        const flows = cashFlows.map((amount, i) => ({ year: i + 1, amount }));
        const npv = calculateNPV(initialInvestment, discountRate, flows);
        const irr = calculateIRR(initialInvestment, flows);
        const pi = calculatePI(initialInvestment, discountRate, flows);
        const payback = calculatePaybackPeriod(initialInvestment, flows);

        return {
            npv, irr, pi, payback,
            decision: npv > 0 ? 'Accept' : 'Reject',
            interpretations: getManualSuggestions({ npv, irr, pi, payback }, discountRate)
        };
    }, [initialInvestment, discountRate, cashFlows]);

    const chartData = useMemo(() => cashFlows.map((amount, i) => ({
        year: `Year ${i + 1}`,
        amount,
        pv: amount / Math.pow(1 + discountRate / 100, i + 1)
    })), [cashFlows, discountRate]);

    const applyPreset = (p: typeof PRESETS[0]) => {
        audioManager.vibrate(50);
        setInitialInvestment(p.inv);
        setDiscountRate(p.rate);
        setCashFlows(p.cash);
        toast({ title: "Template Applied 📝" });
    };

    const handleSave = async () => {
        if (!user || !results || !title.trim() || !firestore) {
            toast({ variant: 'destructive', title: "Archive Error", description: "Title required." });
            return;
        }
        setIsSaving(true);
        audioManager.vibrate(30);
        try {
            await addDocumentNonBlocking(collection(firestore, 'users', user.uid, 'lifestyle', 'investments'), {
                title,
                initialInvestment,
                discountRate,
                results,
                createdAt: serverTimestamp()
            });
            toast({ title: "Appraisal Archived ✨" });
            onSaved();
        } catch (e) { toast({ variant: 'destructive', title: "Sync Failed" }); }
        finally { setIsSaving(false); }
    };

    return (
        <div className="grid lg:grid-cols-5 gap-10">
            <div className="lg:col-span-3 space-y-8">
                <div className="flex flex-wrap gap-2 px-2">
                    {PRESETS.map((p, i) => (
                        <Button key={i} variant="outline" size="sm" onClick={() => applyPreset(p)} className="rounded-full h-10 px-6 font-black uppercase text-[10px] tracking-tighter border-primary/20 hover:bg-primary hover:text-white transition-all">
                            {p.label}
                        </Button>
                    ))}
                </div>

                <Card className="rounded-[3rem] border-none shadow-2xl bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl border border-emerald-500/10 overflow-hidden">
                    <CardHeader className="bg-primary/5 p-8 border-b border-dashed">
                        <CardTitle className="text-3xl font-black italic uppercase tracking-tighter flex items-center gap-3">
                            <Calculator className="h-8 w-8 text-primary" />
                            Studio Appraiser
                        </CardTitle>
                    </CardHeader>
                    
                    <CardContent className="p-8 space-y-10">
                        <div className="space-y-4">
                            <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-primary ml-1 flex items-center gap-2">
                                <Zap className="h-3 w-3" /> Objective Coordinates
                            </Label>
                            <input 
                                value={title} 
                                onChange={e => setTitle(e.target.value)} 
                                placeholder="Establish Appraisal Title..." 
                                className="w-full h-16 bg-muted/30 border-none rounded-[1.5rem] px-8 text-2xl font-black italic tracking-tighter outline-none focus:ring-2 focus:ring-primary/20 transition-all placeholder:opacity-20"
                            />
                        </div>

                        <div className="grid sm:grid-cols-2 gap-10">
                            <div className="space-y-6">
                                <div className="flex justify-between items-end px-1">
                                    <Label className="text-[10px] font-black uppercase opacity-60">🌱 Seed Outlay</Label>
                                    <span className="text-xl font-black text-primary italic">TZS {initialInvestment.toLocaleString()}</span>
                                </div>
                                <Slider value={[initialInvestment]} min={50000} max={100000000} step={50000} onValueChange={([v]) => setInitialInvestment(v)} className="py-2" />
                            </div>

                            <div className="space-y-6">
                                <div className="flex justify-between items-end px-1">
                                    <Label className="text-[10px] font-black uppercase opacity-60">⚡ Hurdle Rate</Label>
                                    <span className="text-xl font-black text-primary italic">{discountRate}%</span>
                                </div>
                                <Slider value={[discountRate]} min={1} max={50} step={1} onValueChange={([v]) => setDiscountRate(v)} className="py-2" />
                            </div>
                        </div>

                        <div className="space-y-6 pt-6 border-t border-dashed">
                            <div className="flex items-center gap-3 px-1">
                                <TrendingUp className="h-5 w-5 text-primary" />
                                <h4 className="text-xs font-black uppercase tracking-widest text-primary">Inflow Timeline Node</h4>
                            </div>
                            <div className="h-[250px] w-full">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={chartData}>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.1} />
                                        <XAxis dataKey="year" axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: 900}} />
                                        <YAxis hide />
                                        <ChartTooltip content={<CustomTooltip />} cursor={{fill: 'rgba(217, 72, 15, 0.05)'}} />
                                        <Bar dataKey="amount" radius={[12, 12, 0, 0]} animationDuration={1000}>
                                            {chartData.map((_, i) => (
                                                <Cell key={i} fill={results?.npv > 0 ? '#10b981' : '#d9480f'} fillOpacity={0.4 + (i * 0.15)} />
                                            ))}
                                        </Bar>
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                            <div className="grid grid-cols-5 gap-2">
                                {cashFlows.map((cf, i) => (
                                    <input key={i} type="number" value={cf} onChange={e => {
                                        const next = [...cashFlows];
                                        next[i] = Number(e.target.value);
                                        setCashFlows(next);
                                    }} className="h-10 rounded-xl bg-muted/40 border-none text-center text-[10px] font-black" />
                                ))}
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            <div className="lg:col-span-2 space-y-8 perspective-[1000px]">
                <AnimatePresence mode="wait">
                    {results && (
                        <m.div 
                            initial={{ opacity: 0, scale: 0.9, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            onMouseMove={handleMouseMove}
                            style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
                            className={cn(
                                "rounded-[3.5rem] p-10 text-center space-y-8 shadow-2xl relative overflow-hidden transition-colors duration-700",
                                results.decision === 'Accept' 
                                    ? "bg-gradient-to-br from-emerald-500 to-teal-700 text-white" 
                                    : "bg-gradient-to-br from-orange-600 to-rose-700 text-white"
                            )}
                        >
                            <div className="absolute top-0 right-0 p-10 opacity-10 rotate-12"><Sparkles className="h-32 w-32" /></div>
                            
                            <div className="h-24 w-24 rounded-[2.2rem] bg-white/20 backdrop-blur-md flex items-center justify-center mx-auto shadow-xl">
                                {results.decision === 'Accept' ? <CheckCircle2 className="h-12 w-12" /> : <XCircle className="h-12 w-12" />}
                            </div>

                            <div className="space-y-1">
                                <h4 className="text-5xl font-black italic uppercase tracking-tighter leading-none">{results.decision} SIGNAL</h4>
                                <p className="text-[10px] font-black uppercase tracking-[0.3em] opacity-40">Strategic Audit Protocol</p>
                            </div>

                            <div className="grid grid-cols-2 gap-8 pt-8 border-t border-white/10">
                                <ResultMetric label="NPV ALPHA" val={Math.round(results.npv).toLocaleString()} />
                                <ResultMetric label="YIELD %" val={`${results.irr.toFixed(1)}%`} />
                            </div>

                            <Button className="w-full h-18 rounded-[1.8rem] bg-white text-emerald-950 font-black uppercase italic tracking-widest gap-2 shadow-2xl active:scale-95 transition-all" onClick={handleSave} disabled={isSaving}>
                                {isSaving ? <Loader2 className="animate-spin" /> : <Save className="h-5 w-5" />} ARCHIVE NODE
                            </Button>
                        </m.div>
                    )}
                </AnimatePresence>

                <Card className="rounded-[3rem] border-none shadow-xl bg-card p-8 space-y-6">
                    <div className="flex items-start gap-4">
                        <div className="h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary shrink-0 shadow-inner">
                            <Bot className="h-6 w-6" />
                        </div>
                        <div className="space-y-2">
                            <h5 className="text-[10px] font-black uppercase tracking-[0.2em] text-primary">Estel Micro-Coach</h5>
                            <p className="text-sm font-medium italic leading-relaxed text-muted-foreground">
                                {results?.decision === 'Accept' 
                                    ? `🎉 Solid pulse! Your ${results.irr.toFixed(1)}% yield outperforms the hurdle rate node.`
                                    : `💡 Strategy adjustment required. Try reducing the seed outlay to align the NPV node.`}
                            </p>
                        </div>
                    </div>
                </Card>
            </div>
        </div>
    );
}

function ResultMetric({ label, val }: any) {
    return (
        <div className="text-left">
            <p className="text-[9px] font-black uppercase opacity-40 leading-none mb-1">{label}</p>
            <p className="text-2xl font-black italic tracking-tighter">{val}</p>
        </div>
    );
}

function CustomTooltip({ active, payload }: any) {
    if (active && payload && payload.length) {
        return (
            <div className="bg-background/95 backdrop-blur-md border rounded-xl p-3 shadow-2xl">
                <p className="text-[10px] font-black uppercase text-primary mb-1">PROJECTION</p>
                <p className="text-lg font-black italic tracking-tighter">TZS {payload[0].value.toLocaleString()}</p>
            </div>
        );
    }
    return null;
}
