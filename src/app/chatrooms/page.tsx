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

/**
 * @fileOverview Chatrooms Hub.
 * Optimized with Atomic Query Slices and limit(50) to prevent background node lag.
 */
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

    // Optimized Collection Pulse
    const activeRoomsQuery = useMemoFirebase(() => {
        if (!firestore) return null;
        const roomsRef = collection(firestore, 'chatrooms');
        
        // Tier 1 Filter: Expiry & Status
        let q = query(
            roomsRef,
            where('status', '==', 'active'),
            where('visibility', '==', 'public'),
            orderBy('participantCount', 'desc'),
            orderBy('lastMessageAt', 'desc'),
            limit(50) // HARD LIMIT: Protects UI thread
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
    }, [firestore, selectedCatId]);

    const { data: rooms, isLoading } = useCollection<any>(activeRoomsQuery);

    const filteredRooms = useMemo(() => {
        if (!rooms) return [];
        let list = [...rooms];

        // Tier 2 Filter: Secondary Temporal Pass
        const now = Date.now();
        list = list.filter(r => {
            const exp = r.expiresAt?.toDate ? r.expiresAt.toDate().getTime() : new Date(r.expiresAt).getTime();
            return exp > now;
        });

        // Search Filter (In-Memory for 0ms latency)
        const term = searchQuery.toLowerCase().trim();
        if (term) {
            list = list.filter(r => 
                r.heading?.toLowerCase().includes(term) || 
                r.topic?.toLowerCase().includes(term)
            );
        }
        return list;
    }, [rooms, searchQuery]);

    const handleCreateRoom = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!user || !firestore) return router.push('/login');

        const formData = new FormData(e.currentTarget);
        const heading = formData.get('heading') as string;
        const topic = formData.get('topic') as string;
        const lifespanHours = parseInt(formData.get('lifespan') as string || '72');

        setIsUploading(true);

        try {
            let imageUrl = "";
            if (imageFile) {
                const storageRef = ref(storage!, `chatrooms/${user.uid}/${Date.now()}`);
                const res = await uploadBytes(storageRef, imageFile.file);
                imageUrl = await getDownloadURL(res.ref);
            }

            const expiresAt = new Date();
            expiresAt.setHours(expiresAt.getHours() + lifespanHours);

            const newRoom = {
                heading,
                topic,
                visibility,
                imageUrl,
                creatorId: user.uid,
                creatorName: user.displayName || "Member",
                creatorAvatar: user.photoURL || "",
                createdAt: serverTimestamp(),
                expiresAt: Timestamp.fromDate(expiresAt),
                participantCount: 1,
                lastMessageAt: serverTimestamp(),
                status: "active",
                location: { city: userCity || "Global" }
            };

            const docRef = await addDocumentNonBlocking(collection(firestore, 'chatrooms'), newRoom);
            if (docRef) {
                toast({ title: "Topic Live! 💬" });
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
                        <p className="text-sm text-muted-foreground mt-1 font-medium italic">High-speed community nodes.</p>
                    </div>
                </div>
                <Sheet open={isCreateOpen} onOpenChange={setIsCreateOpen}>
                    <SheetTrigger asChild>
                        <Button size="lg" className="rounded-2xl h-14 px-8 font-black uppercase italic shadow-xl bg-green-600 gap-2">
                            <Plus className="h-5 w-5" /> Start a Chat
                        </Button>
                    </SheetTrigger>
                    <SheetContent side="bottom" className="h-[95vh] rounded-t-[3rem] border-none p-0 overflow-hidden bg-background z-[2000]">
                        <ScrollArea className="h-full">
                            <form onSubmit={handleCreateRoom} className="p-8 space-y-10 pb-40">
                                <SheetHeader className="text-center">
                                    <SheetTitle className="text-3xl font-black italic uppercase tracking-tighter">Initialize Topic</SheetTitle>
                                    <SheetDescription>Establish a community discussion node.</SheetDescription>
                                </SheetHeader>
                                
                                <div className="space-y-6">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="space-y-2">
                                            <Label className="text-[10px] font-black uppercase opacity-60">Category</Label>
                                            <Select name="topic" required>
                                                <SelectTrigger className="h-12 rounded-xl"><SelectValue placeholder="Select" /></SelectTrigger>
                                                <SelectContent>{ALL_TOPICS.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
                                            </Select>
                                        </div>
                                        <div className="space-y-2">
                                            <Label className="text-[10px] font-black uppercase opacity-60">Visibility</Label>
                                            <Select value={visibility} onValueChange={setVisibility}>
                                                <SelectTrigger className="h-12 rounded-xl"><SelectValue /></SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="public">Public</SelectItem>
                                                    <SelectItem value="private">Private (Link)</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-[10px] font-black uppercase opacity-60">Heading</Label>
                                        <Input name="heading" required maxLength={100} className="h-12 rounded-xl" />
                                    </div>
                                    <Button type="submit" disabled={isUploading} className="w-full h-16 rounded-2xl font-black uppercase italic bg-green-600">
                                        {isUploading ? <Loader2 className="animate-spin" /> : "Deploy Topic"}
                                    </Button>
                                </div>
                            </form>
                        </ScrollArea>
                    </SheetContent>
                </Sheet>
            </header>

            <div className="space-y-6">
                <div className="relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <Input 
                        placeholder="Search for a public topic..." 
                        value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                        className="h-14 pl-12 rounded-[1.8rem] border-none bg-muted/40 shadow-inner font-bold"
                    />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {isLoading ? (
                        <div className="col-span-full py-24 flex flex-col items-center justify-center gap-4">
                            <Loader2 className="h-10 w-10 animate-spin text-green-600" />
                            <p className="text-[10px] font-black uppercase tracking-widest opacity-40">Syncing Signal...</p>
                        </div>
                    ) : filteredRooms.length > 0 ? (
                        filteredRooms.map(room => (
                            <RoomCard key={room.id} room={room} />
                        ))
                    ) : (
                        <div className="col-span-full py-32 text-center bg-muted/20 rounded-[3rem] border-2 border-dashed">
                            <AlertCircle className="h-12 w-12 mx-auto opacity-10 mb-4" />
                            <p className="text-sm text-muted-foreground font-medium uppercase tracking-widest opacity-40">No Nodes Active</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

function RoomCard({ room }: { room: any }) {
    const expiresAt = room.expiresAt?.toDate ? room.expiresAt.toDate() : new Date(room.expiresAt);
    const timeRemaining = formatDistanceToNow(expiresAt);

    return (
        <Card className="h-full rounded-[2rem] border-2 border-muted/30 transition-all hover:shadow-xl hover:-translate-y-1 bg-card overflow-hidden flex flex-col">
            {room.imageUrl && (
                <div className="relative aspect-video w-full bg-muted">
                    <Image src={room.imageUrl} alt={room.heading} fill className="object-cover" />
                </div>
            )}
            <CardHeader className="p-6">
                <div className="flex justify-between items-start mb-2">
                    <Badge variant="secondary" className="bg-green-600/10 text-green-600 text-[8px] font-black uppercase">{room.topic}</Badge>
                    <span className="text-[8px] font-black text-red-500 flex items-center gap-1">
                        <Clock className="h-2.5 w-2.5" /> {timeRemaining} left
                    </span>
                </div>
                <CardTitle className="text-xl font-black italic uppercase tracking-tighter leading-tight line-clamp-2">{room.heading}</CardTitle>
            </CardHeader>
            <CardContent className="px-6 flex-1">
                <div className="flex items-center gap-2 text-[10px] font-black uppercase opacity-40">
                    <Users className="h-3 w-3" /> {room.participantCount} Tuning In
                </div>
            </CardContent>
            <CardFooter className="p-6 pt-2">
                <Button className="w-full h-11 rounded-xl bg-green-600 font-black uppercase italic tracking-widest" asChild>
                    <Link href={`/chatrooms/${room.id}`}>Enter Node</Link>
                </Button>
            </CardFooter>
        </Card>
    );
}
