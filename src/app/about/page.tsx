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
    Lock,
    MapPin,
    Coins,
    BarChart3
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useRouter } from 'next/navigation';

/**
 * @fileOverview Definitive Ecosystem Registry for Jefis.
 * Updated to define Social GIS architecture and Monetization nodes.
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
                    "A high-performance Social GIS & Digital Lifestyle Ecosystem designed for the GLOBAL DIGITAL COMMUNITY."
                </p>
            </header>

            {/* NEW: Social GIS & Spatial Node Logic */}
            <section className="space-y-8">
                <div className="flex items-center gap-3">
                    <MapPin className="h-6 w-6 text-primary" />
                    <h2 className="text-2xl font-black italic uppercase tracking-widest">Social GIS Architecture</h2>
                </div>
                <div className="grid md:grid-cols-2 gap-8">
                    <Card className="rounded-[2.5rem] bg-slate-950 text-white p-8 border-none shadow-2xl relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-8 opacity-10 rotate-12 transition-transform group-hover:scale-110">
                            <Globe className="h-24 w-24" />
                        </div>
                        <div className="relative z-10 space-y-4">
                            <h3 className="text-2xl font-black italic uppercase tracking-tighter">Spatial Node Sync</h3>
                            <p className="text-sm leading-relaxed font-medium italic text-indigo-100/70">
                                Jefis utilizes a custom spatial indexing protocol that maps listings, community events, and user activity pulses to precise geohash coordinates. This enables zero-latency regional discovery while maintaining a 110m privacy truncation gate.
                            </p>
                        </div>
                    </Card>
                    <Card className="rounded-[2.5rem] border-2 border-dashed border-primary/20 bg-primary/5 p-8 space-y-4">
                        <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-xl bg-background flex items-center justify-center shadow-sm">
                                <Zap className="h-5 w-5 text-primary" />
                            </div>
                            <span className="text-xs font-black uppercase tracking-widest text-primary">Optical Link (GIS-QR)</span>
                        </div>
                        <p className="text-xs text-muted-foreground font-medium italic leading-relaxed">
                            Every physical listing can be establishes as an "Optical Link." Users scan QR codes in the physical world to instantly synchronize with the digital marketplace node, bridging the gap between local commerce and global visibility.
                        </p>
                    </Card>
                </div>
            </section>

            {/* NEW: Monetization Node Protocol */}
            <section className="space-y-8">
                <div className="flex items-center gap-3">
                    <Coins className="h-6 w-6 text-primary" />
                    <h2 className="text-2xl font-black italic uppercase tracking-widest">Monetization Protocol</h2>
                </div>
                <div className="grid md:grid-cols-3 gap-6">
                    <MonetizationItem 
                        icon={<Sparkles className="h-5 w-5 text-yellow-500" />} 
                        title="Featured Nodes" 
                        desc="Boost listings to top-tier visibility using the 'Featured' node pulse, prioritized by the Estel Discovery Algorithm." 
                    />
                    <MonetizationItem 
                        icon={<ShieldCheck className="h-5 w-5 text-green-600" />} 
                        title="Verified Merchant" 
                        desc="Monetized audit flow for sellers. High-fidelity verification badges unlock higher transaction trust scores." 
                    />
                    <MonetizationItem 
                        icon={<BarChart3 className="h-5 w-5 text-blue-600" />} 
                        title="B2B Quoting" 
                        desc="Professional fee-based access to the Quotation Hub for commercial procurement and specialized services." 
                    />
                </div>
            </section>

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
                                <TechBadge label="GIS Core" />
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

function MonetizationItem({ icon, title, desc }: { icon: React.ReactNode, title: string, desc: string }) {
    return (
        <div className="bg-background border-2 border-dashed border-primary/10 p-6 rounded-[2.2rem] space-y-3 transition-all hover:bg-primary/5 hover:border-primary/20">
            <div className="h-10 w-10 rounded-xl bg-muted flex items-center justify-center shadow-inner">
                {icon}
            </div>
            <div>
                <h4 className="text-sm font-black uppercase tracking-widest italic">{title}</h4>
                <p className="text-[10px] text-muted-foreground leading-relaxed font-medium mt-1">"{desc}"</p>
            </div>
        </div>
    );
}

function TechBadge({ label }: { label: string }) {
    return (
        <span className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[9px] font-black uppercase tracking-widest text-primary/80">
            {label}
        </span>
    );
}