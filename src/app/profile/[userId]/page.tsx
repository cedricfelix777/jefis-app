'use client';

import React, { useMemo, useState, useRef } from 'react';
import { notFound, useRouter } from 'next/navigation';
import { collection, doc, query, where, orderBy, updateDoc, limit } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { updateProfile } from 'firebase/auth';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
    Edit, 
    UserPlus, 
    MessageCircle, 
    ShoppingBag, 
    Star, 
    Clock, 
    MapPin, 
    Loader2, 
    Heart, 
    Phone, 
    Camera, 
    Sparkles, 
    Users, 
    Video, 
    LayoutGrid,
    BookOpen,
    Briefcase,
    Building
} from 'lucide-react';
import { ProductCard } from '@/components/product-card';
import { SocialPostCard } from '@/components/social-post-card';
import { ReelCard } from '@/components/reel-card';
import type { Product, Review, Seller } from '@/lib/data';
import { VerificationBadge } from '@/components/verification-badge';
import { useCollection, useDoc, useFirebase, useMemoFirebase } from '@/firebase';
import { format } from 'date-fns';
import { cn } from "@/lib/utils";
import { Badge } from '@/components/ui/badge';
import { RelativeTime } from '@/components/relative-time';
import { useToast } from '@/hooks/use-toast';
import { StoryViewer } from '@/components/story-viewer';
import { SafeImage as Image } from "@/components/SafeImage";

export default function ProfilePage({ params }: { params: Promise<{ userId: string }> }) {
    const { userId } = React.use(params);
    const { firestore, auth, storage, user: currentUser } = useFirebase();
    const router = useRouter();
    const { toast } = useToast();
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [isUploading, setIsUploading] = useState(false);
    const [selectedStory, setSelectedStory] = useState<any>(null);

    const userDocRef = useMemoFirebase(() => (firestore && userId ? doc(firestore, 'users', userId) : null), [firestore, userId]);
    const sellerDocRef = useMemoFirebase(() => (firestore && userId ? doc(firestore, 'sellers', userId) : null), [firestore, userId]);

    const { data: userProfile, isLoading: isUserLoading } = useDoc<any>(userDocRef);
    const { data: dbSeller } = useDoc<Seller>(sellerDocRef);

    const isOwner = currentUser?.uid === userId;

    const storiesRef = useMemoFirebase(() => (firestore && userId ? collection(firestore, 'users', userId, 'stories') : null), [firestore, userId]);
    const activeStoriesQuery = useMemoFirebase(() => {
        if (!storiesRef) return null;
        return query(
            storiesRef,
            where('status', '==', 'active'),
            where('expiresAt', '>', new Date()),
            orderBy('expiresAt', 'desc'),
            limit(12)
        );
    }, [storiesRef]);

    const { data: activeStories } = useCollection(activeStoriesQuery);

    const followersRef = useMemoFirebase(() => (firestore && userId ? collection(firestore, 'users', userId, 'followers') : null), [firestore, userId]);
    const followingRef = useMemoFirebase(() => (firestore && userId ? collection(firestore, 'users', userId, 'following') : null), [firestore, userId]);
    
    const { data: followers } = useCollection(followersRef);
    const { data: following } = useCollection(followingRef);

    const profile = useMemo(() => ({
        id: userId,
        displayName: userProfile?.displayName || dbSeller?.displayName || 'Member',
        avatarUrl: userProfile?.profilePictureUrl || dbSeller?.avatarUrl,
        verifiedStatus: dbSeller?.verifiedStatus || false,
        rating: dbSeller?.averageRating || 0,
        totalSales: dbSeller?.totalSales || 0,
        reviewCount: dbSeller?.reviewCount || 0,
        city: userProfile?.city || dbSeller?.location || 'Unknown City',
        joinedAt: userProfile?.createdAt?.toDate ? userProfile.createdAt.toDate() : (dbSeller?.joinedAt ? new Date(dbSeller.joinedAt) : null),
        hobbies: userProfile?.hobbies || '',
        other_contacts: userProfile?.other_contacts || '',
        bio: userProfile?.bio_snippet || '',
        profession: userProfile?.profession || '',
        workplace: userProfile?.workplace || '',
        workCity: userProfile?.workCity || '',
        vibeStatus: userProfile?.vibeStatus || '',
        emoji_status: userProfile?.emoji_status || '🌿'
    }), [userId, userProfile, dbSeller]);

    const listingsQuery = useMemoFirebase(() => {
        if (!firestore || !userId) return null;
        return query(collection(firestore, 'listings'), where('userId', '==', userId), orderBy('createdAt', 'desc'));
    }, [firestore, userId]);
    const { data: listings, isLoading: areListingsLoading } = useCollection<any>(listingsQuery);

    const socialQuery = useMemoFirebase(() => {
        if (!firestore || !userId) return null;
        return query(collection(firestore, 'socialPosts'), where('userId', '==', userId), orderBy('createdAt', 'desc'));
    }, [firestore, userId]);
    const { data: socialPosts } = useCollection<any>(socialQuery);

    const reviewsQuery = useMemoFirebase(() => {
        if (!firestore || !userId) return null;
        return query(collection(firestore, 'sellers', userId, 'reviews'), orderBy('timestamp', 'desc'));
    }, [firestore, userId]);
    const { data: reviews } = useCollection<Review>(reviewsQuery);

    const handleAvatarClick = () => {
        if (isOwner && !isUploading) {
            fileInputRef.current?.click();
        }
    };

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file || !currentUser || !storage || !firestore) return;
        setIsUploading(true);
        try {
            const avatarRef = ref(storage, `avatars/${currentUser.uid}_${Date.now()}`);
            const uploadResult = await uploadBytes(avatarRef, file);
            const downloadUrl = await getDownloadURL(uploadResult.ref);
            await updateProfile(currentUser, { photoURL: downloadUrl });
            if (userDocRef) await updateDoc(userDocRef, { profilePictureUrl: downloadUrl });
            if (sellerDocRef) await updateDoc(sellerDocRef, { avatarUrl: downloadUrl });
            toast({ title: "Identity Updated! ✨" });
        } catch (error) {
            toast({ variant: 'destructive', title: "Upload Failed" });
        } finally {
            setIsUploading(false);
        }
    };

    if (isUserLoading || areListingsLoading) return <div className="h-screen flex items-center justify-center bg-background"><Loader2 className="animate-spin text-primary h-10 w-10" /></div>;
    if (!userProfile && !dbSeller) return notFound();

    return (
        <div className="container max-w-4xl mx-auto py-12 px-4 pb-24 space-y-12 animate-in fade-in duration-700">
            <Card className="rounded-[3rem] border-none shadow-2xl bg-gradient-to-br from-background to-primary/5 overflow-hidden">
                <CardHeader className="p-10 flex flex-col md:flex-row items-center gap-8">
                    <div className="relative group">
                        <Avatar 
                            className={cn(
                                "h-32 w-32 border-4 border-background shadow-xl transition-all",
                                isOwner && "cursor-pointer group-hover:scale-105 group-hover:ring-4 group-hover:ring-primary/20",
                                isUploading && "opacity-50 grayscale"
                            )}
                            onClick={handleAvatarClick}
                        >
                            <AvatarImage src={profile.avatarUrl} className="object-cover" />
                            <AvatarFallback className="text-3xl font-black italic bg-muted text-muted-foreground">{profile.displayName[0]}</AvatarFallback>
                        </Avatar>
                        {isOwner && (
                            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/40 rounded-full opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none cursor-pointer">
                                <Camera className="h-8 w-8 text-white mb-1" />
                                <span className="text-[8px] font-black text-white uppercase tracking-widest">Edit</span>
                            </div>
                        )}
                        <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileChange} />
                    </div>

                    <div className="flex-1 text-center md:text-left space-y-4">
                        <div>
                            <div className="flex items-center justify-center md:justify-start gap-3 mb-1">
                                <h1 className="text-5xl font-black italic uppercase tracking-tighter">{profile.displayName}</h1>
                                {isOwner && <Sparkles className="h-5 w-5 text-primary animate-pulse" />}
                            </div>
                            <div className="flex flex-col md:flex-row md:items-center gap-3">
                                <div className="flex items-center justify-center md:justify-start gap-2">
                                    <VerificationBadge status={profile.verifiedStatus} isLarge />
                                    <Badge variant="outline" className="rounded-full gap-1 border-primary/20">
                                        <MapPin className="h-3 w-3" /> {profile.city}
                                    </Badge>
                                </div>
                                {profile.profession && (
                                    <div className="flex items-center justify-center md:justify-start gap-2 text-[10px] font-black uppercase tracking-widest text-primary/60">
                                        <Briefcase className="h-3 w-3" /> {profile.profession} 
                                        {profile.workplace && <><span className="opacity-40">at</span> {profile.workplace}</>}
                                        {profile.workCity && <><span className="opacity-40">,</span> {profile.workCity}</>}
                                    </div>
                                )}
                            </div>
                        </div>
                        <div className="flex flex-wrap justify-center md:justify-start gap-3">
                            <StatBadge icon={<Star className="fill-yellow-500 text-yellow-500" />} label="Rating" value={`${profile.rating}`} />
                            <StatBadge icon={<Users className="text-blue-500" />} label="Followers" value={followers?.length || 0} />
                            <StatBadge icon={<UserPlus className="text-green-500" />} label="Following" value={following?.length || 0} />
                        </div>
                    </div>
                    <div className="flex gap-3">
                        {isOwner ? (
                            <Button className="rounded-2xl h-14 px-8 font-black uppercase tracking-tighter gap-2 shadow-xl bg-primary text-white" onClick={() => router.push('/profile/edit')}><Edit className="h-5 w-5" /> Edit Vibe</Button>
                        ) : (
                            <Button className="rounded-2xl h-14 px-8 font-black uppercase tracking-tighter gap-2 shadow-xl bg-primary text-white" onClick={() => router.push(`/messages/${userId}`)}><MessageCircle className="h-6 w-6" /> Chat</Button>
                        )}
                    </div>
                </CardHeader>
            </Card>

            <Tabs defaultValue="listings" className="w-full">
                <TabsList className="flex h-14 bg-muted/50 p-1 rounded-full w-full max-w-2xl mx-auto mb-12">
                    <TabsTrigger value="listings" className="flex-1 rounded-full font-black uppercase tracking-tighter gap-2"><ShoppingBag className="h-4 w-4" /> Listings ({listings?.length || 0})</TabsTrigger>
                    <TabsTrigger value="social" className="flex-1 rounded-full font-black uppercase tracking-tighter gap-2"><LayoutGrid className="h-4 w-4" /> Social ({socialPosts?.length || 0})</TabsTrigger>
                    <TabsTrigger value="reviews" className="flex-1 rounded-full font-black uppercase tracking-tighter gap-2"><Star className="h-4 w-4" /> Reviews ({reviews?.length || 0})</TabsTrigger>
                </TabsList>
                
                <TabsContent value="listings" className="grid grid-cols-1 sm:grid-cols-2 gap-8 animate-in fade-in slide-in-from-bottom-4">
                    {listings?.map(l => <ProductCard key={l.id} product={l} />)}
                    {(!listings || listings.length === 0) && <div className="col-span-full py-32 text-center bg-muted/20 rounded-[3rem] border-2 border-dashed italic opacity-30 font-bold uppercase text-sm tracking-widest">No active business listings.</div>}
                </TabsContent>

                <TabsContent value="social" className="max-w-xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4">
                    {socialPosts?.map(post => <SocialPostCard key={post.id} post={post} />)}
                    {(!socialPosts || socialPosts.length === 0) && <div className="py-32 text-center bg-muted/20 rounded-[3rem] border-2 border-dashed italic opacity-30 font-bold uppercase text-sm tracking-widest">No socializing posts shared.</div>}
                </TabsContent>

                <TabsContent value="reviews" className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
                    {reviews?.map(r => (
                        <Card key={r.id} className="rounded-3xl border-none shadow-lg bg-card p-8">
                            <div className="flex justify-between items-start mb-4">
                                <div className="flex items-center gap-4">
                                    <div className="h-10 w-10 bg-primary/10 rounded-full flex items-center justify-center font-black text-primary uppercase">{r.buyerName[0]}</div>
                                    <div>
                                        <p className="font-black italic uppercase tracking-tighter">{r.buyerName}</p>
                                        <div className="flex gap-0.5">{[...Array(5)].map((_, i) => <Star key={i} className={cn("h-3 w-3", i < r.rating ? "fill-yellow-500 text-yellow-500" : "text-muted opacity-20")} />)}</div>
                                    </div>
                                </div>
                                <span className="text-[10px] font-black uppercase opacity-30"><RelativeTime date={r.timestamp} /></span>
                            </div>
                            <p className="text-sm font-medium italic opacity-80">"{r.text}"</p>
                        </Card>
                    ))}
                    {(!reviews || reviews.length === 0) && <div className="py-32 text-center italic opacity-30 font-bold uppercase text-sm tracking-widest">No ecosystem reviews yet.</div>}
                </TabsContent>
            </Tabs>

            {selectedStory && (
                <StoryViewer story={selectedStory} onClose={() => setSelectedStory(null)} currentUserId={currentUser?.uid || ''} />
            )}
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
