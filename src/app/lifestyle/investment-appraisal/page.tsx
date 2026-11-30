"use client";

import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { InvestmentCalculator } from '@/components/investment/calculator';
import { InvestmentHistory } from '@/components/investment/history';
import { TrendingUp, Calculator, History, Smartphone, ShieldCheck, Zap, Info, ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Card, CardContent } from '@/components/ui/card';

/**
 * @fileOverview Investment Appraisal Hub.
 * Enhanced with high-fidelity guidance for strategic financial planning.
 */
export default function InvestmentAppraisalPage() {
    const [activeTab, setActiveTab] = useState('calculator');

    return (
        <div className="container max-w-6xl mx-auto py-12 px-4 pb-32 space-y-12 animate-in fade-in duration-500">
            <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                <div className="flex items-center gap-4">
                    <div className="h-14 w-14 rounded-2xl bg-emerald-600/10 flex items-center justify-center text-emerald-600 shadow-inner">
                        <TrendingUp className="h-8 w-8" />
                    </div>
                    <div>
                        <h1 className="text-4xl font-black italic uppercase tracking-tighter text-emerald-600 leading-none">Investment Appraisal</h1>
                        <p className="text-sm text-muted-foreground mt-1 font-medium italic">High-precision financial logic engine.</p>
                    </div>
                </div>

                <div className="bg-emerald-50 text-emerald-600 px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-2 border border-emerald-100 shadow-sm">
                    <ShieldCheck className="h-3.5 w-3.5" /> Deterministic Logic Protocol
                </div>
            </header>

            {/* Strategic Guide Overlay */}
            <Card className="bg-emerald-50 border-2 border-dashed border-emerald-200 rounded-[2rem]">
                <CardContent className="p-8 grid md:grid-cols-2 gap-8">
                    <div className="flex items-start gap-4">
                        <div className="h-12 w-12 rounded-2xl bg-white flex items-center justify-center shadow-md shrink-0">
                            <Info className="h-6 w-6 text-emerald-600" />
                        </div>
                        <div className="space-y-2">
                            <p className="text-sm font-black uppercase tracking-tighter text-emerald-700">Appraisal Protocol</p>
                            <p className="text-xs text-emerald-800/70 leading-relaxed font-medium italic">
                                Use this engine to verify if a business idea is mathematically sound. Input your starting costs and expected yearly profits to generate a strategic "Accept" or "Reject" signal. 🌿
                            </p>
                        </div>
                    </div>
                    <div className="flex items-start gap-4 border-l border-emerald-200/50 pl-0 md:pl-8">
                        <div className="h-12 w-12 rounded-2xl bg-white flex items-center justify-center shadow-md shrink-0">
                            <Zap className="h-6 w-6 text-emerald-600" />
                        </div>
                        <div className="space-y-2">
                            <p className="text-sm font-black uppercase tracking-tighter text-emerald-700">Outcome Variables</p>
                            <div className="grid grid-cols-2 gap-2">
                                <p className="text-[10px] font-bold text-emerald-800/60 uppercase">NPV: Total Wealth Created</p>
                                <p className="text-[10px] font-bold text-emerald-800/60 uppercase">IRR: Annual Percentage Yield</p>
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>

            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                <TabsList className="flex h-14 bg-muted/50 p-1 rounded-2xl border-none shadow-inner mb-10 max-w-md">
                    <TabsTrigger value="calculator" className="flex-1 rounded-xl font-black uppercase text-[10px] tracking-widest gap-2">
                        <Calculator className="h-3.5 w-3.5" /> Calculator
                    </TabsTrigger>
                    <TabsTrigger value="history" className="flex-1 rounded-xl font-black uppercase text-[10px] tracking-widest gap-2">
                        <History className="h-3.5 w-3.5" /> Archives
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="calculator" className="m-0">
                    <InvestmentCalculator onSaved={() => setActiveTab('history')} />
                </TabsContent>

                <TabsContent value="history" className="m-0">
                    <InvestmentHistory />
                </TabsContent>
            </Tabs>

            <footer className="pt-12 border-t border-dashed">
                <div className="grid md:grid-cols-3 gap-6 opacity-60 grayscale hover:grayscale-0 transition-all">
                    <ProtocolNote icon={<Zap/>} label="Real-time" text="Instant discounting of future cash flows." />
                    <ProtocolNote icon={<Smartphone/>} label="Local Sync" text="Archived locally for high-speed retrieval." />
                    <ProtocolNote icon={<ShieldCheck/>} label="Verified" text="Deterministic formulas ensure 100% precision." />
                </div>
            </footer>
        </div>
    );
}

function ProtocolNote({ icon, label, text }: any) {
    return (
        <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-lg bg-muted flex items-center justify-center text-primary">{icon}</div>
            <div>
                <p className="text-[10px] font-black uppercase tracking-widest">{label}</p>
                <p className="text-[9px] font-bold opacity-60 uppercase">{text}</p>
            </div>
        </div>
    )
}
