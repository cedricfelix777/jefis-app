
'use client';

import React from 'react';
import { 
    ShieldCheck, 
    Zap, 
    Smartphone, 
    Gamepad2, 
    ShoppingBag, 
    Video, 
    Users, 
    Wallet, 
    Calendar, 
    FileText, 
    LayoutList,
    Sparkles,
    CheckCircle2,
    ArrowRight,
    Globe,
    Briefcase,
    MessageSquare,
    Bot,
    Target,
    Activity,
    Cpu,
    Lock
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useRouter } from 'next/navigation';

/**
 * @fileOverview Definitive Ecosystem Registry for Jefis.
 * High-fidelity breakdown of all 8 core modular domains.
 */
export default function AboutPage() {
    const router = useRouter();

    return (
        <div className="container max-w-5xl mx-auto py-12 px-4 pb-32 space-y-16 animate-in fade-in duration-700">
            <header className="text-center space-y-4">
                <div className="inline-flex items-center justify-center p-3 rounded-2xl bg-primary/10 text-primary mb-2">
                    <Zap className="h-10 w-10 animate-pulse" />
                </div>
                <h1 className="text-6xl font-black italic uppercase tracking-tighter text-primary">The Jefis Standard</h1>
                <p className="text-xl text-muted-foreground max-w-2xl mx-auto font-medium italic">
                    "A high-performance Digital Lifestyle Ecosystem designed for the GLOBAL DIGITAL COMMUNITY."
                </p>
            </header>

            {/* 1. Marketplace Protocol */}
            <section className="space-y-8">
                <div className="flex items-center gap-3">
                    <ShoppingBag className="h-6 w-6 text-primary" />
                    <h2 className="text-2xl font-black italic uppercase tracking-widest">Marketplace Hub</h2>
                </div>
                <div className="grid md:grid-cols-3 gap-6">
                    <FeatureItem title="Unified Feed" desc="Strategic categorization across 16 niches including Electronics, Fashion, and Construction." />
                    <FeatureItem title="Precision Pricing" desc="Multi-currency support (TZS, USD, KES, UGX) with high-fidelity exchange normalization." />
                    <FeatureItem title="Quotation Node" desc="B2B negotiation portal for specialized services and bulk commercial procurement." />
                </div>
            </section>

            {/* 2. Social & Immersive Media */}
            <section className="space-y-8">
                <div className="flex items-center gap-3">
                    <Video className="h-6 w-6 text-primary" />
                    <h2 className="text-2xl font-black italic uppercase tracking-widest">Immersive Social</h2>
                </div>
                <div className="grid md:grid-cols-3 gap-6">
                    <FeatureItem title="Vertical Reels" desc="High-fidelity 9:16 video discovery feed with unmounting hardware recovery for mobile." />
                    <FeatureItem title="Moment Stories" desc="Ephemeral 24-hour transmission nodes for sharing community vibes and daily clips." />
                    <FeatureItem title="Topic Chatrooms" desc="72-hour community discussion nodes with role-based moderation and audience control." />
                </div>
            </section>

            {/* 3. Intelligence core */}
            <section className="space-y-8">
                <div className="flex items-center gap-3">
                    <Bot className="h-6 w-6 text-primary" />
                    <h2 className="text-2xl font-black italic uppercase tracking-widest">Estel Intelligence</h2>
                </div>
                <div className="grid md:grid-cols-3 gap-6">
                    <FeatureItem title="Conversational AI" desc="Persistent session-based reasoning for ecosystem guidance and product discovery." />
                    <FeatureItem title="Semantic Search" desc="Vector-based intent detection that automatically bridges search queries to tools." />
                    <FeatureItem title="Safety Engine" desc="Automated neural moderation of social posts, bios, and community comments." />
                </div>
            </section>

            {/* 4. Communication Node */}
            <section className="space-y-8">
                <div className="flex items-center gap-3">
                    <MessageSquare className="h-6 w-6 text-primary" />
                    <h2 className="text-2xl font-black italic uppercase tracking-widest">Communications</h2>
                </div>
                <div className="grid md:grid-cols-3 gap-6">
                    <FeatureItem title="Encrypted Messaging" desc="Direct and Group nodes with high-fidelity themes and archived media galleries." />
                    <FeatureItem title="Live Talk Rooms" desc="SFU-multiplexed audio stages for mass-concurrency community broadcasting." />
                    <FeatureItem title="WebRTC Calling" desc="P2P Video and Audio transmission with zero-latency signaling via Firestore." />
                </div>
            </section>

            {/* 5. Lifestyle Mastery */}
            <section className="space-y-8">
                <div className="flex items-center gap-3">
                    <Wallet className="h-6 w-6 text-primary" />
                    <h2 className="text-2xl font-black italic uppercase tracking-widest">Productivity Suite</h2>
                </div>
                <div className="grid md:grid-cols-3 gap-6">
                    <FeatureItem title="Budget Ledger" desc="High-precision inflow/outflow tracker with Recharts-powered strategy visualization." />
                    <FeatureItem title="Precision Scheduler" desc="Timeline management with timed alarms and bridges to notes and budgets." />
                    <FeatureItem title="Strategic Plans" desc="Vision management with tactical subdivisions, progress bars, and audit logic." />
                </div>
            </section>

            {/* 6. Gaming Arena */}
            <section className="space-y-8">
                <div className="flex items-center gap-3">
                    <Gamepad2 className="h-6 w-6 text-primary" />
                    <h2 className="text-2xl font-black italic uppercase tracking-widest">Gaming Zone</h2>
                </div>
                <div className="grid md:grid-cols-3 gap-6">
                    <FeatureItem title="Tactical Checkers" desc="Solo AI campaign or multiplayer duels with mandatory jump and King logic." />
                    <FeatureItem title="Last Card Duel" desc="Synchronous multi-seat card matching with stacked penalty and skip rules." />
                    <FeatureItem title="Circuit Connect" desc="Grid-based engineering puzzles with time-attack and global leaderboards." />
                </div>
            </section>

            {/* 7. Multimedia Studio */}
            <section className="space-y-8">
                <div className="flex items-center gap-3">
                    <Sparkles className="h-6 w-6 text-primary" />
                    <h2 className="text-2xl font-black italic uppercase tracking-widest">Creative Studio</h2>
                </div>
                <div className="grid md:grid-cols-3 gap-6">
                    <FeatureItem title="Image Editor" desc="Professional-grade Fabric.js studio with drawing, text, and emoji overlays." />
                    <FeatureItem title="Video Filters" desc="Native high-performance CSS filters (Noir, Vibrant, Warm) for vertical loops." />
                    <FeatureItem title="Optical Link" desc="GIS Spatial Node scanner for connecting physical coordinates to digital listings." />
                </div>
            </section>

            {/* 8. Technical Architecture */}
            <section className="space-y-8 bg-slate-950 text-white p-12 rounded-[3.5rem] relative overflow-hidden">
                <div className="absolute top-0 right-0 p-12 opacity-10 rotate-12"><Cpu className="h-48 w-48" /></div>
                <div className="relative z-10 space-y-8">
                    <div className="flex items-center gap-3">
                        <ShieldCheck className="h-8 w-8 text-primary" />
                        <h2 className="text-3xl font-black italic uppercase tracking-tighter">Systems Engineering</h2>
                    </div>
                    <div className="grid sm:grid-cols-2 gap-12">
                        <div className="space-y-4">
                            <p className="text-sm font-medium leading-relaxed italic text-indigo-100/70">
                                "Jefis is built on a React 19 Concurrent architecture, utilizing Next.js 15 Server Components to eliminate Hydraulic Lock and ensure sub-200ms TBT (Total Blocking Time) on mobile hardware."
                            </p>
                            <div className="flex flex-wrap gap-3">
                                <TechBadge label="Next.js 15" />
                                <TechBadge label="React 19" />
                                <TechBadge label="Firebase v11" />
                                <TechBadge label="Zustand" />
                                <TechBadge label="LiveKit SFU" />
                            </div>
                        </div>
                        <div className="space-y-6 border-l border-white/10 pl-12">
                            <div className="flex items-center gap-2">
                                <CheckCircle2 className="h-4 w-4 text-green-500" />
                                <span className="text-[10px] font-black uppercase tracking-widest">Persistent Local Cache</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <CheckCircle2 className="h-4 w-4 text-green-500" />
                                <span className="text-[10px] font-black uppercase tracking-widest">RTDB Real-time Sync</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <CheckCircle2 className="h-4 w-4 text-green-500" />
                                <span className="text-[10px] font-black uppercase tracking-widest">AES-256 Encryption</span>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <footer className="pt-16 pb-24 text-center space-y-8">
                <div className="max-w-md mx-auto space-y-2">
                    <h3 className="text-2xl font-black italic uppercase tracking-tighter">Join the Community</h3>
                    <p className="text-muted-foreground font-medium italic">Ready to experience the future of the digital lifestyle?</p>
                </div>
                <div className="flex flex-wrap justify-center gap-4">
                    <Button size="lg" className="rounded-full px-10 h-16 text-xl font-black uppercase italic tracking-widest shadow-2xl" onClick={() => router.push('/signup')}>
                        Start Journey
                    </Button>
                    <Button size="lg" variant="outline" className="rounded-full px-10 h-16 text-xl font-black uppercase italic tracking-widest border-2" onClick={() => router.push('/how-to-use')}>
                        Master Guide
                    </Button>
                </div>
            </footer>
        </div>
    );
}

function FeatureItem({ title, desc }: { title: string, desc: string }) {
    return (
        <Card className="rounded-[2rem] border-none shadow-lg hover:shadow-xl transition-all hover:-translate-y-1 bg-card group">
            <CardHeader className="p-8">
                <div className="flex items-center justify-between mb-2">
                    <CardTitle className="text-xl font-black italic uppercase tracking-tighter group-hover:text-primary transition-colors">{title}</CardTitle>
                    <ArrowRight className="h-4 w-4 opacity-0 group-hover:opacity-40 group-hover:translate-x-1 transition-all" />
                </div>
                <CardDescription className="text-xs font-medium leading-relaxed italic opacity-80">"{desc}"</CardDescription>
            </CardHeader>
        </Card>
    );
}

function TechBadge({ label }: { label: string }) {
    return (
        <span className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[9px] font-black uppercase tracking-widest text-primary/80">
            {label}
        </span>
    );
}

