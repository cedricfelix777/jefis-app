'use client';

import React from 'react';
import { TranslationInterface } from '@/components/TranslationInterface';
import { 
    Languages, 
    Zap, 
    ShieldCheck, 
    Info, 
    ArrowLeft,
    Smartphone
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useRouter } from 'next/navigation';

/**
 * @fileOverview Jefis Translation Showcase.
 * Establishes a dedicated coordinate for testing the On-Device AI capabilities.
 */
export default function TranslatePage() {
    const router = useRouter();

    return (
        <div className="container max-w-4xl mx-auto py-12 px-4 pb-32 space-y-12 animate-in fade-in duration-700">
            <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                <div className="flex items-center gap-4">
                    <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full bg-muted/20">
                        <ArrowLeft className="h-5 w-5" />
                    </Button>
                    <div>
                        <h1 className="text-5xl font-black italic uppercase tracking-tighter text-primary">AI Translation</h1>
                        <p className="text-sm text-muted-foreground font-medium italic">Global Communication, On-Device Privacy.</p>
                    </div>
                </div>

                <div className="bg-primary/10 text-primary px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-2 border border-primary/20">
                    <Zap className="h-3.5 w-3.5 fill-current animate-pulse" /> Local Neural Pulse
                </div>
            </header>

            <div className="grid lg:grid-cols-5 gap-12">
                {/* Left Side: Interaction Interface */}
                <div className="lg:col-span-3">
                    <TranslationInterface />
                </div>

                {/* Right Side: Educational Nodes */}
                <div className="lg:col-span-2 space-y-8">
                    <Card className="rounded-[2.5rem] bg-indigo-950 text-white p-8 border-none shadow-2xl relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-8 opacity-10 rotate-12 transition-transform group-hover:scale-110">
                            <ShieldCheck className="h-24 w-24" />
                        </div>
                        <div className="relative z-10 space-y-6">
                            <div className="space-y-1">
                                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-300">Privacy Standard</p>
                                <h3 className="text-2xl font-black italic uppercase tracking-tighter">Zero Data Leakage</h3>
                            </div>
                            <p className="text-sm leading-relaxed font-medium italic text-indigo-100/70">
                                "Unlike traditional translators, Jefis processes your messages locally. No text is sent to our servers or third-party clouds. Your communication remains entirely within your device node."
                            </p>
                            <div className="pt-4 border-t border-white/10 flex items-center gap-2">
                                <CheckCircle2 className="h-4 w-4 text-green-400" />
                                <span className="text-[9px] font-black uppercase tracking-widest">End-to-End Local</span>
                            </div>
                        </div>
                    </Card>

                    <Card className="bg-primary/5 border-2 border-dashed border-primary/20 rounded-[2.5rem] p-8 space-y-6">
                        <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-xl bg-background flex items-center justify-center shadow-sm">
                                <Info className="h-5 w-5 text-primary" />
                            </div>
                            <span className="text-xs font-black uppercase tracking-widest text-primary">Protocol Guide</span>
                        </div>
                        <ul className="space-y-4">
                            <GuideStep num="1" text="Type your message in English." />
                            <GuideStep num="2" text="Select target language node (SW or ES)." />
                            <GuideStep num="3" text="Wait for local model sync (First time only)." />
                            <GuideStep num="4" text="Experience instant offline results." />
                        </ul>
                    </Card>

                    <div className="flex items-center justify-center gap-3 opacity-30 text-[8px] font-black uppercase tracking-[0.3em]">
                        <Smartphone className="h-4 w-4" /> Hardware Acceleration Active
                    </div>
                </div>
            </div>
        </div>
    );
}

function GuideStep({ num, text }: { num: string, text: string }) {
    return (
        <li className="flex items-start gap-3">
            <span className="h-5 w-5 rounded-full bg-primary text-white flex items-center justify-center text-[10px] font-black shrink-0">{num}</span>
            <p className="text-xs font-bold italic text-muted-foreground">{text}</p>
        </li>
    );
}
