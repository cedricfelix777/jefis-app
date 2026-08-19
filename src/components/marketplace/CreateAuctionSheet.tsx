'use client';

import React, { useState } from 'react';
import { useFirebase } from '@/firebase';
import { ref, set, serverTimestamp as rtdbTimestamp } from 'firebase/database';
import { 
    Dialog, 
    DialogContent, 
    DialogHeader, 
    DialogTitle, 
    DialogDescription, 
    DialogFooter,
    DialogClose
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { Gavel, Zap, Loader2, ShieldCheck } from 'lucide-react';
import { audioManager } from '@/lib/audio-manager';

interface CreateAuctionSheetProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
}

/**
 * @fileOverview High-Fidelity Auction Creation Sheet.
 * Establishes real-time bidding coordinates in RTDB.
 */
export function CreateAuctionSheet({ isOpen, onOpenChange }: CreateAuctionSheetProps) {
    const { database, user } = useFirebase() || {};
    const { toast } = useToast();
    const router = useRouter();
    const [isSaving, setIsSaving] = useState(false);
    const [visibility, setVisibility] = useState('public');

    const handleCreate = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!user || !database) return;

        setIsSaving(true);
        audioManager.vibrate(50);
        const formData = new FormData(e.currentTarget);
        const auctionId = Math.random().toString(36).substring(7);

        try {
            const auctionRef = ref(database, `auctions/${auctionId}`);
            const durationMinutes = 30; // Default session length
            
            await set(auctionRef, {
                id: auctionId,
                title: formData.get('title'),
                startPrice: Number(formData.get('startPrice')),
                currentBid: Number(formData.get('startPrice')),
                bidIncrement: Number(formData.get('increment')),
                visibility,
                hostId: user.uid,
                hostName: user.displayName || "Member",
                hostAvatar: user.photoURL || "",
                status: 'active',
                timerEnd: Date.now() + (durationMinutes * 60 * 1000),
                createdAt: rtdbTimestamp(),
            });

            toast({ title: "Auction Node Deployed! 🎙️✨" });
            onOpenChange(false);
            
            // Route to the marketplace with the auction signal active
            router.push(`/?tab=market&auctionId=${auctionId}`);
        } catch (error) {
            console.error("Auction deployment failure:", error);
            toast({ variant: 'destructive', title: "Signal Error", description: "Could not establish auction node." });
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent className="rounded-[2.5rem] border-none shadow-2xl p-0 overflow-hidden bg-card max-w-md z-[5001]">
                <form onSubmit={handleCreate}>
                    <DialogHeader className="bg-[#D9480F] p-8 text-white text-center space-y-2">
                        <Gavel className="mx-auto h-12 w-12 mb-2 animate-pulse" />
                        <DialogTitle className="text-3xl font-black italic uppercase tracking-tighter leading-none text-white">Auction Setup</DialogTitle>
                        <DialogDescription className="text-white/80 font-medium italic">Broadcast high-velocity commerce.</DialogDescription>
                    </DialogHeader>
                    
                    <div className="p-8 space-y-6">
                        <div className="space-y-2">
                            <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Asset Headline</Label>
                            <Input name="title" placeholder="e.g. Rare Tech Sample" required className="h-14 rounded-2xl bg-muted/40 border-none shadow-inner font-bold px-6" />
                        </div>
                        
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Start Price (TZS)</Label>
                                <Input name="startPrice" type="number" defaultValue="10000" required className="h-12 rounded-xl bg-muted/40 border-none font-bold text-primary" />
                            </div>
                            <div className="space-y-2">
                                <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Min. Step</Label>
                                <Input name="increment" type="number" defaultValue="1000" required className="h-12 rounded-xl bg-muted/40 border-none font-bold text-primary" />
                            </div>
                        </div>

                        <div className="flex items-center justify-between p-5 bg-muted/20 rounded-[1.8rem] border-2 border-dashed border-primary/10">
                            <div className="space-y-0.5">
                                <p className="text-sm font-black italic uppercase tracking-tighter">Public Discovery</p>
                                <p className="text-[10px] opacity-60 uppercase font-black">Visible in marketplace</p>
                            </div>
                            <Switch checked={visibility === 'public'} onCheckedChange={(v) => setVisibility(v ? 'public' : 'private')} />
                        </div>
                    </div>

                    <DialogFooter className="p-8 pt-0">
                        <Button type="submit" disabled={isSaving} className="w-full h-16 rounded-2xl font-black uppercase italic tracking-widest bg-[#D9480F] text-white shadow-xl shadow-primary/20">
                            {isSaving ? <Loader2 className="animate-spin" /> : <><Zap className="mr-2 h-5 w-5 fill-current" /> Deploy Auction</>}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
