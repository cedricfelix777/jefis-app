
'use client';

import React, { useMemo } from 'react';
import { useParams, notFound, useRouter } from 'next/navigation';
import { collection, doc, query, where, serverTimestamp } from 'firebase/firestore';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Edit, Grid, UserPlus, Check, MessageCircle, User as UserIcon, Building, Store, Bookmark, Lock, ShieldAlert } from 'lucide-react';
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
    displayName: string;
    email: string;
    bio: string;
    vibeStatus?: string;
    vibeEmoji?: string;
    hometown?: string;
    city?: string;
    birthDate?: string;
    profilePictureUrl?: string;
    createdAt: string;
    accountType?: AccountType;
    verificationStatus?: 'verified' | 'new' | 'unverified';
    is_private_profile?: boolean;
    privacy_map?: {
        show_dob?: boolean;
        show_location?: boolean;
        show_hometown?: boolean;
    };
};

export default function ProfilePage() {
    const params = useParams();
    const userId = params.userId as string;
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
    const isLocked = profile?.is_private_profile && !isFollowing && !isOwnProfile;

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
            toast({ title: "Follow Request Sent / Followed" });
        }
    };

    if (isLocked) {
        return (
            <div className="container max-w-2xl mx-auto py-24 px-4 text-center">
                <Avatar className="h-32 w-32 mx-auto mb-6 border-4">
                    <AvatarImage src={profile?.profilePictureUrl} />
                    <AvatarFallback>{profile?.displayName?.charAt(0)}</AvatarFallback>
                </Avatar>
                <h1 className="text-3xl font-bold mb-2">{profile?.displayName}</h1>
                <div className="bg-muted p-8 rounded-3xl border-2 border-dashed border-primary/20 space-y-4">
                    <Lock className="h-12 w-12 mx-auto text-primary opacity-50" />
                    <h2 className="text-xl font-bold uppercase tracking-tight">This Profile is Private</h2>
                    <p className="text-muted-foreground text-sm">Follow this user to see their full bio, location, and listings.</p>
                    <Button onClick={handleFollowToggle} className="rounded-full px-8">
                        <UserPlus className="mr-2 h-4 w-4" /> Follow to Unlock
                    </Button>
                </div>
            </div>
        );
    }

    return (
        <div className="container max-w-4xl mx-auto py-8 px-4 pb-24 space-y-8">
            <Card className="overflow-hidden border-none shadow-xl bg-gradient-to-br from-background to-primary/5">
                <CardHeader className="flex flex-col md:flex-row items-center gap-6 p-8">
                    <Avatar className="h-24 w-24 border-4 border-background shadow-lg">
                        <AvatarImage src={profile?.profilePictureUrl} />
                        <AvatarFallback className="text-2xl">{profile?.displayName?.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 text-center md:text-left space-y-2">
                        <div className="flex flex-col md:flex-row md:items-center gap-3">
                            <h1 className="text-3xl font-black italic uppercase tracking-tighter">{profile?.displayName}</h1>
                            <div className="flex justify-center md:justify-start gap-2">
                                <VerificationBadge status={profile?.verificationStatus} />
                                {profile?.vibeEmoji && <Badge variant="secondary" className="rounded-full">{profile.vibeEmoji} {profile.vibeStatus}</Badge>}
                            </div>
                        </div>
                        <div className="flex flex-wrap justify-center md:justify-start gap-4 text-sm text-muted-foreground">
                            {profile?.privacy_map?.show_location && profile.city && <span className="flex items-center gap-1"><UserIcon className="h-3 w-3"/> {profile.city}</span>}
                            {profile?.privacy_map?.show_hometown && profile.hometown && <span className="flex items-center gap-1"><Building className="h-3 w-3"/> From {profile.hometown}</span>}
                        </div>
                    </div>
                    <div className="flex gap-2">
                        {isOwnProfile ? (
                            <Button onClick={() => router.push('/profile/edit')} className="rounded-full shadow-lg">
                                <Edit className="mr-2 h-4 w-4" /> Edit Bio
                            </Button>
                        ) : (
                            <>
                                <Button variant={isFollowing ? "default" : "outline"} onClick={handleFollowToggle} className="rounded-full">
                                    {isFollowing ? <Check className="h-4 w-4" /> : <UserPlus className="h-4 w-4" />}
                                </Button>
                                <Button onClick={() => router.push(`/messages/${[currentUser?.uid, userId].sort().join('_')}`)} className="rounded-full shadow-lg">
                                    <MessageCircle className="h-4 w-4" />
                                </Button>
                            </>
                        )}
                        <UserActionsMenu reportedUserId={userId} />
                    </div>
                </CardHeader>
                <CardContent className="px-8 pb-8">
                    <p className="text-lg leading-relaxed">{profile?.bio || "Exploring Simu Ze2! 🌿"}</p>
                </CardContent>
            </Card>

            <Tabs defaultValue="listings" className="w-full">
                <TabsList className="grid w-full grid-cols-2 max-w-sm mx-auto mb-8 bg-muted/50 rounded-full h-12 p-1">
                    <TabsTrigger value="listings" className="rounded-full data-[state=active]:shadow-md">Listings</TabsTrigger>
                    <TabsTrigger value="saved" disabled={!isOwnProfile} className="rounded-full data-[state=active]:shadow-md">Saved</TabsTrigger>
                </TabsList>
                <TabsContent value="listings" className="space-y-6">
                    {areListingsLoading ? (
                        <div className="grid sm:grid-cols-2 gap-6">
                            {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-64 w-full rounded-2xl" />)}
                        </div>
                    ) : listings?.length ? (
                        <div className="grid sm:grid-cols-2 gap-6">
                            {listings.map(listing => <ProductCard key={listing.id} product={listing} />)}
                        </div>
                    ) : (
                        <div className="text-center py-20 bg-muted/20 rounded-3xl border-2 border-dashed">
                            <p className="text-muted-foreground italic">No items listed yet.</p>
                        </div>
                    )}
                </TabsContent>
            </Tabs>
        </div>
    );
}
