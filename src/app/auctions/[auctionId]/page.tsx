'use client';

import React, { useState, useEffect, useRef } from 'react';
import { notFound, useRouter } from 'next/navigation';
import { useAuction } from '@/firebase/rtdb/use-auction';
import { useFirebase } from '@/firebase';
import { set, ref, update } from 'firebase/database';
import { Button } from '@/components/ui/button';
import Image from 'next/image';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Gavel, Loader2, Timer, Rocket } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';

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
    
    if (timeLeft === null) {
        return <span>...</span>;
    }

    if (timeLeft <= 0) {
        return <span className="text-destructive font-bold">Auction Ended</span>;
    }

    const days = Math.floor(timeLeft / (1000 * 60 * 60 * 24));
    const hours = Math.floor((timeLeft % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((timeLeft % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((timeLeft % (1000 * 60)) / 1000);

    return (
        <span>
            {days > 0 && `${days}d `}
            {hours > 0 && `${hours}h `}
            {minutes > 0 && `${minutes}m `}
            {seconds}s
        </span>
    );
}


export default function AuctionPage({ params }: { params: Promise<{ auctionId: string }> }) {
    const { auctionId } = React.use(params);
    const { toast } = useToast();
    const router = useRouter();

    const { database, user, firestore } = useFirebase();
    const { auction, isLoading, error } = useAuction(auctionId);
    const [bidAmount, setBidAmount] = useState<number>(0);
    const [isBidding, setIsBidding] = useState(false);
    
    // Sync Animation State
    const [showSyncAlert, setShowSyncAlert] = useState(false);
    const prevBid = useRef<number | undefined>(undefined);

    const highestBidderRef = useMemoFirebase(() => {
        if (!firestore || !auction?.highest_bidder_id) return null;
        return doc(firestore, 'users', auction.highest_bidder_id);
    }, [firestore, auction?.highest_bidder_id]);

    const { data: highestBidder } = useDoc(highestBidderRef);

    // Effect to trigger synchronized animation when current_bid updates
    useEffect(() => {
        if (auction?.current_bid !== undefined) {
            // Only trigger if the bid has actually increased (not on first load)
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
            toast({ variant: 'destructive', title: 'Please log in to bid.' });
            router.push('/login');
            return;
        }
        if (!auction || !database) return;
        if (bidAmount <= auction.current_bid) {
            toast({ variant: 'destructive', title: 'Bid too low', description: 'Your bid must be higher than the current bid.' });
            return;
        }

        setIsBidding(true);
        // Low-latency RTDB update for high-frequency bidding
        const auctionRef = ref(database, 'auctions/' + auctionId);
        
        try {
            await update(auctionRef, {
                current_bid: bidAmount,
                highest_bidder_id: user.uid,
            });

            toast({ title: 'Bid Placed!', description: `You are now the highest bidder.` });
        } catch (e: any) {
            console.error(e);
            toast({ variant: 'destructive', title: 'Bid Failed', description: 'Your bid could not be placed. Ensure it is higher than the current bid.' });
        } finally {
            setIsBidding(false);
        }
    };
    
    if (isLoading) return <div className="container text-center p-8"><Loader2 className="mx-auto h-12 w-12 animate-spin" /></div>;
    if (error) return <div className="container text-center p-8"><p className="text-destructive">Error loading auction.</p></div>
    if (!auction) return notFound();

    return (
        <div className="container max-w-4xl mx-auto py-12 px-4 pb-24">
             <div className="grid md:grid-cols-2 gap-8 lg:gap-12">
                <Card className="overflow-hidden relative">
                    <div className="relative aspect-square">
                         <Image src={auction.product_image} alt={auction.title} fill sizes="(max-width: 768px) 100vw, 50vw" className="object-cover" />
                         
                         {/* Synchronized Overlay Animation */}
                         {showSyncAlert && (
                             <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-primary/30 backdrop-blur-[2px] animate-in fade-in zoom-in duration-300">
                                 <div className="bg-primary text-primary-foreground px-8 py-4 rounded-2xl shadow-2xl border-4 border-white/20 flex flex-col items-center gap-2 animate-bounce">
                                     <div className="flex items-center gap-3">
                                        <Rocket className="h-8 w-8 text-yellow-400" />
                                        <h2 className="text-3xl font-black italic uppercase tracking-tighter">NEW HIGHEST BID!</h2>
                                     </div>
                                     <p className="text-2xl font-mono font-bold">
                                         TZS {auction.current_bid.toLocaleString()}
                                     </p>
                                 </div>
                                 <div className="absolute top-0 left-0 w-full h-full pointer-events-none overflow-hidden">
                                     <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-white/10 rounded-full animate-ping" />
                                 </div>
                             </div>
                         )}
                    </div>
                </Card>

                <div className="flex flex-col gap-6">
                    <h1 className="text-3xl lg:text-4xl font-bold font-headline">{auction.title}</h1>
                    
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-primary">
                                <Timer className="h-6 w-6" />
                                Time Remaining
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="text-4xl font-bold font-mono">
                            <CountdownTimer endTime={auction.timer_end} />
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Gavel className="h-6 w-6" />
                                Current Bid
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-2">
                            <p className="text-4xl font-bold text-primary">
                                TZS {auction.current_bid.toLocaleString()}
                            </p>
                            <p className="text-sm text-muted-foreground">
                                Highest bidder: {highestBidder?.displayName || '...'}
                            </p>
                        </CardContent>
                        <CardFooter>
                            <div className="w-full space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="bid-amount">Your Bid (TZS)</Label>
                                    <Input 
                                        id="bid-amount" 
                                        type="number"
                                        placeholder={`> TZS ${auction.current_bid.toLocaleString()}`}
                                        onChange={(e) => setBidAmount(Number(e.target.value))}
                                        min={auction.current_bid + 1}
                                    />
                                </div>
                                <Button size="lg" className="w-full" onClick={handlePlaceBid} disabled={isBidding}>
                                    {isBidding ? <Loader2 className="animate-spin" /> : "Place Bid"}
                                </Button>
                            </div>
                        </CardFooter>
                    </Card>

                </div>
            </div>
        </div>
    )
}
