'use client';

import React, { useMemo } from 'react';
import { useParams, notFound, useRouter } from 'next/navigation';
import { collection, doc, query, where, serverTimestamp } from 'firebase/firestore';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Edit, UserPlus, Check, MessageCircle, User as UserIcon, Building, Lock, ShieldAlert, MapPin, Sparkles } from 'lucide-react';
import { ProductCard } from '@/components/product-card';
import type { Product } from '@/lib/data';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { deleteDocumentNonBlocking, setDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { Badge } from '@/components/ui/badge';
import { VerificationBadge } from '@/components/verification-badge';
import { UserActionsMenu } from '@/components/user-actions-menu';
import { useCollection, useDoc, useFirebase, useMemoFirebase } from '@/firebase';

type AccountType = 'person' | 'company' | 'shop';

type UserProfile = {
    id: string;
    display_name: string;
    email: string;
    bio_snippet: string;
    emoji_status?: string;
    vibeStatus?: string;
    hometown?: string;
    city?: string;
    birth_date?: string;
    profilePictureUrl?: string;
    createdAt: string;
    accountType?: AccountType;
    verificationStatus?: 'verified' | 'new' | 'unverified';
    is_private?: boolean;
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

    const { data: profile, isLoading: isProfileLoading } = useDoc<UserProfile>(userDocRef);

    const followersRef = useMemoFirebase(() => {
        if (!firestore || !userId) return null;
        return collection(firestore, 'users', userId, 'followers');
    }, [firestore, userId]);
    const { data: followers } = useCollection(followersRef);
    
    const isFollowing = useMemo(() => {
        return followers?.some(f => f.id === currentUser?.uid);
    }, [followers, currentUser?.uid]);

    const isOwnProfile = currentUser?.uid === userId;
    // Check privacy settings: is_private means only followers can see full details
    const isLocked = profile?.is_private && !isFollowing && !isOwnProfile;

    const listingsQuery = useMemoFirebase(() => {
        if (!firestore || !userId || isLocked) return null;
        return query(collection(firestore, 'phoneListings'), where('userId', '==', userId));
    }, [firestore, userId, isLocked]);

    const { data: listings, isLoading: areListingsLoading } = useCollection<Product>(listingsQuery);

    if (!isProfileLoading && !profile) notFound();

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

    if (isLocked) {
        return (
            <div className="container max-w-2xl mx-auto py-24 px-4 text-center space-y-8 animate-in fade-in duration-700">
                <div className="relative inline-block">
                    <Avatar className="h-32 w-32 mx-auto border-4 border-primary/10 shadow-2xl">
                        <AvatarImage src={profile?.profilePictureUrl} />
                        <AvatarFallback className="text-4xl font-black italic">{profile?.display_name?.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div className="absolute -bottom-2 -right-2 bg-background p-2 rounded-full shadow-lg border-2 border-primary/20">
                        <Lock className="h-6 w-6 text-primary" />
                    </div>
                </div>
                
                <div>
                    <h1 className="text-4xl font-black italic uppercase tracking-tighter mb-2">{profile?.display_name}</h1>
                    <VerificationBadge status={profile?.verificationStatus} />
                </div>

                <Card className="bg-muted/30 p-10 rounded-[2.5rem] border-2 border-dashed border-primary/20 space-y-6">
                    <div className="h-16 w-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
                        <ShieldAlert className="h-8 w-8 text-primary" />
                    </div>
                    <div>
                        <h2 className="text-2xl font-bold uppercase tracking-tight">This Profile is Locked</h2>
                        <p className="text-muted-foreground text-sm max-w-sm mx-auto mt-2 leading-relaxed">
                            Follow {profile?.display_name} to see their friendly bio, location, and latest business listings.
                        </p>
                    </div>
                    <Button onClick={handleFollowToggle} className="rounded-full px-12 h-14 text-lg shadow-xl shadow-primary/20 gap-3 group">
                        <UserPlus className="h-5 w-5 transition-transform group-hover:scale-110" /> 
                        Follow to Unlock
                    </Button>
                </Card>
            </div>
        );
    }

    return (
        <div className="container max-w-4xl mx-auto py-8 px-4 pb-24 space-y-8">
            <Card className="overflow-hidden border-none shadow-2xl rounded-[2.5rem] bg-gradient-to-br from-background to-primary/5">
                <CardHeader className="flex flex-col md:flex-row items-center gap-8 p-10">
                    <Avatar className="h-28 w-28 border-4 border-background shadow-xl">
                        <AvatarImage src={profile?.profilePictureUrl} />
                        <AvatarFallback className="text-3xl font-black italic">{profile?.display_name?.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 text-center md:text-left space-y-3">
                        <div className="flex flex-col md:flex-row md:items-center gap-3">
                            <h1 className="text-4xl font-black italic uppercase tracking-tighter">{profile?.display_name}</h1>
                            <div className="flex justify-center md:justify-start gap-2">
                                <VerificationBadge status={profile?.verificationStatus} />
                                {profile?.privacy_settings?.show_status && profile.emoji_status && (
                                    <Badge variant="secondary" className="rounded-full px-3 py-1 gap-1.5 shadow-sm border-primary/10">
                                        <span className="text-lg leading-none">{profile.emoji_status}</span>
                                        <span className="font-bold text-[10px] uppercase tracking-wider">{profile.vibeStatus}</span>
                                    </Badge>
                                )}
                            </div>
                        </div>
                        <div className="flex flex-wrap justify-center md:justify-start gap-4 text-xs font-black uppercase tracking-widest text-muted-foreground/80">
                            {profile?.privacy_settings?.show_location && profile.city && (
                                <span className="flex items-center gap-1.5 bg-background/50 px-3 py-1 rounded-full"><MapPin className="h-3 w-3 text-primary"/> {profile.city}</span>
                            )}
                            {profile?.privacy_settings?.show_location && profile.hometown && (
                                <span className="flex items-center gap-1.5 bg-background/50 px-3 py-1 rounded-full"><Building className="h-3 w-3 text-primary"/> From {profile.hometown}</span>
                            )}
                            {profile?.privacy_settings?.show_birthday && profile.birth_date && (
                                <span className="flex items-center gap-1.5 bg-background/50 px-3 py-1 rounded-full"><Sparkles className="h-3 w-3 text-primary"/> Born {profile.birth_date}</span>
                            )}
                        </div>
                    </div>
                    <div className="flex gap-2">
                        {isOwnProfile ? (
                            <Button onClick={() => router.push('/profile/edit')} className="rounded-full shadow-lg h-12 px-6 gap-2">
                                <Edit className="h-4 w-4" /> Edit Vibe
                            </Button>
                        ) : (
                            <>
                                <Button variant={isFollowing ? "default" : "outline"} onClick={handleFollowToggle} className="rounded-full h-12 w-12 shadow-md">
                                    {isFollowing ? <Check className="h-5 w-5" /> : <UserPlus className="h-5 w-5" />}
                                </Button>
                                <Button onClick={() => router.push(`/messages/${[currentUser?.uid, userId].sort().join('_')}`)} className="rounded-full h-12 w-12 shadow-lg bg-primary text-primary-foreground">
                                    <MessageCircle className="h-5 w-5" />
                                </Button>
                            </>
                        )}
                        <UserActionsMenu reportedUserId={userId} />
                    </div>
                </CardHeader>
                <CardContent className="px-10 pb-10">
                    <p className="text-xl leading-relaxed text-foreground/90 font-medium italic">"{profile?.bio_snippet || "Exploring Simu Ze2! 🌿"}"</p>
                </CardContent>
            </Card>

            <Tabs defaultValue="listings" className="w-full">
                <TabsList className="grid w-full grid-cols-2 max-w-sm mx-auto mb-10 bg-muted/50 rounded-full h-14 p-1.5">
                    <TabsTrigger value="listings" className="rounded-full data-[state=active]:shadow-xl font-black uppercase italic tracking-tighter">Listings</TabsTrigger>
                    <TabsTrigger value="saved" disabled={!isOwnProfile} className="rounded-full data-[state=active]:shadow-xl font-black uppercase italic tracking-tighter">Saved</TabsTrigger>
                </TabsList>
                <TabsContent value="listings" className="space-y-6">
                    {areListingsLoading ? (
                        <div className="grid sm:grid-cols-2 gap-8">
                            {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-72 w-full rounded-[2rem]" />)}
                        </div>
                    ) : listings?.length ? (
                        <div className="grid sm:grid-cols-2 gap-8">
                            {listings.map(listing => <ProductCard key={listing.id} product={listing} />)}
                        </div>
                    ) : (
                        <div className="text-center py-24 bg-muted/20 rounded-[3rem] border-4 border-dashed border-primary/5">
                            <Lock className="h-16 w-16 mx-auto mb-4 opacity-10 text-primary" />
                            <p className="text-muted-foreground font-bold italic">No business listings shared yet.</p>
                        </div>
                    )}
                </TabsContent>
            </Tabs>
        </div>
    );
}