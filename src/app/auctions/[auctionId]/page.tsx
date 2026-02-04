'use client';

import { useState } from 'react';
import { useParams, notFound, useRouter } from 'next/navigation';
import { useAuction } from '@/firebase/rtdb/use-auction';
import { useFirebase } from '@/firebase';
import { set, ref } from 'firebase/database';
import { Button } from '@/components/ui/button';
import Image from 'next/image';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Gavel, Loader2, Timer } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';

function CountdownTimer({ endTime }: { endTime: number }) {
    const [timeLeft, setTimeLeft] = useState(endTime - Date.now());

    useState(() => {
        const timer = setInterval(() => {
            const newTimeLeft = endTime - Date.now();
            if (newTimeLeft <= 0) {
                clearInterval(timer);
                setTimeLeft(0);
            } else {
                setTimeLeft(newTimeLeft);
            }
        }, 1000);

        return () => clearInterval(timer);
    });
    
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


export default function AuctionPage() {
    const params = useParams();
    const auctionId = params.auctionId as string;
    const { toast } = useToast();
    const router = useRouter();

    const { database, user, firestore } = useFirebase();
    const { auction, isLoading, error } = useAuction(auctionId);
    const [bidAmount, setBidAmount] = useState<number>(0);
    const [isBidding, setIsBidding] = useState(false);

    const highestBidderRef = useMemoFirebase(() => {
        if (!firestore || !auction?.highest_bidder_id) return null;
        return doc(firestore, 'users', auction.highest_bidder_id);
    }, [firestore, auction?.highest_bidder_id]);

    const { data: highestBidder } = useDoc(highestBidderRef);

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
        const auctionRef = ref(database, 'auctions/' + auctionId);
        
        try {
            // We set the whole object to trigger the .validate rule
            await set(auctionRef, {
                ...auction,
                current_bid: bidAmount,
                highest_bidder_id: user.uid,
            });

            toast({ title: 'Bid Placed!', description: `You are now the highest bidder.` });
        } catch (e: any) {
            console.error(e);
            toast({ variant: 'destructive', title: 'Bid Failed', description: 'Your bid could not be placed. It might be too low or the auction has ended.' });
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
                <Card className="overflow-hidden">
                    <div className="relative aspect-square">
                         <Image src={auction.product_image} alt={auction.title} fill className="object-cover" />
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
