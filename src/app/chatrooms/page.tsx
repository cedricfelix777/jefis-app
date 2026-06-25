'use client';

import React, { useState, useMemo } from 'react';
import { useFirebase, useCollection, useMemoFirebase, useDoc } from '@/firebase';
import { collection, query, where, orderBy, serverTimestamp, Timestamp, limit, doc, getDocs } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { 
    MessageSquare, 
    Plus, 
    Users, 
    Clock, 
    ShieldCheck, 
    Search, 
    Loader2, 
    TrendingUp,
    Zap,
    Image as ImageIcon,
    AlertCircle,
    ArrowRight,
    Filter,
    Flame,
    Sparkles,
    X,
    ChevronDown,
    Timer,
    Globe,
    Lock,
    UserPlus
} from 'lucide-react';
import { 
    Sheet, 
    SheetContent, 
    SheetHeader, 
    SheetTitle, 
    SheetTrigger, 
    SheetFooter, 
    SheetDescription 
} from '@/components/ui/sheet';
import { 
    Select, 
    SelectContent, 
    SelectItem, 
    SelectTrigger, 
    SelectValue 
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { useRouter, useSearchParams } from 'next/navigation';
import Image from 'next/image';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { formatDistanceToNow } from 'date-fns';
import { cn } from '@/lib/utils';
import { addDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { ScrollArea } from '@/components/ui/scroll-area';
import { triggerNotification } from '@/lib/notifications';

/**
 * @fileOverview Refined Chatrooms Hub.
 * Enhanced with Audience Visibility Controls and Protocol Guards.
 */

const CATEGORIES = [
    { id: 'all', label: 'All Chats', icon: <Flame className="h-3.5 w-3.5" />, topics: [] },
    { id: 'arena', label: 'News & Sports', icon: <Zap className="h-3.5 w-3.5" />, topics: ["Politics", "Football", "Other Sports"] },
    { id: 'vibe', label: 'Fun & Style', icon: <Sparkles className="h-3.5 w-3.5" />, topics: ["Gossips", "Fashion", "Movies", "Songs", "Other Entertainment"] },
    { id: 'trade', label: 'Business', icon: <TrendingUp className="h-3.5 w-3.5" />, topics: ["Technology & Innovation", "Business", "International Affairs"] },
    { id: 'life', label: 'Life', icon: <Users className="h-3.5 w-3.5" />, topics: ["Relationships", "Aspirational", "Travel & Nature"] }
];

const ALL_TOPICS = [
    "Politics", "Football", "Other Sports", "Gossips", "Fashion", "Movies", 
    "Songs", "Other Entertainment", "Technology & Innovation", "Relationships", 
    "Business", "International Affairs", "Aspirational", "Travel & Nature"
];

const LIFESPAN_OPTIONS = [
    { label: "1 Hour", value: "1" },
    { label: "5 Hours", value: "5" },
    { label: "24 Hours (1 Day)", value: "24" },
    { label: "48 Hours (2 Days)", value: "48" },
    { label: "72 Hours (3 Days)", value: "72" }
];

export default function ChatroomsHub() {
    const { firestore, user, storage } = useFirebase();
    const { toast } = useToast();
    const router = useRouter();
    const searchParams = useSearchParams();
    const actionParam = searchParams.get('action');

    const [selectedCatId, setSelectedCatId] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [isCreateOpen, setIsCreateOpen] = useState(actionParam === 'create');
    const [isUploading, setIsUploading] = useState(false);
    const [imageFile, setImageFile] = useState<{ file: File; preview: string } | null>(null);
    const [visibility, setVisibility] = useState('public');

    const userRef = useMemoFirebase(() => (firestore && user ? doc(firestore, 'users', user.uid) : null), [firestore, user]);
    const { data: userData } = useDoc<any>(userRef);
    const userCity = userData?.workCity || userData?.city;

    const roomsRef = useMemoFirebase(() => {
        if (!firestore) return null;
        return collection(firestore, 'chatrooms');
    }, [firestore]);

    // Discovery Feed: Only Public nodes. Private and Circle nodes are hidden from discovery.
    const activeRoomsQuery = useMemoFirebase(() => {
        if (!roomsRef) return null;
        
        let q = query(
            roomsRef,
            where('status', '==', 'active'),
            where('visibility', '==', 'public'),
            orderBy('participantCount', 'desc'),
            orderBy('lastMessageAt', 'desc'),
            limit(50)
        );

        const currentCat = CATEGORIES.find(c => c.id === selectedCatId);
        if (currentCat && currentCat.id !== 'all') {
            q = query(
                roomsRef,
                where('status', '==', 'active'),
                where('visibility', '==', 'public'),
                where('topic', 'in', currentCat.topics),
                orderBy('participantCount', 'desc'),
                orderBy('lastMessageAt', 'desc'),
                limit(50)
            );
        }

        return q;
    }, [roomsRef, selectedCatId]);

    const { data: rooms, isLoading } = useCollection<any>(activeRoomsQuery);

    const filteredRooms = useMemo(() => {
        if (!rooms) return [];
        let list = [...rooms];

        const now = Date.now();
        list = list.filter(r => {
            const exp = r.expiresAt?.toDate ? r.expiresAt.toDate().getTime() : new Date(r.expiresAt).getTime();
            return exp > now;
        });

        if (selectedCatId === 'all' && userCity) {
            list.sort((a, b) => {
                const aNear = a.location?.city === userCity;
                const bNear = b.location?.city === userCity;
                if (aNear && !bNear) return -1;
                if (!aNear && bNear) return 1;
                return b.participantCount - a.participantCount;
            });
        }

        const term = searchQuery.toLowerCase().trim();
        if (term) {
            list = list.filter(r => 
                r.heading?.toLowerCase().includes(term) || 
                r.topic?.toLowerCase().includes(term)
            );
        }
        return list;
    }, [rooms, searchQuery, selectedCatId, userCity]);

    const handleCreateRoom = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!user || !firestore) return router.push('/login');

        const formData = new FormData(e.currentTarget);
        const heading = formData.get('heading') as string;
        const description = formData.get('description') as string;
        const topic = formData.get('topic') as string;
        const lifespanHours = parseInt(formData.get('lifespan') as string || '72');
        const caption = formData.get('caption') as string;

        setIsUploading(true);

        try {
            let imageUrl = "";
            if (imageFile) {
                const storageRef = ref(storage!, `chatrooms/${user.uid}/${Date.now()}_${imageFile.file.name}`);
                const res = await uploadBytes(storageRef, imageFile.file);
                imageUrl = await getDownloadURL(res.ref);
            }

            const expiresAt = new Date();
            expiresAt.setHours(expiresAt.getHours() + lifespanHours);

            const newRoom = {
                heading,
                description,
                topic,
                visibility,
                lifespanHours,
                imageUrl,
                imageCaption: caption,
                creatorId: user.uid,
                creatorName: user.displayName || "Member",
                creatorAvatar: user.photoURL || "",
                createdAt: serverTimestamp(),
                expiresAt: Timestamp.fromDate(expiresAt),
                participantCount: 1,
                lastMessageAt: serverTimestamp(),
                status: "active",
                location: {
                    city: userCity || "Global",
                }
            };

            const docRef = await addDocumentNonBlocking(roomsRef!, newRoom);
            if (docRef) {
                // If visibility is circle, notify followers
                if (visibility === 'circle' && user.uid) {
                    const followersSnap = await getDocs(collection(firestore, 'users', user.uid, 'followers'));
                    followersSnap.forEach(fDoc => {
                        triggerNotification({
                            receiverId: fDoc.id,
                            title: "Circle Invitation 🌿",
                            body: `${user.displayName} started a private circle chat: "${heading}"`,
                            data: { type: 'chatroom', roomId: docRef.id } }
                        );
                    });
                }

                toast({ title: visibility === 'private' ? "Private Link Generated 🔗" : "Room Live! 💬" });
                setIsCreateOpen(false);
                setImageFile(null);
                router.push(`/chatrooms/${docRef.id}`);
            }
        } catch (error) {
            toast({ variant: 'destructive', title: "Signal Error" });
        } finally {
            setIsUploading(false);
        }
    };

    return (
        <div className="container max-w-6xl mx-auto py-12 px-4 pb-32 space-y-10 animate-in fade-in duration-500">
            <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                <div className="flex items-center gap-4">
                    <div className="h-14 w-14 rounded-[1.5rem] bg-green-500/10 flex items-center justify-center text-green-600 shadow-inner">
                        <MessageSquare className="h-8 w-8" />
                    </div>
                    <div>
                        <h1 className="text-4xl font-black italic uppercase tracking-tighter text-green-600 leading-none">Chat Rooms</h1>
                        <p className="text-sm text-muted-foreground mt-1 font-medium italic">Discover public topics or establish your private circle.</p>
                    </div>
                </div>
                <Sheet open={isCreateOpen} onOpenChange={setIsCreateOpen}>
                    <SheetTrigger asChild>
                        <Button size="lg" className="rounded-2xl h-14 px-8 font-black uppercase italic shadow-xl bg-green-600 gap-2">
                            <Plus className="h-5 w-5" /> Start a Chat
                        </Button>
                    </SheetTrigger>
                    <SheetContent side="bottom" className="h-[95vh] rounded-t-[3rem] border-none p-0 overflow-hidden bg-background z-[2000]">
                        <div className="flex flex-col h-full">
                            <SheetHeader className="p-8 border-b bg-green-600 text-white text-center relative shrink-0">
                                <div className="absolute top-4 left-1/2 -translate-x-1/2 w-12 h-1.5 rounded-full bg-white/20" />
                                <SheetTitle className="text-3xl font-black italic uppercase tracking-tighter text-white">Initialize Topic</SheetTitle>
                                <SheetDescription className="text-green-50 font-medium italic">Establish a community discussion node with visibility rules.</SheetDescription>
                            </SheetHeader>

                            <ScrollArea className="flex-1">
                                <form id="create-topic-form" onSubmit={handleCreateRoom} className="p-8 space-y-10 pb-40">
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                        <div className="space-y-2">
                                            <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Room Category</Label>
                                            <Select name="topic" required>
                                                <SelectTrigger className="h-14 rounded-2xl bg-muted/40 border-none shadow-inner font-bold text-green-600">
                                                    <SelectValue placeholder="Select" />
                                                </SelectTrigger>
                                                <SelectContent className="rounded-2xl z-[3000]">
                                                    {ALL_TOPICS.map(topic => (
                                                        <SelectItem key={topic} value={topic} className="rounded-xl font-bold">{topic}</SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            <p className="text-[11px] text-foreground/70 font-medium mt-1.5 px-1 italic leading-tight">Select a specific niche for your community node.</p>
                                        </div>

                                        <div className="space-y-2">
                                            <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Audience</Label>
                                            <Select value={visibility} onValueChange={setVisibility}>
                                                <SelectTrigger className="h-14 rounded-2xl bg-muted/40 border-none shadow-inner font-bold">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent className="rounded-2xl z-[3000]">
                                                    <SelectItem value="public" className="rounded-xl font-bold"><Globe className="h-3 w-3 inline mr-2 text-blue-500" /> Public</SelectItem>
                                                    <SelectItem value="circle" className="rounded-xl font-bold"><UserPlus className="h-3 w-3 inline mr-2 text-green-600" /> Circle Only (my followers and following)</SelectItem>
                                                    <SelectItem value="private" className="rounded-xl font-bold"><Lock className="h-3 w-3 inline mr-2 text-red-500" /> Private (Link)</SelectItem>
                                                </SelectContent>
                                            </Select>
                                            <p className="text-[11px] text-foreground/70 font-medium mt-1.5 px-1 italic leading-tight">Controls discoverability: Open to all, restricted to circle, or hidden link-only.</p>
                                        </div>

                                        <div className="space-y-2">
                                            <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Signal Lifespan</Label>
                                            <Select name="lifespan" defaultValue="72">
                                                <SelectTrigger className="h-14 rounded-2xl bg-muted/40 border-none shadow-inner font-bold">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent className="rounded-2xl z-[3000]">
                                                    {LIFESPAN_OPTIONS.map(opt => (
                                                        <SelectItem key={opt.value} value={opt.value} className="rounded-xl font-bold">{opt.label}</SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            <p className="text-[11px] text-foreground/70 font-medium mt-1.5 px-1 italic leading-tight">Transmission node vanishes after this duration. Members receive expiry alerts.</p>
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Room Heading</Label>
                                        <Input name="heading" placeholder="e.g. Discussing Ecosystem Standards" required maxLength={100} className="h-14 rounded-2xl bg-muted/40 border-none shadow-inner font-bold" />
                                    </div>

                                    <div className="space-y-2">
                                        <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Description</Label>
                                        <Textarea name="description" placeholder="Brief context for the members..." maxLength={300} className="rounded-2xl min-h-[120px] bg-muted/40 border-none shadow-inner p-5" />
                                    </div>

                                    <div className="space-y-4">
                                        <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Visual Anchor</Label>
                                        <div 
                                            className="aspect-video rounded-[2rem] border-4 border-dashed border-muted flex flex-col items-center justify-center relative overflow-hidden bg-muted/20 cursor-pointer"
                                            onClick={() => document.getElementById('room-image-input')?.click()}
                                        >
                                            {imageFile ? (
                                                <Image src={imageFile.preview} alt="Preview" fill sizes="600px" className="object-cover" />
                                            ) : (
                                                <div className="text-center opacity-40">
                                                    <ImageIcon className="h-12 w-12 mx-auto mb-2" />
                                                    <span className="text-[10px] font-black uppercase tracking-widest">Archive Photo</span>
                                                </div>
                                            )}
                                        </div>
                                        <input id="room-image-input" type="file" className="hidden" accept="image/*" onChange={(e) => {
                                            const file = e.target.files?.[0];
                                            if (file) setImageFile({ file, preview: URL.createObjectURL(file) });
                                        }} />
                                    </div>
                                </form>
                            </ScrollArea>

                            <div className="p-8 border-t bg-muted/10 absolute bottom-0 left-0 right-0 z-50 backdrop-blur-md">
                                <Button 
                                    form="create-topic-form"
                                    type="submit" 
                                    className="w-full h-16 rounded-[1.5rem] font-black uppercase italic tracking-widest shadow-2xl bg-green-600 hover:bg-green-700 transition-all active:scale-95" 
                                    disabled={isUploading}
                                >
                                    {isUploading ? <Loader2 className="h-6 w-6 animate-spin" /> : "Deploy Transmission"}
                                </Button>
                            </div>
                        </div>
                    </SheetContent>
                </Sheet>
            </header>

            <div className="space-y-6">
                <div className="relative group">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground group-focus-within:text-green-600 transition-colors" />
                    <Input 
                        placeholder="Search for a public topic..." 
                        value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                        className="h-14 pl-12 rounded-[1.8rem] border-none bg-muted/40 shadow-inner font-bold"
                    />
                </div>

                <Tabs value={selectedCatId} onValueChange={setSelectedCatId} className="w-full">
                    <TabsList className="flex flex-wrap h-auto p-2 bg-muted/20 rounded-[2.5rem] border-none shadow-inner w-full gap-2 justify-center">
                        {CATEGORIES.map(cat => (
                            <TabsTrigger 
                                key={cat.id} 
                                value={cat.id} 
                                className="rounded-full data-[state=active]:bg-background data-[state=active]:text-green-600 font-black uppercase text-[10px] tracking-widest px-6 py-2.5 shadow-sm border-2 border-transparent data-[state=active]:border-green-500/10"
                            >
                                {cat.label}
                            </TabsTrigger>
                        ))}
                    </TabsList>

                    <div className="pt-8">
                        {isLoading ? (
                            <div className="py-24 flex flex-col items-center justify-center gap-4">
                                <Loader2 className="h-10 w-10 animate-spin text-green-600" />
                                <p className="text-[10px] font-black uppercase tracking-widest opacity-40">Loading Signal...</p>
                            </div>
                        ) : filteredRooms.length > 0 ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                                {filteredRooms.map(room => (
                                    <RoomCard key={room.id} room={room} />
                                ))}
                            </div>
                        ) : (
                            <div className="py-32 text-center bg-muted/20 rounded-[3rem] border-2 border-dashed">
                                <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto opacity-10 mb-4" />
                                <h3 className="text-xl font-black italic uppercase tracking-tighter opacity-40">No Nodes Active</h3>
                                <p className="text-sm text-muted-foreground font-medium max-w-xs mx-auto">All public rooms matching your criteria have expired. Start a new one!</p>
                            </div>
                        )}
                    </div>
                </Tabs>
            </div>
        </div>
    );
}

function RoomCard({ room }: { room: any }) {
    const expiresAt = room.expiresAt?.toDate ? room.expiresAt.toDate() : new Date(room.expiresAt);
    const timeRemaining = formatDistanceToNow(expiresAt);

    return (
        <Card className="h-full rounded-[2.5rem] border-2 border-muted/30 transition-all hover:shadow-2xl hover:-translate-y-1 group relative overflow-hidden flex flex-col bg-card">
            {room.imageUrl && (
                <div className="relative aspect-video w-full">
                    <Image src={room.imageUrl} alt={room.heading} fill sizes="(max-width: 768px) 100vw, 400px" className="object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                </div>
            )}
            <CardHeader className={cn("p-8 pb-4", room.imageUrl && "absolute bottom-16 left-0 right-0 z-10 text-white")}>
                <div className="flex justify-between items-start mb-2">
                    <div className="bg-green-600/90 backdrop-blur-md text-white text-[9px] font-black uppercase tracking-widest px-3 py-1 rounded-full shadow-lg">
                        {room.topic}
                    </div>
                    {room.visibility !== 'public' && (
                        <div className="bg-black/40 backdrop-blur-md text-white p-1.5 rounded-full border border-white/20">
                            {room.visibility === 'circle' ? <Users className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />}
                        </div>
                    )}
                </div>
                <CardTitle className={cn("text-2xl font-black italic uppercase tracking-tighter leading-none line-clamp-2", room.imageUrl ? "text-white" : "text-foreground")}>
                    {room.heading}
                </CardTitle>
            </CardHeader>
            <CardContent className={cn("px-8 pb-4 flex-1", room.imageUrl ? "pt-24 mt-4" : "")}>
                <p className="text-sm text-muted-foreground font-medium line-clamp-3 italic mb-6">"{room.description || 'Join the talk...'}"</p>
                
                <div className="flex flex-col gap-3 pt-4 border-t border-dashed">
                    <div className="flex items-center justify-between">
                         <div className="flex items-center gap-2">
                            <Users className="h-4 w-4 text-green-600" />
                            <span className="text-[10px] font-black uppercase tracking-widest opacity-60">{room.participantCount} People</span>
                         </div>
                         <div className="flex items-center gap-2 text-red-500">
                            <Clock className="h-4 w-4 animate-pulse" />
                            <span className="text-[10px] font-black uppercase tracking-widest">{timeRemaining} left</span>
                         </div>
                    </div>
                </div>
            </CardContent>
            <CardFooter className="p-8 pt-0">
                <Button className="w-full h-12 rounded-xl bg-green-600 font-black uppercase italic tracking-widest shadow-lg" asChild>
                    <a href={`/chatrooms/${room.id}`}>Enter Node</a>
                </Button>
            </CardFooter>
        </Card>
    );
}
