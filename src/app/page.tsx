import { Suspense } from 'react';
import dynamic from 'next/dynamic';
import { TickerTape } from "@/components/ticker-tape";
import { SafetyBanner } from "@/components/safety-banner";
import { SkeletonLoader } from "@/components/SkeletonLoader";
import { Sparkles, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Link } from '@/navigation';
import { events } from "@/lib/events-data";
import { EventCard } from "@/components/event-card";

/**
 * @fileOverview Refined Marketplace Hub (Hybrid Sync Architecture).
 * Transformed into an RSC to eliminate heavy client-side monoblock hydration.
 * All heavy interactive nodes are loaded strictly on demand via next/dynamic.
 * Prefetching is deferred for all navigation nodes.
 */

const LiveMapPulse = dynamic(() => import('@/components/live-map-pulse').then(mod => mod.LiveMapPulse), {
    loading: () => <div className="h-24 w-full bg-muted/5 rounded-[2.5rem] animate-pulse" />
});

const MarketplaceFeed = dynamic(() => import('@/components/marketplace/MarketplaceFeed').then(mod => mod.MarketplaceFeed), {
    loading: () => <SkeletonLoader count={6} variant="card" className="p-0" />
});

const ReelsRow = dynamic(() => import('@/components/reels-row').then(mod => mod.ReelsRow), {
    loading: () => <div className="h-40 w-full bg-muted/5 rounded-[2rem] animate-pulse" />
});

export default function MarketHub() {
  const newsItems = [
    "Jefis Ecosystem: Strategic branding unified. 🌿",
    "Estel AI: Real-time marketplace reasoning active. ✨",
    "Security: Verification Badge protocol hardened. 🛡️",
    "GIS Engine: Broad spatial bounding boxes deployed. 📍",
  ];

  return (
    <div className="container py-8 space-y-12 pb-24 animate-in fade-in duration-700 relative">
      <div className="-mx-4 -mt-8 mb-8">
        <TickerTape items={newsItems} variant="primary" />
      </div>

      <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
        <SafetyBanner />
        <Suspense fallback={<div className="h-24 w-full bg-muted/5 rounded-[2.5rem] animate-pulse" />}>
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

      <div className="py-8 border-y border-dashed border-primary/10">
        <Suspense fallback={<div className="h-32 w-full animate-pulse bg-muted/5" />}>
            <ReelsRow type="social" />
        </Suspense>
      </div>
      
      <div className="py-8">
        <Card className="bg-slate-950 text-white rounded-[3rem] p-10 relative overflow-hidden shadow-2xl">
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
