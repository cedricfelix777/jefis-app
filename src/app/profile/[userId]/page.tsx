
'use client';

import { useCollection, useDoc, useFirebase, useMemoFirebase } from '@/firebase';
import { collection, doc, query, where, serverTimestamp } from 'firebase/firestore';
import { useParams, notFound, useRouter } from 'next/navigation';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Camera, Edit, Grid, UserPlus, Check, Video, MessageCircle, User as UserIcon, Building, Store } from 'lucide-react';
import { ProductCard } from '@/components/product-card';
import type { Product } from '@/lib/data';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { deleteDocumentNonBlocking, setDocumentNonBlocking, addDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { useMemo } from 'react';
import { Badge } from '@/components/ui/badge';

type AccountType = 'person' | 'company' | 'shop';

type UserProfile = {
    id: string;
    displayName: string;
    email: string;
    bio: string;
    profilePictureUrl?: string;
    createdAt: string;
    accountType?: AccountType;
};

const accountTypeDetails: Record<AccountType, { icon: React.ElementType, label: string }> = {
    person: { icon: UserIcon, label: 'Personal Account' },
    company: { icon: Building, label: 'Company / Organisation' },
    shop: { icon: Store, label: 'Business / Shop' },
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

    const listingsCollectionRef = useMemoFirebase(() => {
        if (!firestore) return null;
        return collection(firestore, 'phoneListings');
    }, [firestore]);

    const userListingsQuery = useMemoFirebase(() => {
        if (!listingsCollectionRef || !userId) return null;
        return query(listingsCollectionRef, where('seller.id', '==', userId));
    }, [listingsCollectionRef, userId]);
    
    const { data: listings, isLoading: areListingsLoading } = useCollection<Product>(userListingsQuery);

    const followersCollectionRef = useMemoFirebase(() => {
        if (!firestore || !userId) return null;
        return collection(firestore, 'users', userId, 'followers');
    }, [firestore, userId]);
    const { data: followers } = useCollection(followersCollectionRef);

    const followingCollectionRef = useMemoFirebase(() => {
        if (!firestore || !userId) return null;
        return collection(firestore, 'users', userId, 'following');
    }, [firestore, userId]);
    const { data: following } = useCollection(followingCollectionRef);

    const followDocRef = useMemoFirebase(() => {
        if (!firestore || !currentUser || !userId || currentUser.uid === userId) return null;
        return doc(firestore, 'users', currentUser.uid, 'following', userId);
    }, [firestore, currentUser, userId]);

    const { data: followDoc } = useDoc(followDocRef);
    const isFollowing = !!followDoc;

    const isOwnProfile = currentUser?.uid === userId;

    const handleFollowToggle = () => {
        if (!followDocRef || !currentUser || !firestore) {
            router.push('/login');
            return;
        };
    
        if (isFollowing) {
            deleteDocumentNonBlocking(followDocRef);
            const targetFollowerDoc = doc(firestore, 'users', userId, 'followers', currentUser.uid);
            deleteDocumentNonBlocking(targetFollowerDoc);
            toast({
                title: "Unfollowed",
                description: `You are no longer following ${profile?.displayName}.`,
            });
        } else {
            setDocumentNonBlocking(followDocRef, {
                followingId: userId,
                followerId: currentUser.uid,
                timestamp: serverTimestamp()
            }, {});
            const targetFollowerDoc = doc(firestore, 'users', userId, 'followers', currentUser.uid);
            setDocumentNonBlocking(targetFollowerDoc, {
                followerId: currentUser.uid,
                timestamp: serverTimestamp()
            }, {});
            toast({
                title: "Followed",
                description: `You are now following ${profile?.displayName}.`,
            });
        }
    }

    const handleMessage = () => {
        if (!currentUser) {
            router.push('/login');
            return;
        }
        const conversationId = [currentUser.uid, userId].sort().join('_');
        router.push(`/messages/${conversationId}`);
    }
    
    const handleCall = async () => {
        if (!currentUser || !firestore || !profile) {
            router.push('/login');
            return;
        }
        const callsCollection = collection(firestore, 'calls');
        const newCall = {
            callerId: currentUser.uid,
            callerName: currentUser.displayName,
            callerAvatar: currentUser.photoURL,
            receiverId: profile.id,
            receiverName: profile.displayName,
            receiverAvatar: profile.profilePictureUrl,
            participants: [currentUser.uid, profile.id],
            status: 'offered' as const,
            type: 'video' as const,
            createdAt: serverTimestamp(),
        };
        const docRef = await addDocumentNonBlocking(callsCollection, newCall);
        if (docRef) {
            router.push(`/call/${docRef.id}`);
        }
    }
    
    const AccountTypeBadge = ({ type }: { type: AccountType | undefined }) => {
        if (!type) return null;
        const { icon: Icon, label } = accountTypeDetails[type] || {};
        if (!Icon) return null;
    
        return (
            <Badge variant="secondary" className="flex items-center gap-2">
                <Icon className="h-4 w-4" />
                <span>{label}</span>
            </Badge>
        );
    }

    if (isProfileLoading) {
        return <ProfileSkeleton />;
    }

    if (!profile) {
        notFound();
    }

    return (
        <div className="container max-w-4xl mx-auto py-8 px-4 pb-24">
            <Card className="overflow-hidden">
                <CardHeader className="p-0">
                    <div className="relative h-40 bg-muted">
                        <div className="absolute bottom-4 left-4 flex items-end gap-4">
                            <Avatar className="h-24 w-24 border-4 border-background bg-background">
                                <AvatarImage src={profile.profilePictureUrl} alt={profile.displayName} />
                                <AvatarFallback className="text-3xl">
                                    {profile.displayName?.charAt(0).toUpperCase()}
                                </AvatarFallback>
                            </Avatar>
                        </div>
                         <div className="absolute top-4 right-4 flex gap-2">
                            {isOwnProfile ? (
                                <Button variant="outline" size="sm" asChild>
                                    <a href="/onboarding">
                                      <Edit className="mr-2 h-4 w-4" /> Edit Profile
                                    </a>
                                </Button>
                            ) : (
                                <>
                                <Button variant="outline" size="sm" onClick={handleCall}>
                                    <Video className="mr-2 h-4 w-4" /> Call
                                </Button>
                                <Button variant="outline" size="sm" onClick={handleMessage}>
                                    <MessageCircle className="mr-2 h-4 w-4" /> Message
                                </Button>
                                <Button variant={isFollowing ? 'default' : 'outline'} size="sm" onClick={handleFollowToggle} disabled={!currentUser}>
                                    {isFollowing ? <Check className="mr-2 h-4 w-4" /> : <UserPlus className="mr-2 h-4 w-4" />}
                                    {isFollowing ? 'Following' : 'Follow'}
                                </Button>
                                </>
                            )}
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="pt-16 p-6">
                    <div className="flex items-center gap-4">
                        <h1 className="text-2xl font-bold">{profile.displayName}</h1>
                        <AccountTypeBadge type={profile.accountType} />
                    </div>
                    <p className="text-sm text-muted-foreground">@{profile.displayName?.toLowerCase().replace(/\s/g, '')}</p>
                    <p className="mt-4 text-foreground/80">{profile.bio || "No bio yet."}</p>
                    <div className="mt-4 flex items-center gap-4 text-sm text-muted-foreground">
                        <span><span className="font-bold text-foreground">{listings?.length || 0}</span> Posts</span>
                        <span><span className="font-bold text-foreground">{followers?.length || 0}</span> Followers</span>
                        <span><span className="font-bold text-foreground">{following?.length || 0}</span> Following</span>
                    </div>
                </CardContent>
            </Card>

            <Tabs defaultValue="posts" className="mt-8">
                <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="posts"><Grid className="mr-2 h-4 w-4" /> Posts</TabsTrigger>
                    <TabsTrigger value="reels"><Video className="mr-2 h-4 w-4" /> Reels</TabsTrigger>
                </TabsList>
                <TabsContent value="posts">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
                        {areListingsLoading ? (
                           [...Array(3)].map((_, i) => <Skeleton key={i} className="h-96 w-full" />)
                        ) : listings && listings.length > 0 ? (
                            listings.map((product) => (
                                <ProductCard key={product.id} product={product as Product} />
                            ))
                        ) : (
                            <div className="col-span-full text-center py-20 text-muted-foreground">
                                <Camera className="mx-auto h-12 w-12" />
                                <h3 className="mt-4 text-lg font-semibold">No posts yet</h3>
                                <p className="mt-2 text-sm">
                                    When {isOwnProfile ? 'you' : profile.displayName} post items, they'll appear here.
                                </p>
                            </div>
                        )}
                    </div>
                </TabsContent>
                 <TabsContent value="reels">
                    <div className="text-center py-20 text-muted-foreground col-span-full">
                        <Video className="mx-auto h-12 w-12" />
                        <h3 className="mt-4 text-lg font-semibold">No reels yet</h3>
                        <p className="mt-2 text-sm">
                            When {isOwnProfile ? 'you' : profile.displayName} post reels, they'll appear here.
                        </p>
                    </div>
                </TabsContent>
            </Tabs>
        </div>
    );
}

function ProfileSkeleton() {
    return (
        <div className="container max-w-4xl mx-auto py-8 px-4 pb-24">
            <Card>
                 <CardHeader className="p-0">
                    <Skeleton className="h-40 w-full" />
                 </CardHeader>
                 <CardContent className="pt-16 p-6">
                    <Skeleton className="h-8 w-48 mb-2" />
                    <Skeleton className="h-4 w-32 mb-4" />
                    <Skeleton className="h-4 w-full mb-1" />
                    <Skeleton className="h-4 w-2/3 mb-4" />
                    <div className="flex gap-4">
                        <Skeleton className="h-4 w-20" />
                        <Skeleton className="h-4 w-20" />
                        <Skeleton className="h-4 w-20" />
                    </div>
                 </CardContent>
            </Card>
            <div className="mt-8">
                 <Skeleton className="h-10 w-full" />
                 <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
                    <Skeleton className="h-96 w-full" />
                    <Skeleton className="h-96 w-full" />
                    <Skeleton className="h-96 w-full" />
                 </div>
            </div>
        </div>
    )
}
