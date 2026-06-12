'use client';

import React, { useMemo, useState } from 'react';
import { useRouter, notFound } from 'next/navigation';
import { useDoc, useFirebase, useMemoFirebase, useCollection } from "@/firebase";
import { doc, collection, query, orderBy, serverTimestamp, updateDoc, Timestamp, increment } from "firebase/firestore";
import { 
    MapPin, 
    ArrowLeft, 
    ShieldCheck, 
    Star, 
    Calendar, 
    CheckCircle2, 
    Zap, 
    MessageSquare, 
    Phone, 
    Wifi, 
    Wind, 
    Car, 
    Waves, 
    Info, 
    Clock, 
    Heart,
    X,
    FileText,
    Utensils,
    Trash2,
    Send,
    Loader2
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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

export default function RentalDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = React.use(params);
    const router = useRouter();
    const { toast } = useToast();
    const { firestore, user } = useFirebase();

    const [commentText, setCommentText] = useState("");
    const [activeImage, setActiveImage] = useState(0);

    // Synchronized to unified 'listings' collection
    const rentalRef = useMemoFirebase(() => (firestore && id ? doc(firestore, 'listings', id) : null), [firestore, id]);
    const { data: rental, isLoading, error } = useDoc<any>(rentalRef);

    const commentsQuery = useMemoFirebase(() => {
        if (!id || !firestore) return null;
        return query(collection(firestore, 'listings', id, 'comments'), orderBy('datePublished', 'asc'));
    }, [firestore, id]);
    const { data: comments } = useCollection<any>(commentsQuery);

    if (isLoading) return <div className="h-screen flex items-center justify-center bg-background"><Loader2 className="animate-spin text-primary" /></div>;
    if (!rental || error) return notFound();

    const handlePostComment = async () => {
        if (!user) return router.push('/login');
        if (!commentText.trim()) return;
        
        try {
            await addDocumentNonBlocking(collection(firestore!, 'listings', id, 'comments'), {
                text: commentText,
                userId: user.uid,
                userName: user.displayName || "Anonymous",
                userAvatar: user.photoURL || "",
                datePublished: serverTimestamp(),
            });
            setCommentText("");
            toast({ title: "Comment posted!" });
        } catch (e) {
            toast({ variant: 'destructive', title: "Error posting comment" });
        }
    };

    const availableDate = rental.availableFromDate?.toDate ? rental.availableFromDate.toDate() : new Date(rental.availableFromDate);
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
                            <Image src={gallery[activeImage]} alt={title} fill sizes="(max-width: 1024px) 100vw, 800px" unoptimized className="object-cover" />
                            <div className="absolute top-6 left-6">
                                <Badge className="bg-primary px-4 py-2 font-black italic uppercase tracking-tighter shadow-xl">
                                    {rental.subCategory?.replace('-', ' ')}
                                </Badge>
                            </div>
                        </div>
                        <ScrollArea className="w-full">
                            <div className="flex gap-4 pb-4">
                                {gallery.map((url: string, i: number) => (
                                    <button 
                                        key={i} 
                                        onClick={() => setActiveImage(i)}
                                        className={cn(
                                            "relative h-24 w-32 rounded-2xl overflow-hidden border-4 transition-all flex-shrink-0",
                                            activeImage === i ? "border-primary scale-105 shadow-lg" : "border-transparent opacity-60 hover:opacity-100"
                                        )}
                                    >
                                        <Image src={url} alt="Property thumbnail" fill sizes="120px" unoptimized className="object-cover" />
                                    </button>
                                ))}
                            </div>
                            <ScrollBar orientation="horizontal" />
                        </ScrollArea>
                    </div>

                    <div className="space-y-8">
                        <div className="space-y-4">
                            <div className="flex items-center gap-3">
                                <h1 className="text-5xl font-black italic uppercase tracking-tighter leading-none">{title}</h1>
                                <VerificationBadge status={rental.seller?.verifiedStatus} isLarge />
                            </div>
                            <div className="flex items-center gap-2 text-muted-foreground font-bold uppercase tracking-widest text-xs">
                                <MapPin className="h-4 w-4 text-primary" /> {rental.location?.city || rental.seller?.location}, {rental.seller?.country}
                            </div>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                            <DetailBox label="Status" value="Available" icon={<CheckCircle2 className="text-green-500" />} />
                            <DetailBox label="From Date" value={format(availableDate, 'MMM dd')} icon={<Calendar className="text-primary" />} />
                            <DetailBox label="Units" value={rental.roomsAvailable} icon={<Home className="text-blue-500" />} />
                            <DetailBox label="Min Stay" value={`${rental.minimumStay} Days`} icon={<Clock className="text-amber-500" />} />
                        </div>

                        <div className="space-y-4">
                            <h3 className="text-xs font-black uppercase tracking-[0.3em] text-muted-foreground">Property Description</h3>
                            <p className="text-lg leading-relaxed text-foreground/80 italic font-medium">"{rental.description}"</p>
                        </div>

                        <div className="space-y-6">
                            <h3 className="text-xs font-black uppercase tracking-[0.3em] text-muted-foreground">Premium Amenities</h3>
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                {rental.amenities?.map((amenity: string) => {
                                    const Icon = AMENITY_ICONS[amenity] || Wifi;
                                    return (
                                        <div key={amenity} className="flex items-center gap-3 p-4 bg-muted/30 rounded-2xl border-2 border-transparent hover:border-primary/20 transition-all">
                                            <div className="h-10 w-10 rounded-xl bg-background flex items-center justify-center shadow-sm text-primary">
                                                <Icon className="h-5 w-5" />
                                            </div>
                                            <span className="text-sm font-bold uppercase tracking-tighter">{amenity}</span>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        <div className="space-y-6">
                            <h3 className="text-xs font-black uppercase tracking-[0.3em] text-muted-foreground">Policies & Rules</h3>
                            <Card className="rounded-[2.5rem] bg-muted/20 border-none p-8 grid sm:grid-cols-2 gap-8">
                                <div className="space-y-4">
                                    <PolicyItem label="Smoking Allowed" status={rental.smokingAllowed} />
                                    <PolicyItem label="Pets Friendly" status={rental.petsAllowed} />
                                    <PolicyItem label="Parties/Events" status={rental.partiesAllowed} />
                                </div>
                                <div className="space-y-4">
                                    <div className="space-y-1">
                                        <p className="text-[10px] font-black uppercase opacity-40">Cancellation Policy</p>
                                        <p className="font-black italic uppercase text-primary">{rental.cancellationPolicy}</p>
                                    </div>
                                    <div className="space-y-1">
                                        <p className="text-[10px] font-black uppercase opacity-40">House Rules</p>
                                        <p className="text-xs font-medium italic">"{rental.houseRules || 'Standard community guidelines apply.'}"</p>
                                    </div>
                                </div>
                            </Card>
                        </div>
                    </div>
                </div>

                <div className="lg:col-span-4 space-y-8">
                    <Card className="rounded-[3rem] border-none shadow-2xl bg-card overflow-hidden sticky top-40">
                        <CardHeader className="bg-primary p-8 text-white text-center">
                            <p className="text-[10px] font-black uppercase tracking-[0.3em] opacity-80 mb-2">Investment Range</p>
                            {rental.hasFixedPrice ? (
                                <div className="flex flex-col">
                                    <h3 className="text-4xl font-black italic tracking-tighter">
                                        {rental.currency} {rental.price.toLocaleString()}
                                    </h3>
                                    <p className="text-xs font-bold uppercase opacity-60">/{rental.pricingStructure?.replace('per-', '')}</p>
                                </div>
                            ) : (
                                <h3 className="text-3xl font-black italic uppercase tracking-tighter">Request Quotation</h3>
                            )}
                        </CardHeader>
                        <CardContent className="p-8 space-y-8">
                            <div className="space-y-4">
                                <div className="flex items-center justify-between text-xs font-black uppercase tracking-widest text-muted-foreground opacity-60">
                                    <span>Check-in: {rental.checkInTime}</span>
                                    <span>Check-out: {rental.checkOutTime}</span>
                                </div>
                                <div className="h-px bg-muted" />
                                <div className="space-y-2">
                                    <p className="text-[10px] font-black uppercase text-primary">Availability Scan</p>
                                    <div className="bg-muted/30 p-4 rounded-2xl border-2 border-dashed flex items-center justify-center gap-3">
                                        <Calendar className="h-5 w-5 text-primary opacity-40" />
                                        <span className="text-sm font-bold">Open for Bookings</span>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-3">
                                {rental.hasFixedPrice ? (
                                    <Button className="w-full h-14 rounded-2xl text-lg font-black uppercase italic tracking-widest shadow-xl">Reserve Session</Button>
                                ) : (
                                    <Button className="w-full h-14 rounded-2xl text-lg font-black uppercase italic tracking-widest shadow-xl">Contact for Quote</Button>
                                )}
                                <Button variant="outline" className="w-full h-12 rounded-xl font-bold gap-2" onClick={() => router.push(`/messages/${rental.seller?.id}`)}>
                                    <MessageSquare className="h-4 w-4" /> Message Landlord
                                </Button>
                            </div>

                            <div className="pt-6 border-t border-dashed">
                                <div className="flex items-center gap-4">
                                    <Avatar className="h-14 w-14 border-4 border-background shadow-lg">
                                        <AvatarImage src={rental.seller?.avatarUrl} />
                                        <AvatarFallback>{rental.seller?.displayName?.[0]}</AvatarFallback>
                                    </Avatar>
                                    <div className="flex-1">
                                        <p className="font-black italic uppercase tracking-tighter text-lg leading-none">{rental.seller?.displayName}</p>
                                        <div className="flex items-center gap-2 mt-1">
                                            <Star className="h-3 w-3 text-yellow-500 fill-current" />
                                            <span className="text-[10px] font-black uppercase">{rental.seller?.averageRating} Landlord Score</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>

            <div className="mt-24 space-y-12 max-w-4xl">
                <h3 className="text-3xl font-black italic uppercase tracking-tighter">Inquiry <span className="text-primary">Portal</span></h3>
                <div className="space-y-6">
                    {comments?.map((c: any) => (
                        <div key={c.id} className="flex gap-4">
                            <Avatar className="h-10 w-10 border shadow-sm">
                                <AvatarImage src={c.userAvatar} />
                                <AvatarFallback>{c.userName?.[0]}</AvatarFallback>
                            </Avatar>
                            <div className="flex-1 space-y-1">
                                <div className="flex items-center justify-between">
                                    <p className="text-sm font-bold">{c.userName}</p>
                                    <span className="text-[10px] font-black uppercase opacity-30">
                                      {c.datePublished?.toDate ? <RelativeTime date={c.datePublished.toDate()} /> : 'Now'}
                                    </span>
                                </div>
                                <p className="text-sm p-4 rounded-2xl rounded-tl-none bg-muted/40 font-medium italic">"{c.text}"</p>
                            </div>
                        </div>
                    ))}
                    <div className="pt-8 flex gap-3">
                         <Input 
                            placeholder="Ask about availability or pricing..." 
                            value={commentText}
                            onChange={e => setCommentText(e.target.value)}
                            className="h-14 rounded-full border-none bg-muted shadow-inner px-8" 
                        />
                         <Button size="icon" className="h-14 w-14 rounded-full shadow-xl shrink-0" onClick={handlePostComment}><Send className="h-6 w-6" /></Button>
                    </div>
                </div>
            </div>
        </div>
    );
}

function DetailBox({ label, value, icon }: any) {
    return (
        <div className="bg-background border p-4 rounded-[2rem] shadow-sm text-center flex flex-col items-center gap-1.5 transition-transform hover:scale-105">
            <div className="h-8 w-8 rounded-xl bg-muted/50 flex items-center justify-center mb-1">
                {icon}
            </div>
            <p className="text-[9px] font-black uppercase text-muted-foreground leading-none">{label}</p>
            <p className="text-xs font-black tracking-tight">{value}</p>
        </div>
    );
}

function PolicyItem({ label, status }: { label: string, status: boolean }) {
    return (
        <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-muted-foreground">{label}</span>
            <Badge variant={status ? 'default' : 'outline'} className={cn(
                "rounded-full text-[8px] font-black uppercase h-5",
                status ? "bg-green-600" : "opacity-40"
            )}>
                {status ? 'YES' : 'NO'}
            </Badge>
        </div>
    );
}
