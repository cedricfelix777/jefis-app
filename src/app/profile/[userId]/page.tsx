'use client';

import React, { useMemo } from 'react';
import { useParams, notFound, useRouter } from 'next/navigation';
import { collection, doc, query, where, serverTimestamp } from 'firebase/firestore';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Edit, Grid, UserPlus, Check, Video, MessageCircle, User as UserIcon, Building, Store, Bookmark } from 'lucide-react';
import { ProductCard } from '@/components/product-card';
import type { Product } from '@/lib/data';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { deleteDocumentNonBlocking, setDocumentNonBlocking, addDocumentNonBlocking } from '@/firebase/non-blocking-updates';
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
    profilePictureUrl?: string;
    createdAt: string;
    accountType?: AccountType;
    verificationStatus?: 'verified' | 'new' | 'unverified';
};

const accountTypeDetails: Record<AccountType, { icon: React.ElementType, label: string }> = {
    person: { icon: UserIcon, label: 'Personal Account' },
    company: { icon: Building, label: 'Company / Organisation' },
    shop: { icon: Store, label: 'Business / Shop' },
};


export default function ProfilePage(props: { params: Promise<{ userId: string }> }) {
    const { userId } = React.use(props.params);
    const { firestore, user: currentUser } = useFirebase();
    const { toast } = useToast();
    const router = useRouter();

    const userDocRef = useMemoFirebase(() => {
        if (!firestore || !userId) return null;
        return doc(firestore, 'users', userId);
    }, [firestore, userId]);

    const { data: profile, isLoading: isProfileLoading } = useDoc<UserProfile>(userDocRef);

    const listingsCollectionRef = useMemoFirebase(() => {
        if (!firestore || !userId) return null;
        return collection(firestore, 'phoneListings');
    }, [firestore, userId]);

    const listingsQuery = useMemoFirebase(() => {
        if (!listingsCollectionRef) return null;
        return query(listingsCollectionRef, where('userId', '==', userId));
    }, [listingsCollectionRef, userId]);

    const { data: listings, isLoading: areListingsLoading } = useCollection<Product>(listingsQuery);

    const followDocRef = useMemoFirebase(() => {
        if (!currentUser?.uid || !userId || currentUser?.uid === userId) return null;
        return doc(firestore, 'users', currentUser.uid, 'following', userId);
    }, [firestore, currentUser?.uid, userId]);
    const { data: followDoc } = useDoc(followDocRef);
    const isFollowing = !!followDoc;

    const isOwnProfile = currentUser?.uid === userId;

    if (!isProfileLoading && !profile) {
        notFound();
    }

    const sendPushNotification = async (receiverId: string, title: string, body: string, data?: any) => {
        try {
            await fetch('/api/send-notification', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ receiverId, title, body, data }),
            });
        } catch (err) {
            console.error("Push notification failed:", err);
        }
    };

    const handleFollowToggle = async () => {
        if (!currentUser?.uid) {
            toast({
                variant: 'destructive',
                title: 'Log in required',
                description: 'You must be logged in to follow accounts',
            });
            router.push('/login');
            return;
        }
        if (!followDocRef) return;

        if (isFollowing) {
            deleteDocumentNonBlocking(followDocRef);
            toast({
                title: "Unfollowed",
                description: `You are no longer following ${profile?.displayName}.`,
            });
        } else {
             setDocumentNonBlocking(followDocRef, {
                followingId: userId,
                followerId: currentUser?.uid,
                timestamp: serverTimestamp()
            }, {});
            
            // Trigger push notification for new follower
            sendPushNotification(
                userId,
                "New Follower!",
                `${currentUser.displayName || 'Someone'} started following you. Check their profile!`,
                { followerId: currentUser.uid, type: 'follow' }
            );

            toast({
                title: "Followed",
                description: `You are now following ${profile?.displayName}.`,
            });
        }
    };

    const handleEditProfile = () => {
        router.push('/profile/edit');
    };


    return (
        <div className="container max-w-4xl mx-auto py-8 px-4">
            {isProfileLoading ? (
                <div className="space-y-4">
                    <div className="flex items-center space-x-4">
                        <Skeleton className="h-16 w-16 rounded-full" />
                        <div className="space-y-2">
                            <Skeleton className="h-4 w-32" />
                            <Skeleton className="h-4 w-48" />
                        </div>
                    </div>
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-5/6" />
                    <Skeleton className="h-4 w-full" />
                </div>
            ) : (
                <div className="space-y-6">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <div className="flex items-center space-x-4">
                                <Avatar className="h-16 w-16">
                                    <AvatarImage src={profile?.profilePictureUrl || undefined} alt={profile?.displayName || "Profile Picture"} />
                                    <AvatarFallback>{profile?.displayName?.charAt(0)}</AvatarFallback>
                                </Avatar>
                                <div className="space-y-1">
                                    <CardTitle className="text-2xl font-bold flex items-center gap-2">
                                        {profile?.displayName}
                                        <VerificationBadge status={profile?.verificationStatus} />
                                    </CardTitle>
                                    <p className="text-sm text-muted-foreground">
                                        Joined {profile?.createdAt ? new Date(profile.createdAt).toLocaleDateString() : 'Recently'}
                                    </p>
                                </div>
                            </div>
                             <div className="flex items-center gap-2">
                                {isOwnProfile ? (
                                    <Button onClick={handleEditProfile}>
                                        <Edit className="mr-2 h-4 w-4" />
                                        Edit Profile
                                    </Button>
                                ) : (
                                    <>
                                        <Button variant={isFollowing ? "default" : "outline"} onClick={handleFollowToggle}>
                                            {isFollowing ? <Check className="mr-2 h-4 w-4" /> : <UserPlus className="mr-2 h-4 w-4" />}
                                            {isFollowing ? "Following" : "Follow"}
                                        </Button>
                                         <Button onClick={() => router.push(`/messages/${[currentUser?.uid, userId].sort().join('_')}`)}>
                                            <MessageCircle className="mr-2 h-4 w-4" />
                                            Message
                                        </Button>
                                    </>
                                )}
                                 <UserActionsMenu reportedUserId={userId} />
                            </div>
                        </CardHeader>
                        <CardContent>
                            {profile?.accountType && (
                                <Badge variant="secondary" className="mb-4">
                                    {accountTypeDetails[profile.accountType].label}
                                </Badge>
                            )}
                            <div className="text-sm text-muted-foreground">{profile?.bio || <span className='italic'>No bio provided.</span>}</div>
                        </CardContent>
                    </Card>

                    <Tabs defaultValue="listings" className="w-full">
                        <TabsList>
                            <TabsTrigger value="listings">
                                <Grid className="mr-2 h-4 w-4" />
                                Listings
                            </TabsTrigger>
                           {isOwnProfile && (
                                <TabsTrigger value="saved">
                                    <Bookmark className="mr-2 h-4 w-4" />
                                    Saved
                                </TabsTrigger>
                            )}
                        </TabsList>
                        <TabsContent value="listings" className="space-y-4">
                            {areListingsLoading ? (
                                <div className="grid sm:grid-cols-2 gap-4">
                                    {[...Array(6)].map((_, i) => (
                                        <div key={i} className="space-y-2">
                                            <Skeleton className="h-40 w-full rounded-md" />
                                            <Skeleton className="h-4 w-32" />
                                            <Skeleton className="h-4 w-48" />
                                        </div>
                                    ))}
                                </div>
                            ) : listings?.length ? (
                                <div className="grid sm:grid-cols-2 gap-4">
                                    {listings.map((listing) => (
                                        <ProductCard key={listing.id} product={listing} />
                                    ))}
                                </div>
                            ) : (
                                <Card>
                                    <CardContent className="py-8 text-center">
                                        This user has no listings yet.
                                    </CardContent>
                                </Card>
                            )}
                        </TabsContent>
                         {isOwnProfile && (
                            <TabsContent value="saved" className="space-y-4">
                                <Card>
                                    <CardContent className="py-8 text-center">
                                        Saved content will appear here.
                                    </CardContent>
                                </Card>
                            </TabsContent>
                         )}
                    </Tabs>
                </div>
            )}
        </div>
    );
}
