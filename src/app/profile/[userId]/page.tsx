'use client';

import React, { useMemo, useState, useRef } from 'react';
import { notFound, useRouter } from 'next/navigation';
import { collection, doc, query, where, orderBy, updateDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { updateProfile } from 'firebase/auth';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Edit, UserPlus, MessageCircle, ShoppingBag, Star, Clock, MapPin, Loader2, Heart, Phone, Camera, Sparkles, Users, Video, LayoutGrid } from 'lucide-react';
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

export default function ProfilePage({ params }: { params: Promise<{ userId: string }> }) {
    const { userId } = React.use(params);
    const { firestore, auth, storage, user: currentUser } = useFirebase();
    const router = useRouter();
    const { toast } = useToast();
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [isUploading, setIsUploading] = useState(false);

    const userDocRef = useMemoFirebase(() => (firestore && userId ? doc(firestore, 'users', userId) : null), [firestore, userId]);
    const sellerDocRef = useMemoFirebase(() => (firestore && userId ? doc(firestore, 'sellers', userId) : null), [firestore, userId]);

    const { data: userProfile, isLoading: isUserLoading } = useDoc<any>(userDocRef);
    const { data: dbSeller } = useDoc<Seller>(sellerDocRef);

    const isOwner = currentUser?.uid === userId;

    // Follow counts
    const followersRef = useMemoFirebase(() => (firestore && userId ? collection(firestore, 'users', userId, 'followers') : null), [firestore, userId]);
    const followingRef = useMemoFirebase(() => (firestore && userId ? collection(firestore, 'users', userId, 'following') : null), [firestore, userId]);
    
    const { data: followers } = useCollection(followersRef);
    const { data: following } = useCollection(followingRef);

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
        hobbies: userProfile?.hobbies || '',
        other_contacts: userProfile?.other_contacts || '',
        bio: userProfile?.bio_snippet || '',
        vibeStatus: userProfile?.vibeStatus || '',
        emoji_status: userProfile?.emoji_status || '🌿'
    }), [userId, userProfile, dbSeller]);

    // Data Queries
    const listingsQuery = useMemoFirebase(() => {
        if (!firestore || !userId) return null;
        return query(collection(firestore, 'phoneListings'), where('userId', '==', userId), orderBy('postedAt', 'desc'));
    }, [firestore, userId]);
    const { data: listings, isLoading: areListingsLoading } = useCollection<Product>(listingsQuery);

    const socialQuery = useMemoFirebase(() => {
        if (!firestore || !userId) return null;
        return query(collection(firestore, 'socialPosts'), where('userId', '==', userId), orderBy('createdAt', 'desc'));
    }, [firestore, userId]);
    const { data: socialPosts } = useCollection<any>(socialQuery);

    const reelsQuery = useMemoFirebase(() => {
        if (!firestore || !userId) return null;
        return query(collection(firestore, 'reels'), where('userId', '==', userId), orderBy('createdAt', 'desc'));
    }, [firestore, userId]);
    const { data: reels } = useCollection<any>(reelsQuery);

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

        if (!file.type.startsWith('image/')) {
            toast({ variant: 'destructive', title: "Invalid File", description: "Please select an image." });
            return;
        }

        setIsUploading(true);
        toast({ title: "Uploading Identity... 🌿", description: "Your profile picture is being updated." });

        try {
            const avatarRef = ref(storage, `avatars/${currentUser.uid}_${Date.now()}`);
            const uploadResult = await uploadBytes(avatarRef, file);
            const downloadUrl = await getDownloadURL(uploadResult.ref);

            await updateProfile(currentUser, { photoURL: downloadUrl });

            if (userDocRef) {
                await updateDoc(userDocRef, { profilePictureUrl: downloadUrl });
            }

            if (sellerDocRef) {
                await updateDoc(sellerDocRef, { avatarUrl: downloadUrl });
            }

            toast({ title: "Identity Updated! ✨", description: "Your new profile picture is now live." });
        } catch (error) {
            console.error("Avatar Upload Error:", error);
            toast({ variant: 'destructive', title: "Upload Failed", description: "We couldn't update your photo. Please try again." });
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
                            <AvatarFallback className="text-3xl font-black italic bg-muted text-muted-foreground">
                                {profile.displayName[0]}
                            </AvatarFallback>
                        </Avatar>
                        
                        {isOwner && (
                            <div 
                                className="absolute inset-0 flex flex-col items-center justify-center bg-black/40 rounded-full opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none cursor-pointer"
                                onClick={handleAvatarClick}
                            >
                                <Camera className="h-8 w-8 text-white mb-1" />
                                <span className="text-[8px] font-black text-white uppercase tracking-widest">Edit</span>
                            </div>
                        )}

                        {isUploading && (
                            <div className="absolute inset-0 flex items-center justify-center z-10">
                                <Loader2 className="h-8 w-8 text-primary animate-spin" />
                            </div>
                        )}
                        
                        <input 
                            type="file" 
                            ref={fileInputRef} 
                            className="hidden" 
                            accept="image/*" 
                            onChange={handleFileChange} 
                        />
                    </div>

                    <div className="flex-1 text-center md:text-left space-y-4">
                        <div>
                            <div className="flex items-center justify-center md:justify-start gap-3 mb-1">
                                <h1 className="text-5xl font-black italic uppercase tracking-tighter">{profile.displayName}</h1>
                                {isOwner && <Sparkles className="h-5 w-5 text-primary animate-pulse" />}
                            </div>
                            <div className="flex items-center justify-center md:justify-start gap-2">
                                <VerificationBadge status={profile.verifiedStatus} isLarge />
                                <Badge variant="outline" className="rounded-full gap-1 border-primary/20">
                                    <MapPin className="h-3 w-3" /> {profile.city}
                                </Badge>
                                {profile.vibeStatus && (
                                    <div className="bg-primary/10 text-primary px-3 py-1 rounded-full text-[10px] font-black uppercase italic flex items-center gap-1.5">
                                        <span>{profile.emoji_status}</span>
                                        <span>{profile.vibeStatus}</span>
                                    </div>
                                )}
                            </div>
                        </div>
                        <div className="flex flex-wrap justify-center md:justify-start gap-3">
                            <StatBadge icon={<Star className="fill-yellow-500 text-yellow-500" />} label="Rating" value={`${profile.rating}`} />
                            <StatBadge icon={<Users className="text-blue-500" />} label="Followers" value={followers?.length || 0} />
                            <StatBadge icon={<UserPlus className="text-green-500" />} label="Following" value={following?.length || 0} />
                            <StatBadge icon={<Clock className="text-muted-foreground" />} label="Joined" value={profile.joinedAt ? format(profile.joinedAt, 'MMM yyyy') : 'Recently'} />
                        </div>
                    </div>
                    <div className="flex gap-3">
                        {isOwner ? (
                            <Button className="rounded-2xl h-14 px-8 font-black uppercase tracking-tighter gap-2 shadow-xl bg-primary text-white" onClick={() => router.push('/profile/edit')}><Edit className="h-5 w-5" /> Edit Vibe</Button>
                        ) : (
                            <>
                                <Button variant="outline" className="rounded-2xl h-14 w-14 p-0 border-2 border-primary/20"><UserPlus className="h-6 w-6" /></Button>
                                <Button className="rounded-2xl h-14 px-8 font-black uppercase tracking-tighter gap-2 shadow-xl bg-primary text-white" onClick={() => router.push(`/messages/${userId}`)}><MessageCircle className="h-6 w-6" /> Chat</Button>
                            </>
                        )}
                    </div>
                </CardHeader>
                
                {(profile.hobbies || profile.other_contacts || profile.bio) && (
                    <CardContent className="px-10 pb-10 grid md:grid-cols-2 gap-8 border-t border-primary/5 pt-10">
                        <div className="space-y-4">
                            <div className="bg-background/40 p-5 rounded-[2rem] border border-white/50 shadow-inner">
                                <p className="text-[10px] font-black uppercase tracking-widest text-primary mb-2 flex items-center gap-1.5"><Heart className="h-3 w-3" /> Passions & Hobbies</p>
                                <p className="text-sm font-medium italic">"{profile.hobbies || 'Exploring the Jefis ecosystem...'}"</p>
                            </div>
                            <div className="bg-background/40 p-5 rounded-[2rem] border border-white/50 shadow-inner">
                                <p className="text-[10px] font-black uppercase tracking-widest text-primary mb-2 flex items-center gap-1.5"><Phone className="h-3 w-3" /> Extra Contact Info</p>
                                <p className="text-sm font-bold">{profile.other_contacts || 'See primary message options above'}</p>
                            </div>
                        </div>
                        <div className="bg-background/60 p-6 rounded-[2.5rem] border-2 border-dashed border-primary/10 flex items-center">
                            <p className="text-lg leading-relaxed font-medium text-foreground/80 italic">
                                {profile.bio ? `"${profile.bio}"` : "This member is active in the community but hasn't updated their story yet."}
                            </p>
                        </div>
                    </CardContent>
                )}
            </Card>

            <Tabs defaultValue="listings" className="w-full">
                <TabsList className="flex h-14 bg-muted/50 p-1 rounded-full w-full max-w-2xl mx-auto mb-12">
                    <TabsTrigger value="listings" className="flex-1 rounded-full font-black uppercase tracking-tighter gap-2">
                        <ShoppingBag className="h-4 w-4" /> Listings ({listings?.length || 0})
                    </TabsTrigger>
                    <TabsTrigger value="social" className="flex-1 rounded-full font-black uppercase tracking-tighter gap-2">
                        <LayoutGrid className="h-4 w-4" /> Social ({socialPosts?.length || 0})
                    </TabsTrigger>
                    <TabsTrigger value="reels" className="flex-1 rounded-full font-black uppercase tracking-tighter gap-2">
                        <Video className="h-4 w-4" /> Reels ({reels?.length || 0})
                    </TabsTrigger>
                    <TabsTrigger value="reviews" className="flex-1 rounded-full font-black uppercase tracking-tighter gap-2">
                        <Star className="h-4 w-4" /> Reviews ({reviews?.length || 0})
                    </TabsTrigger>
                </TabsList>
                
                <TabsContent value="listings" className="animate-in fade-in slide-in-from-bottom-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                        {listings?.map(l => <ProductCard key={l.id} product={l} />)}
                        {(!listings || listings.length === 0) && (
                            <div className="col-span-full py-32 text-center bg-muted/20 rounded-[3rem] border-2 border-dashed">
                                <ShoppingBag className="h-12 w-12 mx-auto opacity-10 mb-4" />
                                <p className="italic opacity-30 font-bold uppercase text-sm tracking-widest">No active business listings yet.</p>
                            </div>
                        )}
                    </div>
                </TabsContent>

                <TabsContent value="social" className="animate-in fade-in slide-in-from-bottom-4">
                    <div className="max-w-xl mx-auto space-y-8">
                        {socialPosts?.map(post => <SocialPostCard key={post.id} post={post} />)}
                        {(!socialPosts || socialPosts.length === 0) && (
                            <div className="py-32 text-center bg-muted/20 rounded-[3rem] border-2 border-dashed">
                                <LayoutGrid className="h-12 w-12 mx-auto opacity-10 mb-4" />
                                <p className="italic opacity-30 font-bold uppercase text-sm tracking-widest">No socializing posts shared yet.</p>
                            </div>
                        )}
                    </div>
                </TabsContent>

                <TabsContent value="reels" className="animate-in fade-in slide-in-from-bottom-4">
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                        {reels?.map(reel => (
                            <div key={reel.id} className="aspect-[9/16] rounded-3xl overflow-hidden bg-black relative group shadow-lg">
                                <video src={reel.videoUrl} className="h-full w-full object-cover opacity-80" />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                                <div className="absolute bottom-4 left-4 right-4">
                                    <p className="text-white text-[10px] font-bold line-clamp-1 truncate">{reel.title}</p>
                                </div>
                                <Button variant="ghost" size="icon" className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/20 backdrop-blur-md opacity-0 group-hover:opacity-100 transition-opacity" onClick={() => router.push('/reels')}>
                                    <Video className="h-6 w-6 text-white" />
                                </Button>
                            </div>
                        ))}
                        {(!reels || reels.length === 0) && (
                            <div className="col-span-full py-32 text-center bg-muted/20 rounded-[3rem] border-2 border-dashed">
                                <Video className="h-12 w-12 mx-auto opacity-10 mb-4" />
                                <p className="italic opacity-30 font-bold uppercase text-sm tracking-widest">No immersive reels published.</p>
                            </div>
                        )}
                    </div>
                </TabsContent>

                <TabsContent value="reviews" className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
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
                                <span className="text-[10px] font-black uppercase opacity-30">
                                  {r.timestamp?.toDate ? <RelativeTime date={r.timestamp.toDate()} /> : 'Recently'}
                                </span>
                            </div>
                            <p className="text-sm font-medium italic opacity-80 leading-relaxed">"{r.text}"</p>
                        </Card>
                    ))}
                    {(!reviews || reviews.length === 0) && <div className="py-32 text-center italic opacity-30 font-bold uppercase text-sm tracking-widest">No ecosystem reviews yet.</div>}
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
