'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
    ArrowLeft, 
    CheckCircle2, 
    Share2, 
    MoreVertical, 
    ShoppingBag, 
    Video, 
    Grid, 
    Gamepad2, 
    QrCode, 
    MessageSquare, 
    Eye, 
    Heart, 
    BadgeCheck, 
    Briefcase, 
    Tag, 
    ChevronDown, 
    ChevronUp, 
    Star, 
    Award, 
    Trophy,
    LayoutGrid,
    Radio,
    Users,
    Mic,
    Loader2,
    Plus,
    Zap,
    TrendingUp,
    MapPin
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { cn } from "@/lib/utils";
import { useFirebase, useCollection, useDoc, useMemoFirebase } from '@/firebase';
import { collection, query, where, limit, orderBy, doc, getDocs } from 'firebase/firestore';
import { audioManager } from '@/lib/audio-manager';
import { ProductCard } from '@/components/product-card';
import { SocialPostCard } from '@/components/social-post-card';
import { m, AnimatePresence } from 'framer-motion';

interface ProfileViewProps {
    userId: string;
}

/**
 * @fileOverview High-Fidelity Jefis User Profile implementation.
 * Features: Cost-optimized fetching, in-memory caching, and segmented high-density grids.
 */
export function ProfileView({ userId }: ProfileViewProps) {
    const router = useRouter();
    const { firestore, user: currentUser } = useFirebase() || {};
    const [activeTab, setActiveTab] = useState('all');
    const [showBioDetails, setShowBioDetails] = useState(false);
    
    // FIRESTORE COST CONTROL: In-memory client cache to prevent redundant reads
    const [tabCache, setTabCache] = useState<Record<string, any[]>>({});
    const [isTabLoading, setIsTabLoading] = useState(false);

    const isOwner = currentUser?.uid === userId;

    const userRef = useMemoFirebase(() => (firestore && userId ? doc(firestore, 'users', userId) : null), [firestore, userId]);
    const { data: profile, isLoading: isProfileLoading } = useDoc<any>(userRef);

    // FETCHING ENGINE with Cache Guard
    useEffect(() => {
        if (!firestore || tabCache[activeTab]) return;

        const fetchTabData = async () => {
            setIsTabLoading(true);
            try {
                let data: any[] = [];
                const limitVal = 12;

                if (activeTab === 'reels') {
                    const q = query(collection(firestore, 'reels_posts'), where('userId', '==', userId), limit(limitVal));
                    const snap = await getDocs(q);
                    data = snap.docs.map(d => ({ id: d.id, ...d.data() }));
                } else if (activeTab === 'socialize') {
                    const q = query(collection(firestore, 'social_posts'), where('userId', '==', userId), limit(limitVal));
                    const snap = await getDocs(q);
                    data = snap.docs.map(d => ({ id: d.id, ...d.data() }));
                } else if (activeTab === 'marketplace') {
                    const q = query(collection(firestore, 'marketplace_items'), where('userId', '==', userId), limit(limitVal));
                    const snap = await getDocs(q);
                    data = snap.docs.map(d => ({ id: d.id, ...d.data() }));
                }

                setTabCache(prev => ({ ...prev, [activeTab]: data }));
            } catch (e) {
                console.error("Tab Sync Failure:", e);
            } finally {
                setIsTabLoading(false);
            }
        };

        fetchTabData();
    }, [activeTab, userId, firestore, tabCache]);

    const handleBack = () => {
        audioManager.vibrate(10);
        router.back();
    };

    if (isProfileLoading) return (
        <div className="h-screen flex items-center justify-center bg-background">
            <Loader2 className="h-10 w-10 animate-spin text-primary opacity-20" />
        </div>
    );

    const displayName = profile?.displayName || 'JefisUser';

    return (
        <div className="min-h-screen bg-background flex flex-col animate-in fade-in duration-500">
            {/* 1. TOP BAR NAVIGATION */}
            <header className="fixed top-0 left-0 right-0 z-[100] h-16 bg-background/80 backdrop-blur-xl border-b px-4 flex items-center justify-between transition-all" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
                <div className="flex items-center gap-4">
                    <Button variant="ghost" size="icon" onClick={handleBack} className="rounded-full">
                        <ArrowLeft className="h-5 w-5" />
                    </Button>
                    <div className="hidden xs:flex items-center gap-2 bg-muted/50 px-3 py-1 rounded-full border border-primary/10">
                        <p className="text-[10px] font-black uppercase tracking-tighter text-primary">4.2K Views</p>
                        <div className="h-1 w-1 rounded-full bg-primary/20" />
                        <div className="flex items-center gap-1.5">
                            <div className="h-1.5 w-1.5 rounded-full bg-red-600 animate-pulse" />
                            <span className="text-[9px] font-black uppercase text-red-600">Live: Tech Talk</span>
                        </div>
                    </div>
                </div>
                
                <div className="flex items-center gap-1">
                    <Button variant="ghost" size="icon" className="rounded-full text-muted-foreground"><QrCode className="h-5 w-5" /></Button>
                    <Button variant="ghost" size="icon" className="rounded-full text-muted-foreground" onClick={() => router.push(`/messages/${userId}`)}><MessageSquare className="h-5 w-5" /></Button>
                    <Button variant="ghost" size="icon" className="rounded-full text-muted-foreground"><Share2 className="h-5 w-5" /></Button>
                    <Button variant="ghost" size="icon" className="rounded-full text-muted-foreground"><MoreVertical className="h-5 w-5" /></Button>
                </div>
            </header>

            <ScrollArea className="flex-1 mt-20">
                {/* 2. PROFILE HEADER CARD */}
                <div className="p-4 space-y-8">
                    <Card className="rounded-[3rem] border-none shadow-2xl bg-card overflow-hidden relative">
                        <div className="absolute top-0 right-0 p-10 opacity-5 rotate-12"><Zap className="h-48 w-48 text-primary" /></div>
                        <CardContent className="p-8 pt-10 flex flex-col items-center text-center relative z-10 space-y-6">
                            {/* Avatar Node */}
                            <div className="relative group">
                                <div className="h-32 w-32 rounded-full p-1.5 bg-gradient-to-tr from-primary to-orange-400 shadow-2xl transition-transform group-hover:scale-105">
                                    <Avatar className="h-full w-full border-4 border-card rounded-full overflow-hidden">
                                        <AvatarImage src={profile?.profilePictureUrl} className="object-cover" />
                                        <AvatarFallback className="text-4xl font-black italic bg-muted text-primary">{displayName[0]}</AvatarFallback>
                                    </Avatar>
                                </div>
                                <div className="absolute -bottom-1 -right-1 bg-green-500 h-8 w-8 rounded-full border-4 border-card flex items-center justify-center shadow-lg">
                                    <Zap className="h-4 w-4 text-white fill-current animate-pulse" />
                                </div>
                            </div>

                            {/* Identity Node */}
                            <div className="space-y-3">
                                <div className="flex flex-col items-center gap-1.5">
                                    <div className="flex items-center gap-2">
                                        <h2 className="text-3xl font-black italic uppercase tracking-tighter leading-none">{displayName}</h2>
                                        <CheckCircle2 className="h-6 w-6 text-blue-500 fill-current" />
                                    </div>
                                    <div className="flex flex-wrap justify-center gap-1.5">
                                        <IdentityBadge label="Verified" color="bg-blue-500" icon={<BadgeCheck className="h-2 w-2"/>} />
                                        <IdentityBadge label="Seller" color="bg-amber-500" icon={<Tag className="h-2 w-2"/>} />
                                        <IdentityBadge label="Job / Pro" color="bg-sky-500" icon={<Briefcase className="h-2 w-2"/>} />
                                    </div>
                                </div>

                                {/* Actions Node */}
                                <div className="flex items-center gap-3 py-2">
                                    <Button className="rounded-full h-12 px-10 bg-primary text-white font-black uppercase italic tracking-widest shadow-xl shadow-primary/20 active:scale-95 transition-all">
                                        {isOwner ? 'Edit Vibe' : 'Follow Node'}
                                    </Button>
                                    <div className="flex gap-2">
                                        <MetricCounter label="Posts" val={124} />
                                        <MetricCounter label="Followers" val="4.2K" />
                                        <MetricCounter label="Following" val={840} />
                                    </div>
                                </div>

                                {/* Bio Node */}
                                <div className="max-w-xs mx-auto space-y-2">
                                    <p className="text-sm font-medium leading-relaxed italic text-muted-foreground">
                                        {profile?.bio_snippet || "Game dev + UGC Creator | Exploring the Jefis Ecosystem from Dar es Salaam."}
                                    </p>
                                    <button 
                                        onClick={() => setShowBioDetails(!showBioDetails)}
                                        className="text-[9px] font-black uppercase tracking-widest text-primary flex items-center justify-center gap-1 mx-auto hover:opacity-100 transition-opacity"
                                    >
                                        {showBioDetails ? 'Hide Details' : 'Show Details'}
                                        {showBioDetails ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
                                    </button>
                                    
                                    <AnimatePresence>
                                        {showBioDetails && (
                                            <m.div 
                                                initial={{ height: 0, opacity: 0 }}
                                                animate={{ height: 'auto', opacity: 1 }}
                                                exit={{ height: 0, opacity: 0 }}
                                                className="overflow-hidden pt-2"
                                            >
                                                <div className="grid grid-cols-2 gap-2 text-left bg-muted/20 p-4 rounded-2xl border-2 border-dashed border-primary/10">
                                                    <BioMeta label="Location" val={profile?.city || 'Dar es Salaam'} icon={<MapPin className="h-3 w-3"/>} />
                                                    <BioMeta label="Joined" val="Oct 2024" icon={<Clock className="h-3 w-3"/>} />
                                                    <BioMeta label="Role" val={profile?.profession || 'Specialist'} icon={<Briefcase className="h-3 w-3"/>} />
                                                    <BioMeta label="Vibe" val="Analytical" icon={<Zap className="h-3 w-3"/>} />
                                                </div>
                                            </m.div>
                                        )}
                                    </AnimatePresence>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* 3. SEGMENTED TAB NAVIGATION */}
                    <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                        <TabsList className="w-full flex h-14 p-1 bg-muted/50 rounded-2xl border-none shadow-inner mb-8 sticky top-0 z-50 backdrop-blur-md overflow-x-auto scrollbar-hide">
                            <TabsTrigger value="all" className="flex-1 rounded-xl font-black uppercase text-[10px] tracking-widest gap-1.5 data-[state=active]:bg-background data-[state=active]:text-primary data-[state=active]:shadow-lg">
                                <LayoutGrid className="h-3.5 w-3.5" /> All
                            </TabsTrigger>
                            <TabsTrigger value="reels" className="flex-1 rounded-xl font-black uppercase text-[10px] tracking-widest gap-1.5 data-[state=active]:bg-background data-[state=active]:text-primary data-[state=active]:shadow-lg">
                                <Video className="h-3.5 w-3.5" /> Reels
                            </TabsTrigger>
                            <TabsTrigger value="socialize" className="flex-1 rounded-xl font-black uppercase text-[10px] tracking-widest gap-1.5 data-[state=active]:bg-background data-[state=active]:text-primary data-[state=active]:shadow-lg">
                                <MessageSquare className="h-3.5 w-3.5" /> Social
                            </TabsTrigger>
                            <TabsTrigger value="marketplace" className="flex-1 rounded-xl font-black uppercase text-[10px] tracking-widest gap-1.5 data-[state=active]:bg-background data-[state=active]:text-primary data-[state=active]:shadow-lg">
                                <ShoppingBag className="h-3.5 w-3.5" /> Market
                            </TabsTrigger>
                            <TabsTrigger value="others" className="flex-1 rounded-xl font-black uppercase text-[10px] tracking-widest gap-1.5 data-[state=active]:bg-background data-[state=active]:text-primary data-[state=active]:shadow-lg">
                                <Grid className="h-3.5 w-3.5" /> Others
                            </TabsTrigger>
                        </TabsList>

                        {/* CONTENT NODES */}
                        <div className="min-h-[400px]">
                            {isTabLoading && (
                                <div className="py-20 flex flex-col items-center justify-center gap-4 opacity-20">
                                    <Loader2 className="h-10 w-10 animate-spin text-primary" />
                                    <p className="text-[10px] font-black uppercase tracking-widest">Re-indexing Archive Node</p>
                                </div>
                            )}

                            {/* Tab 1: ALL */}
                            <TabsContent value="all" className="m-0 space-y-10 animate-in fade-in slide-in-from-bottom-2">
                                {/* Mixed Dashboard Row */}
                                <section className="space-y-6">
                                    <h3 className="text-sm font-black italic uppercase tracking-widest text-primary px-2 flex items-center gap-2">
                                        <TrendingUp className="h-4 w-4" /> Activity Dashboard
                                    </h3>
                                    <div className="grid grid-cols-2 gap-4">
                                        <Card className="rounded-[2.5rem] bg-indigo-950 text-white p-6 border-none shadow-xl relative overflow-hidden group">
                                            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform"><Gamepad2 className="h-16 w-16" /></div>
                                            <p className="text-[9px] font-black uppercase text-indigo-400 mb-1">Gaming Pulse</p>
                                            <div className="flex flex-col">
                                                <span className="text-3xl font-black italic tracking-tighter">3,950</span>
                                                <span className="text-[8px] font-bold opacity-40 uppercase">Arena Points</span>
                                            </div>
                                            <div className="mt-4 flex gap-4">
                                                <div><p className="text-[10px] font-black">38</p><p className="text-[7px] uppercase opacity-40">Stats</p></div>
                                                <div><p className="text-[10px] font-black">3</p><p className="text-[7px] uppercase opacity-40">Active</p></div>
                                            </div>
                                        </Card>
                                        <div className="grid gap-3">
                                            <AchievementItem icon="🏆" label="Master Linker" />
                                            <AchievementItem icon="✨" label="Top Trader" />
                                            <AchievementItem icon="🔥" label="30 Day Streak" />
                                        </div>
                                    </div>
                                </section>

                                {/* Pinned Content */}
                                <section className="space-y-4">
                                    <h3 className="text-xs font-black uppercase tracking-[0.4em] text-muted-foreground px-2">Featured Transmissions</h3>
                                    <div className="flex overflow-x-auto gap-4 pb-4 scrollbar-hide px-1">
                                        {[1, 2, 3].map(i => (
                                            <div key={i} className="min-w-[150px] aspect-[9/16] rounded-[2rem] bg-muted animate-pulse relative overflow-hidden">
                                                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                                            </div>
                                        ))}
                                    </div>
                                </section>
                            </TabsContent>

                            {/* Tab 2: REELS */}
                            <TabsContent value="reels" className="m-0 animate-in fade-in zoom-in-95">
                                <div className="grid grid-cols-3 gap-2">
                                    {tabCache['reels']?.map((reel, idx) => (
                                        <div key={reel.id || idx} className="aspect-[9/16] rounded-2xl bg-zinc-900 overflow-hidden relative group cursor-pointer shadow-lg active:scale-95 transition-all">
                                            <img src={reel.thumbnailUrl || reel.mediaUrl} className="w-full h-full object-cover opacity-80 group-hover:opacity-100" />
                                            <div className="absolute bottom-2 left-2 flex items-center gap-1.5 text-white drop-shadow-md">
                                                <Eye className="h-3 w-3" />
                                                <span className="text-[10px] font-black font-mono">1.2K</span>
                                            </div>
                                            <div className="absolute top-2 right-2 flex flex-col items-center gap-1 opacity-60">
                                                <Heart className="h-3.5 w-3.5 text-white" />
                                                <span className="text-[8px] font-black text-white">420</span>
                                            </div>
                                        </div>
                                    ))}
                                    {(!tabCache['reels'] || tabCache['reels'].length === 0) && !isTabLoading && (
                                        <div className="col-span-full py-32 text-center opacity-20 italic font-medium uppercase text-xs tracking-widest">No reels archived.</div>
                                    )}
                                </div>
                            </TabsContent>

                            {/* Tab 3: SOCIALIZE */}
                            <TabsContent value="socialize" className="m-0 space-y-6 animate-in fade-in slide-in-from-right-4">
                                {tabCache['socialize']?.map((post, idx) => (
                                    <SocialPostCard key={post.id || idx} post={post} />
                                ))}
                                {/* Mock Job / Group Cards */}
                                <Card className="rounded-[2.5rem] border-2 border-dashed border-indigo-100 bg-indigo-50/20 p-6 flex items-center justify-between group cursor-pointer hover:bg-indigo-50/40">
                                    <div className="flex items-center gap-4">
                                        <div className="h-14 w-14 rounded-2xl bg-indigo-600 flex items-center justify-center text-white shadow-xl group-hover:scale-110 transition-transform">
                                            <Briefcase className="h-7 w-7" />
                                        </div>
                                        <div>
                                            <h4 className="text-lg font-black italic uppercase tracking-tighter">UI Designer Wanted</h4>
                                            <p className="text-[10px] font-black uppercase text-indigo-600 tracking-widest">$500 Node • Remote</p>
                                        </div>
                                    </div>
                                    <ChevronRight className="h-5 w-5 text-indigo-200 group-hover:text-indigo-600" />
                                </Card>
                            </TabsContent>

                            {/* Tab 4: MARKETPLACE */}
                            <TabsContent value="marketplace" className="m-0 animate-in fade-in duration-500">
                                <div className="grid grid-cols-2 gap-4">
                                    {tabCache['marketplace']?.map((item, idx) => (
                                        <ProductCard key={item.id || idx} product={item} />
                                    ))}
                                    {(!tabCache['marketplace'] || tabCache['marketplace'].length === 0) && !isTabLoading && (
                                        <div className="col-span-full py-32 text-center opacity-20 flex flex-col items-center gap-4">
                                            <ShoppingBag className="h-12 w-12" />
                                            <p className="font-black uppercase text-[10px] tracking-widest">Inventory Silent</p>
                                        </div>
                                    )}
                                </div>
                            </TabsContent>

                            {/* Tab 5: OTHERS */}
                            <TabsContent value="others" className="m-0 space-y-10 animate-in fade-in slide-in-from-left-4">
                                <section className="space-y-6">
                                    <h3 className="text-sm font-black italic uppercase tracking-widest text-primary px-2 flex items-center gap-2">
                                        <Mic className="h-4 w-4" /> Podcast Sessions
                                    </h3>
                                    <div className="space-y-3">
                                        <PodcastRow title="Building Jefis v2" length="42:10" date="2 days ago" />
                                        <PodcastRow title="Marketplace Dynamics" length="18:45" date="1 week ago" />
                                    </div>
                                </section>

                                <section className="space-y-6">
                                    <h3 className="text-sm font-black italic uppercase tracking-widest text-primary px-2 flex items-center gap-2">
                                        <Radio className="h-4 w-4" /> Transmission Schedule
                                    </h3>
                                    <div className="bg-muted/20 p-6 rounded-[2.5rem] border-2 border-dashed flex items-center justify-between">
                                        <div className="flex items-center gap-4">
                                            <div className="h-10 w-10 bg-red-100 rounded-xl flex items-center justify-center text-red-600 animate-pulse">
                                                <Radio className="h-5 w-5" />
                                            </div>
                                            <div>
                                                <p className="font-bold text-sm">Strategic Live AMA</p>
                                                <p className="text-[10px] font-black uppercase opacity-40">Friday • 8:00 PM TZS</p>
                                            </div>
                                        </div>
                                        <Button size="sm" className="rounded-xl h-9 px-4 font-black uppercase text-[9px]">Notify Me</Button>
                                    </div>
                                </section>

                                <Card className="rounded-[3rem] border-none shadow-xl bg-slate-900 text-white p-10 text-center space-y-6 relative overflow-hidden">
                                    <div className="absolute top-0 right-0 p-8 opacity-10 rotate-12"><Trophy className="h-32 w-32" /></div>
                                    <div className="space-y-1">
                                        <h4 className="text-3xl font-black italic uppercase tracking-tighter">Arena Profile</h4>
                                        <p className="text-[10px] font-black uppercase tracking-widest text-primary">Tactical Analytics</p>
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="bg-white/5 p-4 rounded-2xl border border-white/5">
                                            <p className="text-[10px] opacity-40 uppercase font-black">Solo Wins</p>
                                            <p className="text-2xl font-black italic tracking-tighter">14</p>
                                        </div>
                                        <div className="bg-white/5 p-4 rounded-2xl border border-white/5">
                                            <p className="text-[10px] opacity-40 uppercase font-black">K/D Pulse</p>
                                            <p className="text-2xl font-black italic tracking-tighter text-primary">2.4</p>
                                        </div>
                                    </div>
                                    <Button className="w-full h-14 rounded-2xl font-black uppercase italic tracking-widest bg-primary text-white shadow-xl shadow-primary/20 gap-2">
                                        <Users className="h-4 w-4" /> Invite to Play
                                    </Button>
                                </Card>
                            </TabsContent>
                        </div>
                    </Tabs>
                </div>
                
                <footer className="py-20 text-center opacity-20 flex flex-col items-center gap-3">
                    <ShieldCheck className="h-8 w-8 text-primary" />
                    <span className="text-[9px] font-black uppercase tracking-[0.4em]">Identity Node Established</span>
                </footer>
            </ScrollArea>
        </div>
    );
}

function IdentityBadge({ label, color, icon }: { label: string, color: string, icon: React.ReactNode }) {
    return (
        <span className={cn("px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest flex items-center gap-1.5 text-white shadow-sm", color)}>
            {icon} {label}
        </span>
    );
}

function MetricCounter({ label, val }: { label: string, val: string | number }) {
    return (
        <div className="bg-muted/40 backdrop-blur-md px-4 py-2 rounded-2xl border border-primary/5 min-w-[70px]">
            <p className="text-base font-black italic tracking-tighter leading-none">{val}</p>
            <p className="text-[7px] font-bold uppercase text-muted-foreground tracking-widest mt-1">{label}</p>
        </div>
    );
}

function AchievementItem({ icon, label }: { icon: string, label: string }) {
    return (
        <div className="flex items-center gap-3 p-3 bg-muted/30 rounded-2xl border border-primary/5 hover:bg-muted/50 transition-all cursor-pointer group">
            <span className="text-xl group-hover:scale-110 transition-transform">{icon}</span>
            <span className="text-[9px] font-black uppercase tracking-widest opacity-60 group-hover:opacity-100">{label}</span>
        </div>
    );
}

function PodcastRow({ title, length, date }: { title: string, length: string, date: string }) {
    return (
        <div className="flex items-center justify-between p-4 bg-muted/10 rounded-2xl border border-transparent hover:border-primary/20 transition-all active:scale-[0.98] group">
            <div className="flex items-center gap-4">
                <div className="h-10 w-10 rounded-xl bg-background flex items-center justify-center shadow-sm group-hover:text-primary transition-colors">
                    <Mic className="h-5 w-5" />
                </div>
                <div>
                    <p className="font-bold text-sm truncate max-w-[150px]">{title}</p>
                    <p className="text-[8px] font-black uppercase opacity-40">{date} • {length}</p>
                </div>
            </div>
            <Button variant="ghost" size="icon" className="rounded-full h-8 w-8 text-primary opacity-0 group-hover:opacity-100"><ChevronRight /></Button>
        </div>
    );
}

function BioMeta({ label, val, icon }: { label: string, val: string, icon: React.ReactNode }) {
    return (
        <div className="space-y-1">
            <p className="text-[8px] font-black uppercase text-primary/40 flex items-center gap-1">
                {icon} {label}
            </p>
            <p className="text-[10px] font-bold truncate opacity-80 uppercase tracking-tighter">{val}</p>
        </div>
    );
}

function BioMetaHeader({ label, val, icon }: any) {
    return (
        <div className="space-y-1">
            <p className="text-[8px] font-black uppercase text-primary/40 flex items-center gap-1">
                {icon} {label}
            </p>
            <p className="text-[10px] font-bold truncate opacity-80 uppercase tracking-tighter">{val}</p>
        </div>
    );
}
