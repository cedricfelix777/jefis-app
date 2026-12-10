"use client";

import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { Link } from '@/navigation';
import { createResilientLoader } from '@/lib/safe-dynamic';
import { TickerTape } from "@/components/ticker-tape";
import { SafetyBanner } from "@/components/safety-banner";
import { SkeletonLoader } from "@/components/SkeletonLoader";
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Sparkles, Calendar, Zap, Gavel, ShoppingBag, Video, Briefcase } from "lucide-react";
import { Button } from "@/components/ui/button";
import { events } from "@/lib/events-data";
import { EventCard } from "@/components/event-card";
import { ChunkErrorBoundary } from "@/components/ui/ChunkErrorBoundary";
import { 
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
    DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";

/**
 * @fileOverview High-Fidelity Ecosystem Market Hub.
 * Optimized with Dynamic Deferral and Prefetch Suppression.
 */

const LiveMapPulse = dynamic(
  createResilientLoader(() => import('@/components/live-map-pulse').then(mod => mod.LiveMapPulse)),
  { 
    ssr: false, 
    loading: () => (
      <div 
        style={{ height: '300px', background: '#111' }} 
        className="rounded-[2.5rem] animate-pulse flex items-center justify-center text-white/20 text-[10px] font-black uppercase tracking-widest"
      >
        Loading Map Node...
      </div>
    )
  }
);

const MarketplaceFeed = dynamic(
  createResilientLoader(() => import('@/components/marketplace/MarketplaceFeed').then(mod => mod.MarketplaceFeed)), 
  {
    ssr: false,
    loading: () => <SkeletonLoader count={6} variant="card" className="p-0" />
  }
);

const ReelsRow = dynamic(
  createResilientLoader(() => import('@/components/reels-row').then(mod => mod.ReelsRow)), 
  {
    ssr: false,
    loading: () => (
      <div className="h-40 w-full animate-pulse bg-muted/5 rounded-[3rem] flex flex-col items-center justify-center gap-2">
        <Zap className="h-5 w-5 opacity-10 animate-bounce" />
        <span className="text-[9px] font-black uppercase tracking-widest opacity-20">Syncing Media Row</span>
      </div>
    )
  }
);

const LiveVideoAuction = dynamic(
  () => import('./LiveVideoAuction').then(mod => mod.LiveVideoAuction),
  {
    ssr: false,
    loading: () => <div className="fixed inset-0 z-[5000] bg-black/80 backdrop-blur-md flex items-center justify-center text-white font-black italic">ESTABLISHING BROADCAST...</div>
  }
);

const JobPostingModule = dynamic<any>(
  () => import('../jobs/JobPostingModule').then(mod => mod.JobPostingModule),
  {
    ssr: false
  }
);

const DEFAULT_NEWS = [
    "Jefis Ecosystem: Strategic branding unified. 🌿",
    "Estel AI: Real-time marketplace reasoning active. ✨",
    "Security: Verification Badge protocol hardened. 🛡️",
    "Live Auction: High-velocity video bidding now active. 🎙️",
    "Recruitment: Professional Job Board now live under Explore. 💼",
];

export function MarketFeed() {
    const router = useRouter();
    const [liveAuctionId, setLiveAuctionId] = useState<string | null>(null);
    const [isJobBoardOpen, setIsJobBoardOpen] = useState(false);

    return (
        <div className="container py-8 space-y-12 pb-24 animate-in fade-in duration-700 relative">
            <div className="-mx-4 -mt-8 mb-8">
                <TickerTape items={DEFAULT_NEWS} variant="primary" />
            </div>

            <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
                <SafetyBanner />
                <ChunkErrorBoundary>
                    <LiveMapPulse />
                </ChunkErrorBoundary>
            </div>

            <section className="space-y-6">
                <div className="flex justify-between items-start px-2">
                    <div className="flex flex-col gap-1">
                        <h2 className="text-4xl font-headline font-bold flex items-center gap-3 italic uppercase tracking-tighter text-primary leading-none">
                            <Sparkles className="h-8 w-8 text-primary/40" />
                            Marketplace
                        </h2>
                        <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest opacity-60 ml-1">Unified Trade Hub</p>
                    </div>

                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="outline" className="rounded-full gap-2 border-primary/20 h-11 px-5 shadow-sm active:scale-95 transition-all">
                                <ShoppingBag className="h-4 w-4 text-primary" />
                                <span className="text-xs font-black uppercase tracking-tighter">Explore</span>
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-72 rounded-[2rem] p-3 shadow-2xl z-[300] border-none bg-card">
                            <DropdownMenuLabel className="text-[10px] font-black uppercase opacity-40 ml-2 mb-2">Trade Nodes</DropdownMenuLabel>
                            <DropdownMenuItem className="rounded-2xl gap-3 py-4 cursor-pointer" onClick={() => setLiveAuctionId('live-node-1')}>
                                <div className="h-10 w-10 rounded-xl bg-orange-600/10 flex items-center justify-center text-orange-600 shadow-inner">
                                    <Video className="h-5 w-5"/>
                                </div>
                                <div>
                                    <p className="font-black italic uppercase text-sm leading-none">Video Auction</p>
                                    <p className="text-[10px] opacity-60 mt-1 uppercase font-bold">Live Visual Bidding</p>
                                </div>
                            </DropdownMenuItem>
                            <DropdownMenuItem className="rounded-2xl gap-3 py-4 cursor-pointer" onClick={() => router.push('/auctions')}>
                                <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary shadow-inner">
                                    <Gavel className="h-5 w-5"/>
                                </div>
                                <div>
                                    <p className="font-black italic uppercase text-sm leading-none">Auctions</p>
                                    <p className="text-[10px] opacity-60 mt-1 uppercase font-bold">Standard Bidding Node</p>
                                </div>
                            </DropdownMenuItem>
                            <DropdownMenuItem className="rounded-2xl gap-3 py-4 cursor-pointer" onClick={() => setIsJobBoardOpen(true)}>
                                <div className="h-10 w-10 rounded-xl bg-indigo-600/10 flex items-center justify-center text-indigo-600 shadow-inner">
                                    <Briefcase className="h-5 w-5"/>
                                </div>
                                <div>
                                    <p className="font-black italic uppercase text-sm leading-none">Job Board</p>
                                    <p className="text-[10px] opacity-60 mt-1 uppercase font-bold">Professional Nodes</p>
                                </div>
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
                <ChunkErrorBoundary>
                    <MarketplaceFeed />
                </ChunkErrorBoundary>
            </section>

            {liveAuctionId && (
                <LiveVideoAuction 
                    auctionId={liveAuctionId} 
                    onClose={() => setLiveAuctionId(null)} 
                />
            )}

            {isJobBoardOpen && (
                <JobPostingModule isOpen={isJobBoardOpen} onClose={() => setIsJobBoardOpen(false)} />
            )}

            <section className="space-y-8 pt-12 border-t border-dashed layout-isolate">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 px-2">
                    <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary shadow-inner">
                            <Calendar className="h-5 w-5" />
                        </div>
                        <div>
                            <h2 className="text-2xl font-headline font-bold italic uppercase tracking-tighter text-primary leading-none">Live Events</h2>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {events.map(event => <EventCard key={event.id} event={event} />)}
                </div>
            </section>

            <div className="py-8 border-y border-dashed border-primary/10 layout-isolate">
                <ChunkErrorBoundary>
                    <ReelsRow type="social" />
                </ChunkErrorBoundary>
            </div>
            
            <div className="py-8 layout-isolate">
                <Card className="bg-slate-950 text-white rounded-[3rem] p-10 relative overflow-hidden shadow-2xl">
                    <div className="absolute top-0 right-0 p-10 opacity-10 rotate-12"><Zap className="h-32 w-32" /></div>
                    <div className="relative z-10 max-w-lg space-y-6">
                        <h3 className="text-3xl font-black italic uppercase tracking-tighter leading-none">Trading Protocol</h3>
                        <p className="text-white/60 font-medium italic">Every listing undergo an automated audit.</p>
                        <Button className="rounded-full h-12 px-8 font-black uppercase italic tracking-widest" variant="secondary" asChild>
                            <Link href="/security" prefetch={false}>Security Node</Link>
                        </Button>
                    </div>
                </Card>
            </div>
        </div>
    );
}
