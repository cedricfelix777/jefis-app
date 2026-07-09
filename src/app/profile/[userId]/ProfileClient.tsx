'use client';

import React, { useMemo, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { collection, doc, query, where, orderBy, updateDoc, limit } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { updateProfile } from 'firebase/auth';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
    Edit, 
    MessageCircle, 
    ShoppingBag, 
    Star, 
    MapPin, 
    Loader2, 
    Camera, 
    Sparkles, 
    LayoutGrid
} from 'lucide-react';
import { ProductCard } from '@/components/product-card';
import { SocialPostCard } from '@/components/social-post-card';
import type { Review, Seller } from '@/lib/data';
import { VerificationBadge } from '@/components/verification-badge';
import { useCollection, useDoc, useFirebase, useMemoFirebase } from '@/firebase';
import { cn } from "@/lib/utils";
import { Badge } from '@/components/ui/badge';
import { RelativeTime } from '@/components/relative-time';
import { useToast } from '@/hooks/use-toast';

export function ProfileClient({ params }: { params: { userId: string } }) {
    const { userId } = params;
    const { firestore, storage, user: currentUser } = useFirebase() || {};
    const router = useRouter();
    const { toast } = useToast();
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [isUploading, setIsUploading] = useState(false);

    const userDocRef = useMemoFirebase(() => (firestore && userId ? doc(firestore, 'users', userId) : null), [firestore, userId]);
    const sellerDocRef = useMemoFirebase(() => (firestore && userId ? doc(firestore, 'sellers', userId) : null), [firestore, userId]);

    const { data: userProfile, isLoading: isUserLoading } = useDoc<any>(userDocRef);
    const { data: dbSeller } = useDoc<Seller>(sellerDocRef);

    const isOwner = currentUser?.uid === userId;

    const profile = useMemo(() => ({
        id: userId,
        displayName: userProfile?.displayName || dbSeller?.displayName || 'Member',
        avatarUrl: userProfile?.profilePictureUrl || dbSeller?.avatarUrl,
        verifiedStatus: dbSeller?.verifiedStatus || false,
        city: userProfile?.city || dbSeller?.location || 'Unknown City',
    }), [userId, userProfile, dbSeller]);

    const listingsQuery = useMemoFirebase(() => {
        if (!firestore || !userId) return null;
        return query(collection(firestore, 'listings'), where('userId', '==', userId), orderBy('createdAt', 'desc'));
    }, [firestore, userId]);
    const { data: listings } = useCollection<any>(listingsQuery);

    const socialQuery = useMemoFirebase(() => {
        if (!firestore || !userId) return null;
        return query(collection(firestore, 'socialPosts'), where('userId', '==', userId), orderBy('createdAt', 'desc'));
    }, [firestore, userId]);
    const { data: socialPosts } = useCollection<any>(socialQuery);

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file || !currentUser || !storage || !firestore) return;
        setIsUploading(true);
        try {
            const avatarRef = ref(storage, `avatars/${currentUser.uid}_${Date.now()}`);
            await uploadBytes(avatarRef, file);
            const downloadUrl = await getDownloadURL(avatarRef);
            await updateProfile(currentUser, { photoURL: downloadUrl });
            if (userDocRef) await updateDoc(userDocRef, { profilePictureUrl: downloadUrl });
            toast({ title: "Identity Updated! ✨" });
        } catch (error) {
            toast({ variant: 'destructive', title: "Upload Failed" });
        } finally {
            setIsUploading(false);
        }
    };

    if (isUserLoading) return <div className="h-screen flex items-center justify-center bg-background"><Loader2 className="animate-spin text-primary h-10 w-10" /></div>;

    return (
        <div className="container max-w-4xl mx-auto py-12 px-4 pb-24 space-y-12 animate-in fade-in duration-700">
            <Card className="rounded-[3rem] border-none shadow-2xl bg-gradient-to-br from-background to-primary/5 overflow-hidden">
                <CardHeader className="p-10 flex flex-col md:flex-row items-center gap-8">
                    <div className="relative group">
                        <Avatar 
                            className={cn(
                                "h-32 w-32 border-4 border-background shadow-xl transition-all",
                                isOwner && "cursor-pointer group-hover:scale-105",
                                isUploading && "opacity-50"
                            )}
                            onClick={() => isOwner && fileInputRef.current?.click()}
                        >
                            <AvatarImage src={profile.avatarUrl} className="object-cover" />
                            <AvatarFallback className="text-3xl font-black italic bg-muted">{profile.displayName[0]}</AvatarFallback>
                        </Avatar>
                        <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileChange} />
                    </div>

                    <div className="flex-1 text-center md:text-left space-y-4">
                        <div>
                            <div className="flex items-center justify-center md:justify-start gap-3 mb-1">
                                <h1 className="text-5xl font-black italic uppercase tracking-tighter">{profile.displayName}</h1>
                                {isOwner && <Sparkles className="h-5 w-5 text-primary animate-pulse" />}
                            </div>
                            <div className="flex items-center justify-center md:justify-start gap-2">
                                <VerificationBadge status={profile.verifiedStatus} isLarge />
                                <Badge variant="outline" className="rounded-full gap-1 border-primary/20"><MapPin className="h-3 w-3" /> {profile.city}</Badge>
                            </div>
                        </div>
                    </div>
                    <div className="flex gap-3">
                        {isOwner ? (
                            <Button className="rounded-2xl h-14 px-8 bg-primary text-white" onClick={() => router.push('/profile/edit')}><Edit className="h-5 w-5 mr-2" /> Edit Vibe</Button>
                        ) : (
                            <Button className="rounded-2xl h-14 px-8 bg-primary text-white" onClick={() => router.push(`/messages/${userId}`)}><MessageCircle className="h-6 w-6 mr-2" /> Chat</Button>
                        )}
                    </div>
                </CardHeader>
            </Card>

            <Tabs defaultValue="listings" className="w-full">
                <TabsList className="flex h-14 bg-muted/50 p-1 rounded-full w-full max-w-2xl mx-auto mb-12">
                    <TabsTrigger value="listings" className="flex-1 rounded-full font-black uppercase tracking-tighter gap-2"><ShoppingBag className="h-4 w-4" /> Listings ({listings?.length || 0})</TabsTrigger>
                    <TabsTrigger value="social" className="flex-1 rounded-full font-black uppercase tracking-tighter gap-2"><LayoutGrid className="h-4 w-4" /> Social ({socialPosts?.length || 0})</TabsTrigger>
                </TabsList>
                
                <TabsContent value="listings" className="grid grid-cols-1 sm:grid-cols-2 gap-8 animate-in fade-in">
                    {listings?.map(l => <ProductCard key={l.id} product={l} />)}
                    {(!listings || listings.length === 0) && <div className="col-span-full py-32 text-center opacity-30 font-bold uppercase text-sm">No active listings.</div>}
                </TabsContent>

                <TabsContent value="social" className="max-w-xl mx-auto space-y-8 animate-in fade-in">
                    {socialPosts?.map(post => <SocialPostCard key={post.id} post={post} />)}
                </TabsContent>
            </Tabs>
        </div>
    );
}
