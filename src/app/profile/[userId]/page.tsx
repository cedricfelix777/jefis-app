
'use client';

import React, { useMemo } from 'react';
import { notFound, useRouter } from 'next/navigation';
import { collection, doc, query, where, orderBy } from 'firebase/firestore';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Edit, UserPlus, MessageCircle, ShoppingBag, Star, Clock, MapPin, Calendar } from 'lucide-react';
import { ProductCard } from '@/components/product-card';
import type { Product, Review, Seller } from '@/lib/data';
import { VerificationBadge } from '@/components/verification-badge';
import { useCollection, useDoc, useFirebase, useMemoFirebase } from '@/firebase';
import { formatDistanceToNow, format } from 'date-fns';
import { cn } from "@/lib/utils";

export default function ProfilePage({ params }: { params: Promise<{ userId: string }> }) {
    const { userId } = React.use(params);
    const { firestore, user: currentUser } = useFirebase();
    const router = useRouter();

    const userDocRef = useMemoFirebase(() => (firestore && userId ? doc(firestore, 'users', userId) : null), [firestore, userId]);
    const sellerDocRef = useMemoFirebase(() => (firestore && userId ? doc(firestore, 'sellers', userId) : null), [firestore, userId]);

    const { data: userProfile, isLoading: isUserLoading } = useDoc<any>(userDocRef);
    const { data: dbSeller } = useDoc<Seller>(sellerDocRef);

    const profile = useMemo(() => ({
        id: userId,
        displayName: userProfile?.displayName || dbSeller?.displayName || 'Merchant',
        avatarUrl: userProfile?.profilePictureUrl || dbSeller?.avatarUrl,
        verifiedStatus: dbSeller?.verifiedStatus || false,
        rating: dbSeller?.averageRating || 0,
        totalSales: dbSeller?.totalSales || 0,
        reviewCount: dbSeller?.reviewCount || 0,
        city: userProfile?.city || dbSeller?.location || 'Unknown City',
        joinedAt: userProfile?.createdAt?.toDate ? userProfile.createdAt.toDate() : (dbSeller?.joinedAt ? new Date(dbSeller.joinedAt) : null),
    }), [userId, userProfile, dbSeller]);

    const listingsQuery = useMemoFirebase(() => {
        if (!firestore || !userId) return null;
        return query(collection(firestore, 'phoneListings'), where('userId', '==', userId));
    }, [firestore, userId]);
    const { data: listings, isLoading: areListingsLoading } = useCollection<Product>(listingsQuery);

    const reviewsQuery = useMemoFirebase(() => {
        if (!firestore || !userId) return null;
        return query(collection(firestore, 'sellers', userId, 'reviews'), orderBy('timestamp', 'desc'));
    }, [firestore, userId]);
    const { data: reviews } = useCollection<Review>(reviewsQuery);

    if (isUserLoading || areListingsLoading) return <div className="h-screen flex items-center justify-center"><Loader2 className="animate-spin text-primary" /></div>;
    if (!userProfile && !dbSeller) return notFound();

    return (
        <div className="container max-w-4xl mx-auto py-12 px-4 pb-24 space-y-12 animate-in fade-in duration-700">
            <Card className="rounded-[3rem] border-none shadow-2xl bg-gradient-to-br from-background to-primary/5 overflow-hidden">
                <CardHeader className="p-10 flex flex-col md:flex-row items-center gap-8">
                    <Avatar className="h-32 w-32 border-4 border-background shadow-xl">
                        <AvatarImage src={profile.avatarUrl} />
                        <AvatarFallback className="text-3xl font-black italic">{profile.displayName[0]}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 text-center md:text-left space-y-4">
                        <div>
                            <h1 className="text-5xl font-black italic uppercase tracking-tighter mb-2">{profile.displayName}</h1>
                            <div className="flex items-center justify-center md:justify-start gap-2">
                                <VerificationBadge status={profile.verifiedStatus} isLarge />
                                <Badge variant="outline" className="rounded-full gap-1 border-primary/20">
                                    <MapPin className="h-3 w-3" /> {profile.city}
                                </Badge>
                            </div>
                        </div>
                        <div className="flex flex-wrap justify-center md:justify-start gap-4">
                            <StatBadge icon={<Star className="fill-yellow-500 text-yellow-500" />} label="Rating" value={`${profile.rating} (${profile.reviewCount})`} />
                            <StatBadge icon={<ShoppingBag className="text-blue-500" />} label="Sales" value={profile.totalSales} />
                            <StatBadge icon={<Clock className="text-muted-foreground" />} label="Member Since" value={profile.joinedAt ? format(profile.joinedAt, 'MMM yyyy') : 'Recently'} />
                        </div>
                    </div>
                    <div className="flex gap-3">
                        {currentUser?.uid === userId ? (
                            <Button className="rounded-2xl h-14 px-8 font-black uppercase tracking-tighter gap-2 shadow-xl" onClick={() => router.push('/profile/edit')}><Edit className="h-5 w-5" /> Edit Vibe</Button>
                        ) : (
                            <>
                                <Button variant="outline" className="rounded-2xl h-14 w-14 p-0 border-2 border-primary/20"><UserPlus className="h-6 w-6" /></Button>
                                <Button className="rounded-2xl h-14 px-8 font-black uppercase tracking-tighter gap-2 shadow-xl" onClick={() => router.push(`/messages/${userId}`)}><MessageCircle className="h-6 w-6" /> Chat</Button>
                            </>
                        )}
                    </div>
                </CardHeader>
            </Card>

            <Tabs defaultValue="listings" className="w-full">
                <TabsList className="grid w-full grid-cols-2 max-w-sm mx-auto mb-10 h-14 rounded-full bg-muted/50 p-1">
                    <TabsTrigger value="listings" className="rounded-full font-black uppercase tracking-tighter">Listings ({listings?.length || 0})</TabsTrigger>
                    <TabsTrigger value="reviews" className="rounded-full font-black uppercase tracking-tighter">Reviews ({reviews?.length || 0})</TabsTrigger>
                </TabsList>
                
                <TabsContent value="listings">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                        {listings?.map(l => <ProductCard key={l.id} product={l} />)}
                        {(!listings || listings.length === 0) && <div className="col-span-full py-24 text-center italic opacity-30 font-bold">No active business listings yet.</div>}
                    </div>
                </TabsContent>

                <TabsContent value="reviews" className="space-y-6">
                    {reviews?.map(r => (
                        <Card key={r.id} className="rounded-3xl border-none shadow-lg bg-card p-8 group">
                            <div className="flex justify-between items-start mb-4">
                                <div className="flex items-center gap-4">
                                    <div className="h-10 w-10 bg-primary/10 rounded-full flex items-center justify-center font-black text-primary uppercase">{r.buyerName[0]}</div>
                                    <div>
                                        <p className="font-black italic uppercase tracking-tighter">{r.buyerName}</p>
                                        <div className="flex gap-0.5">
                                            {[...Array(5)].map((_, i) => <Star key={i} className={cn("h-3 w-3", i < r.rating ? "fill-yellow-500 text-yellow-500" : "text-muted opacity-20")} />)}
                                        </div>
                                    </div>
                                </div>
                                <span className="text-[10px] font-black uppercase opacity-30">{r.timestamp?.toDate ? formatDistanceToNow(r.timestamp.toDate(), { addSuffix: true }) : 'Recently'}</span>
                            </div>
                            <p className="text-sm font-medium italic opacity-80 leading-relaxed">"{r.text}"</p>
                        </Card>
                    ))}
                    {(!reviews || reviews.length === 0) && <div className="py-24 text-center italic opacity-30 font-bold">No community reviews yet.</div>}
                </TabsContent>
            </Tabs>
        </div>
    );
}

function StatBadge({ icon, label, value }: any) {
    return (
        <div className="bg-background/80 backdrop-blur border border-white/50 px-4 py-2 rounded-2xl shadow-sm flex items-center gap-3">
            <div className="h-8 w-8 rounded-xl bg-muted/50 flex items-center justify-center">{icon}</div>
            <div>
                <p className="text-[8px] font-black uppercase text-muted-foreground leading-none mb-0.5">{label}</p>
                <p className="text-sm font-black tracking-tight">{value}</p>
            </div>
        </div>
    )
}

function Badge({ children, variant, className }: { children: React.ReactNode, variant?: any, className?: string }) {
    return (
        <div className={cn(
            "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors",
            variant === 'outline' ? 'text-foreground' : 'bg-primary text-primary-foreground',
            className
        )}>
            {children}
        </div>
    );
}

function Loader2({ className }: any) {
    return <svg className={cn("animate-spin h-8 w-8 text-primary", className)} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
}
