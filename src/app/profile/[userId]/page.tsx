'use client';

import React, { useMemo } from 'react';
import { notFound, useRouter } from 'next/navigation';
import { collection, doc, query, where, serverTimestamp, orderBy } from 'firebase/firestore';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Edit, UserPlus, Check, MessageCircle, ShieldAlert, Clock, Star, ShoppingBag, Loader2 } from 'lucide-react';
import { ProductCard } from '@/components/product-card';
import type { Product, Review } from '@/lib/data';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { deleteDocumentNonBlocking, setDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { Badge } from '@/components/ui/badge';
import { VerificationBadge } from '@/components/verification-badge';
import { useCollection, useDoc, useFirebase, useMemoFirebase } from '@/firebase';
import { formatDistanceToNow, format } from 'date-fns';

type AccountType = 'person' | 'company' | 'shop';

type UserProfile = {
    id: string;
    display_name?: string;
    displayName?: string;
    email: string;
    bio_snippet?: string;
    emoji_status?: string;
    vibeStatus?: string;
    city?: string;
    profilePictureUrl?: string;
    createdAt?: any;
    accountType?: AccountType;
    verificationStatus?: 'verified' | 'new' | 'unverified';
    is_private?: boolean;
    rating?: number;
    totalSales?: number;
    reviewCount?: number;
    privacy_settings?: {
        show_birthday?: boolean;
        show_location?: boolean;
        show_status?: boolean;
    };
};

export default function ProfilePage({ params }: { params: Promise<{ userId: string }> }) {
    const { userId } = React.use(params);
    const { firestore, user: currentUser } = useFirebase();
    const { toast } = useToast();
    const router = useRouter();

    const userDocRef = useMemoFirebase(() => {
        if (!firestore || !userId) return null;
        return doc(firestore, 'users', userId);
    }, [firestore, userId]);

    const { data: profile, isLoading: isProfileLoading, error: profileError } = useDoc<UserProfile>(userDocRef);

    const followersRef = useMemoFirebase(() => {
        if (!firestore || !userId) return null;
        return collection(firestore, 'users', userId, 'followers');
    }, [firestore, userId]);
    const { data: followers } = useCollection(followersRef);
    
    const isFollowing = useMemo(() => followers?.some(f => f.id === currentUser?.uid), [followers, currentUser?.uid]);

    const isOwnProfile = currentUser?.uid === userId;
    const isLocked = profile?.is_private && !isFollowing && !isOwnProfile;

    const listingsQuery = useMemoFirebase(() => {
        if (!firestore || !userId || isLocked) return null;
        return query(collection(firestore, 'phoneListings'), where('userId', '==', userId));
    }, [firestore, userId, isLocked]);

    const { data: listings, isLoading: areListingsLoading } = useCollection<Product>(listingsQuery);

    const reviewsQuery = useMemoFirebase(() => {
        if (!firestore || !userId || isLocked) return null;
        return query(collection(firestore, 'sellers', userId, 'reviews'), orderBy('timestamp', 'desc'));
    }, [firestore, userId, isLocked]);

    const { data: reviews } = useCollection<Review>(reviewsQuery);

    useEffect(() => {
        if (!isProfileLoading && !profile && !profileError) notFound();
    }, [isProfileLoading, profile, profileError]);

    const handleFollowToggle = async () => {
        if (!currentUser) return router.push('/login');
        const followDocRef = doc(firestore!, 'users', userId, 'followers', currentUser.uid);
        const myFollowingRef = doc(firestore!, 'users', currentUser.uid, 'following', userId);

        if (isFollowing) {
            deleteDocumentNonBlocking(followDocRef);
            deleteDocumentNonBlocking(myFollowingRef);
            toast({ title: "Unfollowed" });
        } else {
            setDocumentNonBlocking(followDocRef, { timestamp: serverTimestamp() }, {});
            setDocumentNonBlocking(myFollowingRef, { timestamp: serverTimestamp() }, {});
            toast({ title: "Followed! 🌿" });
        }
    };

    if (isProfileLoading) return <div className="h-screen flex items-center justify-center"><Loader2 className="animate-spin text-primary" /></div>;
    if (!profile) return notFound();

    const displayName = profile.displayName || profile.display_name || 'User';

    if (isLocked) {
        return (
            <div className="container max-w-2xl mx-auto py-24 px-4 text-center space-y-8 animate-in fade-in duration-700">
                <Avatar className="h-32 w-32 mx-auto border-4 border-primary/10 shadow-2xl">
                    <AvatarImage src={profile.profilePictureUrl} />
                    <AvatarFallback className="text-4xl font-black italic">{displayName.charAt(0)}</AvatarFallback>
                </Avatar>
                <div>
                    <h1 className="text-4xl font-black italic uppercase tracking-tighter mb-2">{displayName}</h1>
                    <VerificationBadge status={profile.verificationStatus} />
                </div>
                <Card className="bg-muted/30 p-10 rounded-[2.5rem] border-2 border-dashed border-primary/20 space-y-6">
                    <ShieldAlert className="h-16 w-16 text-primary mx-auto" />
                    <h2 className="text-2xl font-bold uppercase tracking-tight">This Profile is Locked</h2>
                    <p className="text-muted-foreground text-sm max-w-sm mx-auto">Follow to unlock business listings and reviews.</p>
                    <Button onClick={handleFollowToggle} className="rounded-full px-12 h-14 text-lg shadow-xl shadow-primary/20 gap-3 group"><UserPlus className="h-5 w-5 transition-transform group-hover:scale-110" /> Follow to Unlock</Button>
                </Card>
            </div>
        );
    }

    return (
        <div className="container max-w-4xl mx-auto py-8 px-4 pb-24 space-y-8">
            <Card className="overflow-hidden border-none shadow-2xl rounded-[2.5rem] bg-gradient-to-br from-background to-primary/5">
                <CardHeader className="flex flex-col md:flex-row items-center gap-8 p-10">
                    <Avatar className="h-28 w-28 border-4 border-background shadow-xl">
                        <AvatarImage src={profile.profilePictureUrl} />
                        <AvatarFallback className="text-3xl font-black italic">{displayName.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 text-center md:text-left space-y-3">
                        <div className="flex flex-col md:flex-row md:items-center gap-3">
                            <h1 className="text-4xl font-black italic uppercase tracking-tighter">{displayName}</h1>
                            <div className="flex justify-center md:justify-start gap-2">
                                <VerificationBadge status={profile.verificationStatus} />
                                {profile.privacy_settings?.show_status && profile.emoji_status && (
                                    <Badge variant="secondary" className="rounded-full px-3 py-1 gap-1.5 shadow-sm border-primary/10">
                                        <span className="text-lg leading-none">{profile.emoji_status}</span>
                                        <span className="font-bold text-[10px] uppercase tracking-wider">{profile.vibeStatus}</span>
                                    </Badge>
                                )}
                            </div>
                        </div>
                        
                        <div className="flex flex-wrap justify-center md:justify-start gap-3 pt-1">
                            <div className="flex items-center gap-1.5 bg-yellow-500/10 px-3 py-1 rounded-full border border-yellow-500/20">
                                <Star className="h-3 w-3 text-yellow-600 fill-current" />
                                <span className="text-xs font-black text-yellow-700">{profile.rating || 'No Rating'}</span>
                                <span className="text-[10px] text-yellow-600/70 font-bold">({profile.reviewCount || 0} reviews)</span>
                            </div>
                            <div className="flex items-center gap-1.5 bg-blue-500/10 px-3 py-1 rounded-full border border-blue-500/20">
                                <ShoppingBag className="h-3 w-3 text-blue-600" />
                                <span className="text-xs font-black text-blue-700">{profile.totalSales || 0} Sales</span>
                            </div>
                            <div className="flex items-center gap-1.5 bg-muted px-3 py-1 rounded-full">
                                <Clock className="h-3 w-3 text-muted-foreground" />
                                <span className="text-[10px] font-black uppercase text-muted-foreground">Joined {profile.createdAt?.toDate ? format(profile.createdAt.toDate(), 'MMM yyyy') : 'Recently'}</span>
                            </div>
                        </div>
                    </div>
                    <div className="flex gap-2">
                        {isOwnProfile ? (
                            <Button onClick={() => router.push('/profile/edit')} className="rounded-full shadow-lg h-12 px-6 gap-2"><Edit className="h-4 w-4" /> Edit Vibe</Button>
                        ) : (
                            <>
                                <Button variant={isFollowing ? "default" : "outline"} onClick={handleFollowToggle} className="rounded-full h-12 w-12 shadow-md">{isFollowing ? <Check className="h-5 w-5" /> : <UserPlus className="h-5 w-5" />}</Button>
                                <Button onClick={() => router.push(`/messages/${[currentUser?.uid, userId].sort().join('_')}`)} className="rounded-full h-12 w-12 shadow-lg bg-primary text-primary-foreground"><MessageCircle className="h-5 w-5" /></Button>
                            </>
                        )}
                    </div>
                </CardHeader>
            </Card>

            <Tabs defaultValue="listings" className="w-full">
                <TabsList className="grid w-full grid-cols-2 max-w-sm mx-auto mb-10 bg-muted/50 rounded-full h-14 p-1.5">
                    <TabsTrigger value="listings" className="rounded-full font-black uppercase italic tracking-tighter">Listings ({listings?.length || 0})</TabsTrigger>
                    <TabsTrigger value="reviews" className="rounded-full font-black uppercase italic tracking-tighter">Reviews ({reviews?.length || 0})</TabsTrigger>
                </TabsList>
                
                <TabsContent value="listings">
                    {areListingsLoading ? (
                        <div className="grid sm:grid-cols-2 gap-8">{[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-72 w-full rounded-[2rem]" />)}</div>
                    ) : listings?.length ? (
                        <div className="grid sm:grid-cols-2 gap-8">{listings.map(listing => <ProductCard key={listing.id} product={listing} />)}</div>
                    ) : (
                        <div className="text-center py-24 bg-muted/20 rounded-[3rem] border-4 border-dashed border-primary/5">
                            <Clock className="h-16 w-16 mx-auto mb-4 opacity-10 text-primary" />
                            <p className="text-muted-foreground font-bold italic">No active listings.</p>
                        </div>
                    )}
                </TabsContent>

                <TabsContent value="reviews">
                    <div className="space-y-6 max-w-2xl mx-auto">
                        {reviews?.length ? reviews.map(review => (
                            <Card key={review.id} className="rounded-3xl border-none shadow-md overflow-hidden bg-card">
                                <CardContent className="p-6">
                                    <div className="flex justify-between items-start mb-4">
                                        <div className="flex items-center gap-3">
                                            <div className="h-10 w-10 bg-primary/5 rounded-full flex items-center justify-center font-black text-primary uppercase">{review.buyerName[0]}</div>
                                            <div>
                                                <p className="font-bold text-sm">{review.buyerName}</p>
                                                <div className="flex gap-0.5">
                                                    {[...Array(5)].map((_, i) => (
                                                        <Star key={i} className={cn("h-3 w-3", i < review.rating ? "text-yellow-500 fill-current" : "text-muted opacity-30")} />
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                        <span className="text-[10px] font-black uppercase opacity-40">{review.timestamp ? formatDistanceToNow(new Date(review.timestamp), { addSuffix: true }) : ''}</span>
                                    </div>
                                    <p className="text-sm leading-relaxed text-foreground/80 font-medium italic">"{review.text}"</p>
                                </CardContent>
                            </Card>
                        )) : (
                            <div className="text-center py-24 bg-muted/20 rounded-[3rem] border-4 border-dashed border-primary/5">
                                <p className="text-muted-foreground font-bold italic">No reviews yet for this seller.</p>
                            </div>
                        )}
                    </div>
                </TabsContent>
            </Tabs>
        </div>
    );
}
