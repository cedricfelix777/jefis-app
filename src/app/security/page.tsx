"use client";

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
    ShieldCheck, 
    Lock, 
    Fingerprint, 
    Globe, 
    Key, 
    EyeOff, 
    Zap, 
    ArrowLeft,
    CheckCircle2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';

/**
 * @fileOverview Jefis Security & Encryption Education Page.
 */
export default function SecurityPage() {
    const router = useRouter();

    return (
        <div className="container max-w-4xl mx-auto py-12 px-4 pb-32 space-y-16 animate-in fade-in duration-700">
            <header className="flex items-center gap-4">
                <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full"><ArrowLeft /></Button>
                <div>
                    <h1 className="text-5xl font-black italic uppercase tracking-tighter text-primary">Trust & Security</h1>
                    <p className="text-lg text-muted-foreground font-medium italic">Your data coordinates are guarded by Estel.</p>
                </div>
            </header>

            <div className="grid md:grid-cols-2 gap-8">
                <Card className="rounded-[3rem] border-none shadow-2xl bg-slate-950 text-white overflow-hidden p-4">
                    <CardHeader className="p-8">
                        <div className="h-16 w-16 bg-white/10 rounded-2xl flex items-center justify-center mb-4">
                            <Lock className="h-8 w-8 text-primary" />
                        </div>
                        <CardTitle className="text-3xl font-black italic uppercase tracking-tighter">End-to-End Encryption</CardTitle>
                    </CardHeader>
                    <CardContent className="p-8 pt-0 text-white/70 leading-relaxed font-medium">
                        Every message, document, and private listing shared on Jefis is encrypted at rest and in transit. Your personal vision and business strategies are visible only to you and your authorized audience.
                    </CardContent>
                </Card>

                <Card className="rounded-[3rem] border-none shadow-2xl bg-primary/5 p-4 overflow-hidden">
                    <CardHeader className="p-8">
                        <div className="h-16 w-16 bg-primary/10 rounded-2xl flex items-center justify-center mb-4">
                            <ShieldCheck className="h-8 w-8 text-primary" />
                        </div>
                        <CardTitle className="text-3xl font-black italic uppercase tracking-tighter">Identity Verification</CardTitle>
                    </CardHeader>
                    <CardContent className="p-8 pt-0 text-muted-foreground leading-relaxed font-medium">
                        We use a dual-layer verification system. High-value sellers and professionals undergo administrative audit to earn the Blue Verification Badge, ensuring a safe trading floor for the community.
                    </CardContent>
                </Card>
            </div>

            <section className="space-y-8">
                <h2 className="text-xs font-black uppercase tracking-[0.4em] text-center opacity-40">Ecosystem Protection Protocols</h2>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                    <SecurityProtocol icon={<Globe />} title="Cloud Sync" desc="Real-time multi-node persistence." />
                    <SecurityProtocol icon={<Key />} title="Access Control" desc="Strict token-based session auth." />
                    <SecurityProtocol icon={<EyeOff />} title="Private Audience" desc="Zero-visibility for Vaulted content." />
                    <SecurityProtocol icon={<Zap />} title="Rate Limiting" desc="Anti-brute force infrastructure." />
                </div>
            </section>

            <Card className="rounded-[3.5rem] border-4 border-dashed border-primary/20 bg-muted/20 p-12 text-center space-y-6">
                <div className="h-20 w-20 bg-background rounded-[2rem] flex items-center justify-center mx-auto shadow-xl ring-8 ring-primary/5">
                    <ShieldCheck className="h-10 w-10 text-primary animate-pulse" />
                </div>
                <div className="space-y-2">
                    <h3 className="text-3xl font-black italic uppercase tracking-tighter">Verified Standard</h3>
                    <p className="text-muted-foreground max-w-sm mx-auto font-medium leading-relaxed">
                        The Jefis Shield is our commitment to a transparent and respectful digital lifestyle.
                    </p>
                </div>
                <div className="flex justify-center gap-2">
                    <CheckCircle2 className="h-5 w-5 text-green-500" />
                    <span className="text-[10px] font-black uppercase tracking-widest opacity-60">Protocol V1.0 Active</span>
                </div>
            </Card>
        </div>
    );
}

function SecurityProtocol({ icon, title, desc }: any) {
    return (
        <div className="flex flex-col items-center text-center space-y-3 p-6 bg-card rounded-[2rem] shadow-md border border-primary/5">
            <div className="h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary shadow-inner">{icon}</div>
            <div>
                <p className="text-sm font-black italic uppercase tracking-tighter">{title}</p>
                <p className="text-[10px] text-muted-foreground font-bold mt-1 leading-tight uppercase tracking-widest">{desc}</p>
            </div>
        </div>
    );
}
