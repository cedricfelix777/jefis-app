'use client';

import React, { useState, useEffect, useRef, use } from 'react';
import { notFound, useRouter } from 'next/navigation';
import { useAuction } from '@/firebase/rtdb/use-auction';
import { useFirebase } from '@/firebase';
import { ref, update } from 'firebase/database';
import { Button } from '@/components/ui/button';
import Image from 'next/image';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Gavel, Loader2, Timer, Rocket } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';

/**
 * @fileOverview High-Fidelity Auction Detail Client Node.
 * Handles real-time bidding pulse and visual feedback.
 */

interface AuctionDetailClientProps {
    params: { auctionId: string };
}

export function AuctionDetailClient({ params }: AuctionDetailClientProps) {
    const { auctionId } = params;
    const { toast } = useToast();
    const router = useRouter();

    const { database, user, firestore } = useFirebase() || {};
    const { auction, isLoading, error } = useAuction(auctionId);
    const [bidAmount, setBidAmount] = useState<number>(0);
    const [isBidding, setIsBidding] = useState(false);
    
    const [showSyncAlert, setShowSyncAlert] = useState(false);
    const prevBid = useRef<number | undefined>(undefined);

    const highestBidderRef = useMemoFirebase(() => {
        if (!firestore || !auction?.highest_bidder_id) return null;
        return doc(firestore, 'users', auction.highest_bidder_id);
    }, [firestore, auction?.highest_bidder_id]);

    const { data: highestBidder } = useDoc(highestBidderRef);

    useEffect(() => {
        if (auction?.current_bid !== undefined) {
            if (prevBid.current !== undefined && auction.current_bid > prevBid.current) {
                setShowSyncAlert(true);
                const timer = setTimeout(() => setShowSyncAlert(false), 3000);
                return () => clearTimeout(timer);
            }
            prevBid.current = auction.current_bid;
        }
    }, [auction?.current_bid]);

    const handlePlaceBid = async () => {
        if (!user) {
            toast({ variant: 'destructive', title: 'Identity Required', description: 'Sign in to participate in the auction.' });
            router.push('/login');
            return;
        }
        if (!auction || !database) return;
        if (bidAmount <= (auction.current_bid || 0)) {
            toast({ variant: 'destructive', title: 'Bid too low', description: 'Your bid must exceed the current high bid.' });
            return;
        }

        setIsBidding(true);
        const auctionRef = ref(database, 'auctions/' + auctionId);
        
        try {
            await update(auctionRef, {
                current_bid: bidAmount,
                highest_bidder_id: user.uid,
            });

            toast({ title: 'Bid Recorded! 🔨', description: 'You are currently the highest bidder.' });
        } catch (e: any) {
            console.error(e);
            toast({ variant: 'destructive', title: 'Signal Lost', description: 'Bid transmission failed.' });
        } finally {
            setIsBidding(false);
        }
    };
    
    if (isLoading) return <div className="container text-center py-20"><Loader2 className="mx-auto h-12 w-12 animate-spin text-primary opacity-20" /></div>;
    if (error) return <div className="container text-center py-20"><p className="text-destructive font-black uppercase italic">Coordinate Offline</p></div>;
    if (!auction) return notFound();

    return (
        <div className="container max-w-4xl mx-auto py-12 px-4 pb-24 animate-in fade-in duration-700">
             <div className="grid md:grid-cols-2 gap-8 lg:gap-12">
                <Card className="rounded-[3rem] overflow-hidden relative border-none shadow-2xl bg-zinc-950">
                    <div className="relative aspect-square">
                         <Image src={auction.product_image} alt={auction.title} fill sizes="(max-width: 768px) 100vw, 50vw" className="object-cover" unoptimized />
                         
                         <AnimatePresence>
                            {showSyncAlert && (
                                <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-primary/30 backdrop-blur-[2px] animate-in fade-in zoom-in duration-300 p-8">
                                    <div className="bg-primary text-white p-8 rounded-[2.5rem] shadow-2xl border-4 border-white/20 flex flex-col items-center gap-3 animate-bounce text-center">
                                        <div className="flex items-center gap-3">
                                            <Rocket className="h-8 w-8 text-yellow-400" />
                                            <h2 className="text-3xl font-black italic uppercase tracking-tighter leading-none">NEW BID!</h2>
                                        </div>
                                        <p className="text-2xl font-black font-mono tracking-tighter">
                                            TZS {auction.current_bid.toLocaleString()}
                                        </p>
                                    </div>
                                </div>
                            )}
                         </AnimatePresence>
                    </div>
                </Card>

                <div className="flex flex-col gap-6">
                    <div className="space-y-1">
                        <p className="text-[10px] font-black uppercase text-primary tracking-[0.3em] opacity-60">Live Velocity Node</p>
                        <h1 className="text-4xl font-black italic uppercase tracking-tighter leading-none">{auction.title}</h1>
                    </div>
                    
                    <Card className="rounded-[2rem] border-primary/10 bg-primary/5">
                        <CardHeader className="pb-2">
                            <CardTitle className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-primary">
                                <Timer className="h-4 w-4" />
                                Time Remaining
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="text-4xl font-black italic tracking-tighter font-mono">
                            <CountdownTimer endTime={auction.timer_end} />
                        </CardContent>
                    </Card>

                    <Card className="rounded-[2.5rem] border-none shadow-xl bg-card overflow-hidden">
                        <CardHeader className="bg-muted/30 border-b p-6">
                            <CardTitle className="flex items-center gap-2 text-xs font-black uppercase tracking-widest opacity-60">
                                <Gavel className="h-4 w-4" />
                                Current Bid Signal
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="p-8 space-y-6">
                            <div className="space-y-1">
                                <p className="text-5xl font-black italic tracking-tighter text-primary">
                                    TZS {auction.current_bid.toLocaleString()}
                                </p>
                                <p className="text-[10px] font-black uppercase tracking-widest opacity-40">
                                    Leader: {highestBidder?.displayName || 'Establishing...'}
                                </p>
                            </div>

                            <div className="space-y-4 pt-4 border-t border-dashed">
                                <div className="space-y-2">
                                    <Label htmlFor="bid-amount" className="text-[10px] font-black uppercase ml-1 opacity-60">Increase Bidding Pulse</Label>
                                    <Input 
                                        id="bid-amount" 
                                        type="number"
                                        placeholder={`> TZS ${auction.current_bid.toLocaleString()}`}
                                        onChange={(e) => setBidAmount(Number(e.target.value))}
                                        className="h-14 rounded-2xl bg-muted/40 border-none shadow-inner font-black text-xl"
                                    />
                                </div>
                                <Button size="lg" className="w-full h-16 rounded-[1.5rem] text-xl font-black uppercase italic tracking-widest shadow-xl bg-primary text-white transition-all active:scale-95" onClick={handlePlaceBid} disabled={isBidding}>
                                    {isBidding ? <Loader2 className="animate-spin h-6 w-6" /> : "Establish High Bid"}
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}

function CountdownTimer({ endTime }: { endTime: number }) {
    const [timeLeft, setTimeLeft] = useState<number | null>(null);

    useEffect(() => {
        const calculateTimeLeft = () => endTime - Date.now();
        setTimeLeft(calculateTimeLeft());

        const timer = setInterval(() => {
            const newTimeLeft = calculateTimeLeft();
            if (newTimeLeft <= 0) {
                clearInterval(timer);
                setTimeLeft(0);
            } else {
                setTimeLeft(newTimeLeft);
            }
        }, 1000);

        return () => clearInterval(timer);
    }, [endTime]);
    
    if (timeLeft === null) return <span>...</span>;
    if (timeLeft <= 0) return <span className="text-red-500">CLOSED</span>;

    const hours = Math.floor(timeLeft / (1000 * 60 * 60));
    const minutes = Math.floor((timeLeft % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((timeLeft % (1000 * 60)) / 1000);

    return (
        <span>
            {hours.toString().padStart(2, '0')}:{minutes.toString().padStart(2, '0')}:{seconds.toString().padStart(2, '0')}
        </span>
    );
}

function AnimatePresence({ children }: { children: React.ReactNode }) {
    return <>{children}</>;
}
