"use client";

import React, { useMemo, useState } from 'react';
import { useRouter, notFound } from 'next/navigation';
import { useDoc, useFirebase, useMemoFirebase, useCollection, addDocumentNonBlocking } from "@/firebase";
import { doc, collection, query, orderBy, serverTimestamp, updateDoc, increment } from "firebase/firestore";
import { 
    MapPin, 
    ArrowLeft, 
    ShieldCheck, 
    Calendar, 
    CheckCircle2, 
    Heart,
    X,
    Loader2,
    Wifi,
    Wind,
    Car,
    Waves,
    Utensils,
    Clock,
    MessageSquare,
    Send
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { useToast } from '@/hooks/use-toast';
import { VerificationBadge } from '@/components/verification-badge';
import { RelativeTime } from '@/components/relative-time';
import { format } from 'date-fns';
import Image from 'next/image';
import { cn } from '@/lib/utils';

const AMENITY_ICONS: Record<string, any> = {
    'WiFi': Wifi,
    'Air Conditioning': Wind,
    'Parking': Car,
    'Pool': Waves,
    'Gym': ShieldCheck,
    'Breakfast Included': Utensils,
};

/**
 * @fileOverview High-Fidelity Rental Detail Client.
 * HARDENED: Media containers are relative to support Image fill.
 */
export function RentalDetailClient({ params }: { params: { id: string } }) {
    const { id } = params;
    const router = useRouter();
    const { toast } = useToast();
    const { firestore, user } = useFirebase() || {};

    const [commentText, setCommentText] = useState("");
    const [activeImage, setActiveImage] = useState(0);

    const rentalRef = useMemoFirebase(() => (firestore && id ? doc(firestore, 'listings', id) : null), [firestore, id]);
    const { data: rental, isLoading, error } = useDoc<any>(rentalRef);

    const commentsQuery = useMemoFirebase(() => {
        if (!id || !firestore) return null;
        return query(collection(firestore, 'listings', id, 'comments'), orderBy('datePublished', 'asc'));
    }, [firestore, id]);
    const { data: comments } = useCollection<any>(commentsQuery);

    if (isLoading) return <div className="h-screen flex items-center justify-center bg-background"><Loader2 className="animate-spin text-primary h-10 w-10" /></div>;
    if (!rental || error) return notFound();

    const handlePostComment = async () => {
        if (!user || !firestore) return router.push('/login');
        if (!commentText.trim()) return;
        
        try {
            await addDocumentNonBlocking(collection(firestore, 'listings', id, 'comments'), {
                text: commentText,
                userId: user.uid,
                userName: user.displayName || "Member",
                userAvatar: user.photoURL || "",
                datePublished: serverTimestamp(),
            });
            setCommentText("");
            toast({ title: "Transmission Sent! ✨" });
        } catch (e) {
            toast({ variant: 'destructive', title: "Signal Cut" });
        }
    };

    const gallery = rental.images || rental.imageUrls || [];
    const title = rental.title || rental.model;

    return (
        <div className="container max-w-7xl mx-auto py-12 px-4 pb-32 animate-in fade-in duration-700">
            <header className="flex justify-between items-center mb-8">
                <Button variant="ghost" onClick={() => router.back()} className="rounded-full h-12 px-6 gap-2"><ArrowLeft className="h-4 w-4" /> Market Hub</Button>
                <div className="flex gap-2">
                    <Button variant="outline" size="icon" className="rounded-full h-12 w-12 border-primary/20 text-primary"><Heart className="h-5 w-5" /></Button>
                </div>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
                <div className="lg:col-span-8 space-y-12">
                    <div className="space-y-4">
                        <div className="relative aspect-video rounded-[3rem] overflow-hidden shadow-2xl border-4 border-muted/20 bg-muted">
                            <Image src={gallery[activeImage]} alt={title} fill unoptimized className="object-cover" />
                        </div>
                        <ScrollArea className="w-full">
                            <div className="flex gap-4 pb-4">
                                {gallery.map((url: string, i: number) => (
                                    <button 
                                        key={i} 
                                        onClick={() => { (typeof window !== "undefined" && window.navigator?.vibrate ? window.navigator.vibrate(10) : {}); setActiveImage(i); }}
                                        className={cn(
                                            "relative h-24 w-32 rounded-2xl overflow-hidden border-4 transition-all flex-shrink-0",
                                            activeImage === i ? "border-primary scale-105 shadow-lg" : "border-transparent opacity-60"
                                        )}
                                    >
                                        <Image src={url} alt="Property thumbnail" fill unoptimized className="object-cover" />
                                    </button>
                                ))}
                            </div>
                            <ScrollBar orientation="horizontal" />
                        </ScrollArea>
                    </div>

                    <div className="space-y-4">
                        <div className="flex items-center gap-3">
                            <h1 className="text-5xl font-black italic uppercase tracking-tighter leading-none">{title}</h1>
                            <VerificationBadge status={rental.seller?.verifiedStatus} isLarge />
                        </div>
                        <div className="flex items-center gap-2 text-muted-foreground font-bold uppercase tracking-widest text-xs">
                            <MapPin className="h-4 w-4 text-primary" /> {rental.location?.city || rental.seller?.location}
                        </div>
                    </div>
                </div>

                <div className="lg:col-span-4 space-y-8">
                    <Card className="rounded-[3rem] border-none shadow-2xl bg-card overflow-hidden">
                        <CardHeader className="bg-primary p-8 text-white text-center">
                            <h3 className="text-4xl font-black italic tracking-tighter">
                                {rental.currency} {rental.price?.toLocaleString()}
                            </h3>
                            <p className="text-xs font-bold uppercase opacity-60">/{rental.pricingStructure?.replace('per-', '')}</p>
                        </CardHeader>
                        <CardContent className="p-8 space-y-8">
                            <Button className="w-full h-14 rounded-2xl text-lg font-black uppercase italic tracking-widest shadow-xl bg-primary text-white">Reserve Session</Button>
                            <Button variant="outline" className="w-full h-12 rounded-xl font-bold gap-2" onClick={() => router.push(`/messages/${rental.seller?.id}`)}>
                                <MessageSquare className="h-4 w-4" /> Message Landlord
                            </Button>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}