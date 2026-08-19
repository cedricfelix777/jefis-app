'use client';

import React, { useState, useEffect, useRef } from 'react';
import { 
    LiveKitRoom, 
    VideoConference, 
    RoomAudioRenderer,
    ControlBar,
    useTracks,
    ParticipantTile,
    AudioVisualizer
} from '@livekit/components-react';
import { Track, RoomEvent } from 'livekit-client';
import { useFirebase } from '@/firebase';
import { ref, onValue, update, increment, serverTimestamp } from 'firebase/database';
import { generateLiveKitToken } from '@/app/actions/livekit';
import { Button } from '@/components/ui/button';
import { 
    X, 
    Gavel, 
    Users, 
    Zap, 
    Clock, 
    Loader2, 
    ShieldCheck,
    MessageSquare,
    TrendingUp
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { audioManager } from '@/lib/audio-manager';
import { m, AnimatePresence } from 'framer-motion';

interface LiveVideoAuctionProps {
    auctionId: string;
    isHost?: boolean;
    onClose: () => void;
}

/**
 * @fileOverview High-Fidelity Live Video Auction Node.
 * Combines LiveKit SFU for video and RTDB for real-time bidding pulse.
 */
export function LiveVideoAuction({ auctionId, isHost = false, onClose }: LiveVideoAuctionProps) {
    const { user, database } = useFirebase() || {};
    const { toast } = useToast();
    const [token, setToken] = useState<string | null>(null);
    const [serverUrl, setServerUrl] = useState<string | null>(null);
    const [auctionState, setAuctionState] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);

    // 1. Establish Real-time Bidding Pulse
    useEffect(() => {
        if (!database || !auctionId) return;
        const auctionRef = ref(database, `auctions/${auctionId}`);
        const unsubscribe = onValue(auctionRef, (snap) => {
            if (snap.exists()) setAuctionState(snap.val());
        });
        return () => unsubscribe();
    }, [database, auctionId]);

    // 2. Initialize Media Node (LiveKit)
    useEffect(() => {
        const initMedia = async () => {
            if (!user) return;
            try {
                const { token, serverUrl } = await generateLiveKitToken({
                    roomName: `auction-${auctionId}`,
                    participantName: user.displayName || 'Bidder',
                    participantIdentity: user.uid,
                    canPublish: isHost,
                    canSubscribe: true
                });
                setToken(token);
                setServerUrl(serverUrl);
                setIsLoading(false);
            } catch (e) {
                toast({ variant: 'destructive', title: "Signal Error", description: "Could not establish media link." });
                onClose();
            }
        };
        initMedia();
    }, [auctionId, isHost, user]);

    const handleBid = async (amount: number) => {
        if (!user || !database || !auctionState) return;
        
        audioManager.vibrate(50);
        const newBid = auctionState.currentBid + amount;
        const now = Date.now();
        
        // Anti-Sniping Protocol: Auto-extend by 30s if < 10s left
        const timeRemaining = auctionState.timerEnd - now;
        let newTimerEnd = auctionState.timerEnd;
        if (timeRemaining < 10000) {
            newTimerEnd = now + 30000;
            toast({ title: "Clock Extended! ⏳", description: "Soft anti-sniping protocol active." });
        }

        try {
            await update(ref(database, `auctions/${auctionId}`), {
                currentBid: newBid,
                highestBidderId: user.uid,
                highestBidderName: user.displayName,
                timerEnd: newTimerEnd,
                lastBidAt: serverTimestamp()
            });
            audioManager.playSFX('match');
        } catch (e) {
            toast({ variant: 'destructive', title: "Bid Rejected" });
        }
    };

    if (isLoading || !token || !serverUrl) {
        return (
            <div className="fixed inset-0 z-[5000] bg-black flex flex-col items-center justify-center gap-6">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
                <p className="text-[10px] font-black uppercase tracking-[0.4em] text-white/40">Synchronizing Auction Node</p>
            </div>
        );
    }

    return (
        <div className="fixed inset-0 z-[5000] bg-[#09090B] flex flex-col items-center justify-center animate-in fade-in duration-300 overflow-hidden">
            <div className="relative w-full h-full max-w-lg md:h-[95vh] bg-black md:rounded-[3rem] overflow-hidden shadow-2xl border-4 border-white/5">
                <LiveKitRoom
                    video={isHost}
                    audio={isHost}
                    token={token}
                    serverUrl={serverUrl}
                    onDisconnected={onClose}
                    className="h-full w-full"
                    data-lk-theme="default"
                >
                    {/* Immersive Video Layer */}
                    <div className="h-full w-full relative jefis-camera-preview bg-zinc-950">
                        <AuctionVideoStage isHost={isHost} />
                    </div>

                    {/* High-Fidelity UI Overlay */}
                    <div className="absolute inset-0 z-50 pointer-events-none flex flex-col justify-between p-6 pb-12">
                        {/* Header Pulse */}
                        <div className="flex justify-between items-start pt-4 pointer-events-auto">
                            <div className="flex flex-col gap-2">
                                <div className="bg-red-600 px-4 py-1.5 rounded-full flex items-center gap-2 shadow-xl animate-pulse">
                                    <Zap className="h-3.5 w-3.5 text-white fill-current" />
                                    <span className="text-[10px] font-black uppercase text-white tracking-widest">LIVE AUCTION</span>
                                </div>
                                <div className="bg-black/40 backdrop-blur-md px-3 py-1 rounded-full border border-white/10 flex items-center gap-2 self-start">
                                    <Users className="h-3 w-3 text-primary" />
                                    <span className="text-[8px] font-black uppercase text-white">42 Tuning In</span>
                                </div>
                            </div>
                            <Button variant="ghost" size="icon" className="rounded-full bg-black/40 text-white backdrop-blur-md" onClick={onClose}>
                                <X className="h-6 w-6" />
                            </Button>
                        </div>

                        {/* Bidding Node */}
                        <div className="space-y-6 pointer-events-auto">
                            <div className="bg-black/40 backdrop-blur-2xl p-6 rounded-[2.5rem] border-2 border-white/10 shadow-2xl space-y-4">
                                <div className="flex justify-between items-end">
                                    <div className="space-y-1">
                                        <p className="text-[10px] font-black uppercase text-primary tracking-widest">Current Bid</p>
                                        <h3 className="text-4xl font-black italic tracking-tighter text-white leading-none">
                                            TZS {auctionState?.currentBid?.toLocaleString() || '0'}
                                        </h3>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-[10px] font-black uppercase text-white/40 mb-1">Time Left</p>
                                        <div className="flex items-center gap-1.5 text-yellow-400 font-mono font-bold">
                                            <Clock className="h-4 w-4" />
                                            <AuctionCountdown endTime={auctionState?.timerEnd} />
                                        </div>
                                    </div>
                                </div>
                                
                                <div className="flex gap-2">
                                    <QuickBid amount={5000} onClick={() => handleBid(5000)} />
                                    <QuickBid amount={10000} onClick={() => handleBid(10000)} />
                                    <QuickBid amount={50000} onClick={() => handleBid(50000)} />
                                </div>

                                <Button className="w-full h-16 rounded-2xl bg-primary text-white font-black uppercase italic tracking-widest text-xl shadow-2xl active:scale-95 transition-all">
                                    <Gavel className="mr-2 h-6 w-6" /> Hammer Down
                                </Button>
                            </div>

                            <div className="flex items-center justify-center gap-2 opacity-40">
                                <ShieldCheck className="h-3 w-3 text-primary" />
                                <span className="text-[8px] font-black uppercase tracking-[0.4em] text-white">Secure Escrow Protection</span>
                            </div>
                        </div>
                    </div>

                    <RoomAudioRenderer />
                </LiveKitRoom>
            </div>
        </div>
    );
}

function AuctionVideoStage({ isHost }: { isHost: boolean }) {
    const tracks = useTracks([Track.Source.Camera]);
    const hostTrack = tracks.find(t => t.participant.isLocal || t.participant.permissions?.canPublish);

    return (
        <div className="h-full w-full">
            {hostTrack ? (
                <ParticipantTile trackRef={hostTrack} className="h-full w-full object-cover" />
            ) : (
                <div className="h-full w-full flex flex-col items-center justify-center gap-4 bg-zinc-900">
                    <Loader2 className="h-8 w-8 animate-spin text-primary opacity-20" />
                    <p className="text-[9px] font-black uppercase tracking-widest text-white/20">Syncing Broadcaster Node</p>
                </div>
            )}
        </div>
    );
}

function QuickBid({ amount, onClick }: { amount: number, onClick: () => void }) {
    return (
        <button 
            onClick={onClick}
            className="flex-1 h-12 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-white font-black uppercase italic text-[10px] transition-all active:scale-90"
        >
            +{amount.toLocaleString()}
        </button>
    );
}

function AuctionCountdown({ endTime }: { endTime: number }) {
    const [timeLeft, setTimeLeft] = useState("");

    useEffect(() => {
        const interval = setInterval(() => {
            const now = Date.now();
            const diff = endTime - now;
            if (diff <= 0) {
                setTimeLeft("ENDED");
                clearInterval(interval);
            } else {
                const s = Math.floor(diff / 1000);
                const m = Math.floor(s / 60);
                setTimeLeft(`${m}:${(s % 60).toString().padStart(2, '0')}`);
            }
        }, 1000);
        return () => clearInterval(interval);
    }, [endTime]);

    return <span>{timeLeft}</span>;
}
