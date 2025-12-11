
'use client';

import { useCollection, useDoc, useFirebase, useMemoFirebase } from '@/firebase';
import { collection, doc, query, where } from 'firebase/firestore';
import { useParams, notFound } from 'next/navigation';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Camera, Edit, Grid, UserPlus, Check, Video } from 'lucide-react';
import { ProductCard } from '@/components/product-card';
import type { Product } from '@/lib/data';
import { Skeleton } from '@/components/ui/skeleton';

type UserProfile = {
    id: string;
    displayName: string;
    email: string;
    bio: string;
    profilePictureUrl?: string;
    createdAt: string;
};

export default function ProfilePage() {
    const params = useParams();
    const userId = params.userId as string;
    const { firestore, user: currentUser } = useFirebase();

    const userDocRef = useMemoFirebase(() => {
        if (!firestore || !userId) return null;
        return doc(firestore, 'users', userId);
    }, [firestore, userId]);

    const { data: profile, isLoading: isProfileLoading } = useDoc<UserProfile>(userDocRef);

    const userListingsQuery = useMemoFirebase(() => {
        if (!firestore || !userId) return null;
        return query(collection(firestore, 'phoneListings'), where('userId', '==', userId));
    }, [firestore, userId]);
    
    const { data: listings, isLoading: areListingsLoading } = useCollection<Product>(userListingsQuery);

    const isOwnProfile = currentUser?.uid === userId;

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
                        {/* Placeholder for banner image */}
                        <div className="absolute bottom-4 left-4 flex items-end gap-4">
                            <Avatar className="h-24 w-24 border-4 border-background bg-background">
                                <AvatarImage src={profile.profilePictureUrl} alt={profile.displayName} />
                                <AvatarFallback className="text-3xl">
                                    {profile.displayName?.charAt(0).toUpperCase()}
                                </AvatarFallback>
                            </Avatar>
                        </div>
                         <div className="absolute top-4 right-4">
                            {isOwnProfile ? (
                                <Button variant="outline" size="sm">
                                    <Edit className="mr-2 h-4 w-4" /> Edit Profile
                                </Button>
                            ) : (
                                <Button variant="outline" size="sm">
                                    <UserPlus className="mr-2 h-4 w-4" /> Follow
                                </Button>
                            )}
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="pt-16 p-6">
                    <h1 className="text-2xl font-bold">{profile.displayName}</h1>
                    <p className="text-sm text-muted-foreground">@{profile.displayName?.toLowerCase().replace(/\s/g, '')}</p>
                    <p className="mt-4 text-foreground/80">{profile.bio || "No bio yet."}</p>
                    <div className="mt-4 flex items-center gap-4 text-sm text-muted-foreground">
                        <span><span className="font-bold text-foreground">{listings?.length || 0}</span> Posts</span>
                        {/* Placeholders for followers/following */}
                        <span><span className="font-bold text-foreground">150</span> Followers</span>
                        <span><span className="font-bold text-foreground">89</span> Following</span>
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

    