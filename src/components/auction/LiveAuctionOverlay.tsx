'use client';

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Gavel, Zap, Clock, Users, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';

/**
 * @fileOverview High-Velocity Auction Signal Node.
 * Placeholder for real-time video/bidding coordinates.
 */
export default function LiveAuctionOverlay() {
    return (
        <div className="space-y-8">
            <Card className="rounded-[3rem] border-none shadow-2xl bg-indigo-950 text-white overflow-hidden relative group">
                <div className="absolute top-0 right-0 p-10 opacity-10 rotate-12 transition-transform group-hover:scale-110">
                    <Gavel className="h-48 w-48" />
                </div>
                <CardHeader className="p-10 pb-4 relative z-10">
                    <div className="flex justify-between items-start">
                        <div className="space-y-1">
                            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-primary">Live Pulse Active</p>
                            <CardTitle className="text-4xl font-black italic uppercase tracking-tighter leading-none">
                                Premium Bidding Grid
                            </CardTitle>
                        </div>
                        <div className="bg-red-600 px-4 py-1.5 rounded-full animate-pulse flex items-center gap-2 shadow-xl">
                            <div className="h-2 w-2 rounded-full bg-white" />
                            <span className="text-[10px] font-black uppercase">LIVE</span>
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="p-10 pt-0 relative z-10 space-y-8">
                    <p className="text-indigo-100/60 font-medium italic leading-relaxed max-w-sm">
                        "Real-time video auctions established. High-fidelity bidding nodes currently synchronizing with the global coordinate map."
                    </p>
                    
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-6">
                        <StatusMetric label="Viewers" val="1.4K" icon={<Users className="h-4 w-4" />} />
                        <StatusMetric label="Active Bids" val="24" icon={<TrendingUp />} />
                        <StatusMetric label="Ends In" val="14:20" icon={<Clock className="h-4 w-4" />} />
                    </div>

                    <Button className="w-full h-16 rounded-[1.8rem] bg-primary text-white font-black uppercase italic tracking-widest shadow-2xl shadow-primary/20 gap-3">
                        Enter Live Arena <ChevronRight className="h-5 w-5" />
                    </Button>
                </CardContent>
            </Card>

            <div className="flex items-center justify-center gap-2 opacity-20">
                <ShieldCheck className="h-4 w-4 text-primary" />
                <span className="text-[8px] font-black uppercase tracking-[0.4em]">Secure Escrow Protocol Active</span>
            </div>
        </div>
    );
}

function StatusMetric({ label, val, icon }: any) {
    return (
        <div className="bg-white/5 backdrop-blur-md p-4 rounded-2xl border border-white/10 flex flex-col gap-2">
            <div className="flex items-center gap-2 opacity-40">
                {icon}
                <span className="text-[8px] font-black uppercase tracking-widest">{label}</span>
            </div>
            <p className="text-xl font-black italic tracking-tighter text-primary">{val}</p>
        </div>
    );
}

function TrendingUp(props: any) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="23 6 13.5 15.5 8.5 10.5 1 17.5"/><polyline points="17 6 23 6 23 12"/></svg>
  );
}

function ChevronRight(props: any) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6"/></svg>
  );
}
