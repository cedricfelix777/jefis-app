import { Suspense } from 'react';
import { TickerTape } from "@/components/ticker-tape";
import { SafetyBanner } from "@/components/safety-banner";
import { SkeletonLoader } from "@/components/SkeletonLoader";
import { Sparkles, Calendar, Zap, Rocket } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Link } from '@/navigation';
import { events } from "@/lib/events-data";
import { EventCard } from "@/components/event-card";

// High-Fidelity Injection: Normal imports for progressive streaming
import { LiveMapPulse } from '@/components/live-map-pulse';
import { MarketplaceFeed } from '@/components/marketplace/MarketplaceFeed';
import { ReelsRow } from '@/components/reels-row';

/**
 * @fileOverview High-Performance Async Marketplace Hub.
 * Optimized with Streaming SSR and Independent Suspense Nodes.
 */

// Simulated fast data fetch to trigger the route-level loading.tsx skeleton
async function getInitialEcosystemPulse() {
    // Artificial latency node to demonstrate the skeleton UI
    await new Promise(resolve => setTimeout(resolve, 800));
    return [
        "Jefis Ecosystem: Strategic branding unified. 🌿",
        "Estel AI: Real-time marketplace reasoning active. ✨",
        "Security: Verification Badge protocol hardened. 🛡️",
        "GIS Engine: Broad spatial bounding boxes deployed. 📍",
    ];
}

export default async function MarketHub() {
  const newsItems = await getInitialEcosystemPulse();

  return (
    <div className="container py-8 space-y-12 pb-24 animate-in fade-in duration-700 relative">
      {/* 1. Instant Data Slot: Initial news renders once the Server Component resolves */}
      <div className="-mx-4 -mt-8 mb-8">
        <TickerTape items={newsItems} variant="primary" />
      </div>

      <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
        <SafetyBanner />
        
        {/* 2. Defer heavy RTDB logic: Real-time map streams in independently */}
        <Suspense fallback={<div className="h-48 w-full bg-muted/5 rounded-[2.5rem] animate-pulse border-2 border-dashed flex items-center justify-center text-[10px] font-black uppercase tracking-widest text-muted-foreground/20">Syncing Spatial Node</div>}>
            <LiveMapPulse />
        </Suspense>
      </div>

      <section className="space-y-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 px-2">
            <h2 className="text-2xl font-headline font-bold flex items-center gap-3 italic uppercase tracking-tighter text-primary leading-none">
              <Sparkles className="h-6 w-6" />
              Unified Marketplace
            </h2>
          </div>
          
          {/* 3. Progressive Feed Sync: Virtualized marketplace grid streams in via Suspense */}
          <Suspense fallback={<SkeletonLoader count={6} variant="card" className="p-0" />}>
              <MarketplaceFeed />
          </Suspense>
      </section>

      <section className="space-y-8 pt-12 border-t border-dashed">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 px-2">
            <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary shadow-inner">
                    <Calendar className="h-5 w-5" />
                </div>
                <div>
                    <h2 className="text-2xl font-headline font-bold italic uppercase tracking-tighter text-primary leading-none">Live Events</h2>
                    <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-60">Ticket Exchange</p>
                </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {events.map(event => <EventCard key={event.id} event={event} />)}
          </div>
      </section>

      {/* 4. Secondary Content Node: Reels stream in progressively */}
      <div className="py-8 border-y border-dashed border-primary/10">
        <Suspense fallback={<div className="h-40 w-full animate-pulse bg-muted/5 rounded-[3rem] flex flex-col items-center justify-center gap-2">
            <Rocket className="h-5 w-5 opacity-10 animate-bounce" />
            <span className="text-[9px] font-black uppercase tracking-widest opacity-20">Syncing Media Row</span>
        </div>}>
            <ReelsRow type="social" />
        </Suspense>
      </div>
      
      <div className="py-8">
        <Card className="bg-slate-950 text-white rounded-[3rem] p-10 relative overflow-hidden shadow-2xl">
            <div className="absolute top-0 right-0 p-10 opacity-10 rotate-12"><Zap className="h-32 w-32" /></div>
            <div className="relative z-10 max-w-lg space-y-6">
                <h3 className="text-3xl font-black italic uppercase tracking-tighter leading-none">Trading Protocol</h3>
                <p className="text-white/60 font-medium italic">Every listing in our ecosystem undergoes an automated audit. Beware and report fake listings or prices.</p>
                <Button className="rounded-full h-12 px-8 font-black uppercase italic tracking-widest" variant="secondary" asChild>
                    <Link href="/security" prefetch={false}>Security Node</Link>
                </Button>
            </div>
        </Card>
      </div>
    </div>
  );
}
