'use client';

import React, { useState, useMemo } from 'react';
import { useFirebase, useCollection, useMemoFirebase, useDoc } from '@/firebase';
import { collection, query, where, orderBy, serverTimestamp, Timestamp, limit, doc } from 'firebase/firestore';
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
    X
} from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription } from '@/components/ui/dialog';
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

/**
 * @fileOverview Strategic Chatrooms Hub.
 * Optimized with 4 categories + Overall tab and near-user popularity sorting.
 */

const CATEGORIES = [
    { id: 'all', label: 'All Hotspots', icon: <Flame className="h-3.5 w-3.5" />, topics: [] },
    { id: 'arena', label: 'Arena & Civic', icon: <Zap className="h-3.5 w-3.5" />, topics: ["Politics", "Football", "Other Sports"] },
    { id: 'vibe', label: 'Vibe & Style', icon: <Sparkles className="h-3.5 w-3.5" />, topics: ["Gossips", "Fashion", "Movies", "Songs", "Other Entertainment"] },
    { id: 'trade', label: 'Logic & Trade', icon: <TrendingUp className="h-3.5 w-3.5" />, topics: ["Technology & Innovation", "Business", "International Affairs"] },
    { id: 'life', label: 'Life & Path', icon: <Users className="h-3.5 w-3.5" />, topics: ["Relationships", "Aspirational", "Travel & Nature"] }
];

const ALL_TOPICS = [
    "Politics", "Football", "Other Sports", "Gossips", "Fashion", "Movies", 
    "Songs", "Other Entertainment", "Technology & Innovation", "Relationships", 
    "Business", "International Affairs", "Aspirational", "Travel & Nature"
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

    const userRef = useMemoFirebase(() => (firestore && user ? doc(firestore, 'users', user.uid) : null), [firestore, user]);
    const { data: userData } = useDoc<any>(userRef);
    const userCity = userData?.workCity || userData?.city;

    const roomsRef = useMemoFirebase(() => {
        if (!firestore) return null;
        return collection(firestore, 'chatrooms');
    }, [firestore]);

    const activeRoomsQuery = useMemoFirebase(() => {
        if (!roomsRef) return null;
        
        // High-Fidelity Sorting: Multi-order for real-time activity
        let q = query(
            roomsRef,
            where('status', '==', 'active'),
            orderBy('participantCount', 'desc'),
            orderBy('lastMessageAt', 'desc'),
            limit(50)
        );

        const currentCat = CATEGORIES.find(c => c.id === selectedCatId);
        if (currentCat && currentCat.id !== 'all') {
            q = query(
                roomsRef,
                where('status', '==', 'active'),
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

        // "All" tab enhancement: Prioritize user's area if city is known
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
                r.topic?.toLowerCase().includes(term) ||
                r.description?.toLowerCase().includes(term)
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
            expiresAt.setHours(expiresAt.getHours() + 72);

            const newRoom = {
                heading,
                description,
                topic,
                imageUrl,
                imageCaption: caption,
                creatorId: user.uid,
                creatorName: user.displayName || "Anonymous",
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
                toast({ title: "Room Created! 💬", description: "Session active for 72 hours." });
                setIsCreateOpen(false);
                setImageFile(null);
                router.push(`/chatrooms/${docRef.id}`);
            }
        } catch (error) {
            toast({ variant: 'destructive', title: "Failed to create room" });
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
                        <h1 className="text-4xl font-black italic uppercase tracking-tighter text-green-600 leading-none">Chatrooms</h1>
                        <p className="text-sm text-muted-foreground mt-1 font-medium italic">Popular ecosystem hotspots. 72h discussions.</p>
                    </div>
                </div>
                <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
                    <DialogTrigger asChild>
                        <Button size="lg" className="rounded-2xl h-14 px-8 font-black uppercase italic shadow-xl bg-green-600 gap-2">
                            <Plus className="h-5 w-5" /> Start Topic
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-md rounded-[2.5rem]">
                        <DialogHeader>
                            <DialogTitle className="text-3xl font-black italic uppercase tracking-tighter">Draft Discussion</DialogTitle>
                            <DialogDescription>Initialize a new 72-hour community topic node in the Jefis Ecosystem.</DialogDescription>
                        </DialogHeader>
                        <form onSubmit={handleCreateRoom} className="space-y-6 py-4">
                            <div className="space-y-2">
                                <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Select Topic Node</Label>
                                <Select name="topic" required>
                                    <SelectTrigger className="h-12 rounded-xl bg-muted/40 border-none font-bold text-green-600">
                                        <SelectValue placeholder="Choose a topic..." />
                                    </SelectTrigger>
                                    <SelectContent className="rounded-2xl">
                                        {ALL_TOPICS.map(topic => (
                                            <SelectItem key={topic} value={topic} className="rounded-xl font-bold">{topic}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Room Heading</Label>
                                <Input name="heading" placeholder="Capture the essence..." required maxLength={100} className="h-12 rounded-xl" />
                            </div>
                            <div className="space-y-2">
                                <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Description (Optional)</Label>
                                <Textarea name="description" placeholder="Set the context..." maxLength={300} className="rounded-xl min-h-[100px]" />
                            </div>
                            <div className="space-y-4">
                                <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Room Visual (Optional)</Label>
                                <div 
                                    className="aspect-video rounded-2xl border-4 border-dashed border-muted flex flex-col items-center justify-center relative overflow-hidden bg-muted/20 cursor-pointer"
                                    onClick={() => document.getElementById('room-image-input')?.click()}
                                >
                                    {imageFile ? (
                                        <Image src={imageFile.preview} alt="Preview" fill sizes="400px" className="object-cover" />
                                    ) : (
                                        <>
                                            <ImageIcon className="h-8 w-8 text-muted-foreground mb-1" />
                                            <span className="text-[10px] font-black uppercase text-muted-foreground">Upload Image</span>
                                        </>
                                    )}
                                </div>
                                <input 
                                    id="room-image-input" 
                                    type="file" 
                                    className="hidden" 
                                    accept="image/*" 
                                    onChange={(e) => {
                                        const file = e.target.files?.[0];
                                        if (file) setImageFile({ file, preview: URL.createObjectURL(file) });
                                    }} 
                                />
                                {imageFile && (
                                    <Input name="caption" placeholder="Image caption..." maxLength={150} className="h-10 rounded-xl" />
                                )}
                            </div>
                            <DialogFooter className="pt-4 border-t">
                                <Button type="submit" className="w-full h-14 rounded-xl font-black uppercase italic tracking-widest shadow-lg bg-green-600" disabled={isUploading}>
                                    {isUploading ? <Loader2 className="animate-spin mr-2"/> : "Deploy Room"}
                                </Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>
            </header>

            <div className="space-y-6">
                <div className="relative group">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground group-focus-within:text-green-600 transition-colors" />
                    <Input 
                        placeholder="Search specific topics or room headings..." 
                        value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                        className="h-14 pl-12 rounded-[1.8rem] border-none bg-muted/40 shadow-inner font-bold placeholder:italic"
                    />
                </div>

                <Tabs value={selectedCatId} onValueChange={setSelectedCatId} className="w-full">
                    <TabsList className="flex flex-wrap h-auto p-2 bg-muted/20 rounded-[2.5rem] border-none shadow-inner w-full gap-2 justify-center">
                        {CATEGORIES.map(cat => (
                            <TabsTrigger 
                                key={cat.id} 
                                value={cat.id} 
                                className="rounded-full data-[state=active]:bg-background data-[state=active]:text-green-600 font-black uppercase text-[10px] tracking-widest px-6 py-2.5 whitespace-nowrap shadow-sm border-2 border-transparent data-[state=active]:border-green-500/10 transition-all flex items-center gap-2"
                            >
                                {cat.icon}
                                {cat.label}
                            </TabsTrigger>
                        ))}
                    </TabsList>

                    <div className="pt-8">
                        {isLoading ? (
                            <div className="py-24 flex flex-col items-center justify-center gap-4">
                                <Loader2 className="h-10 w-10 animate-spin text-green-600" />
                                <p className="text-[10px] font-black uppercase tracking-widest opacity-40">Syncing Hotspots</p>
                            </div>
                        ) : filteredRooms.length > 0 ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                                {filteredRooms.map(room => (
                                    <RoomCard key={room.id} room={room} />
                                ))}
                            </div>
                        ) : (
                            <div className="py-32 text-center space-y-6 bg-muted/20 rounded-[3rem] border-2 border-dashed">
                                <Zap className="h-16 w-16 text-muted-foreground mx-auto opacity-10 animate-pulse" />
                                <div className="space-y-2">
                                    <h3 className="text-xl font-black italic uppercase tracking-tighter opacity-40">Coordinate Silent</h3>
                                    <p className="text-sm text-muted-foreground font-medium max-w-xs mx-auto">No rooms detected matching your criteria. Start one now!</p>
                                    <Button variant="link" className="text-green-600 font-black uppercase italic tracking-widest" onClick={() => setIsCreateOpen(true)}>Initialize Hub <ArrowRight className="ml-1.5 h-3 w-3"/></Button>
                                </div>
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
                    <Image src={room.imageUrl} alt={room.heading} fill sizes="(max-width: 768px) 100vw, 400px" className="object-cover transition-transform group-hover:scale-105" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                </div>
            )}
            <CardHeader className={cn("p-8 pb-4", room.imageUrl && "absolute bottom-16 left-0 right-0 z-10 text-white")}>
                <div className="flex justify-between items-start mb-2">
                    <div className="bg-green-600/90 backdrop-blur-md text-white text-[9px] font-black uppercase tracking-widest px-3 py-1 rounded-full shadow-lg">
                        {room.topic}
                    </div>
                    {room.participantCount > 10 && (
                        <div className="bg-red-600 text-white text-[8px] font-black uppercase px-2 py-0.5 rounded animate-pulse">Hot Node</div>
                    )}
                </div>
                <CardTitle className={cn("text-2xl font-black italic uppercase tracking-tighter leading-none line-clamp-2", room.imageUrl ? "text-white drop-shadow-md" : "text-foreground")}>
                    {room.heading}
                </CardTitle>
            </CardHeader>
            <CardContent className={cn("px-8 pb-4 flex-1", room.imageUrl ? "pt-24 mt-4" : "")}>
                <p className="text-sm text-muted-foreground font-medium line-clamp-3 italic mb-6">"{room.description || 'Global discussion in progress...'}"</p>
                
                <div className="flex flex-col gap-3 pt-4 border-t border-dashed">
                    <div className="flex items-center justify-between">
                         <div className="flex items-center gap-2">
                            <Users className="h-4 w-4 text-green-600" />
                            <span className="text-[10px] font-black uppercase tracking-widest opacity-60">{room.participantCount} Active</span>
                         </div>
                         <div className="flex items-center gap-2 text-red-500">
                            <Clock className="h-4 w-4 animate-pulse" />
                            <span className="text-[10px] font-black uppercase tracking-widest">{timeRemaining} left</span>
                         </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center text-[10px] font-black text-green-600 uppercase border shadow-inner">
                            {room.creatorName[0]}
                        </div>
                        <div className="flex flex-col">
                            <span className="text-[10px] font-black uppercase opacity-30 leading-none">Established By</span>
                            <span className="text-xs font-bold flex items-center gap-1">{room.creatorName} <ShieldCheck className="h-3 w-3 text-blue-500"/></span>
                        </div>
                    </div>
                </div>
            </CardContent>
            <CardFooter className="p-8 pt-0">
                <Button className="w-full h-12 rounded-xl bg-green-600 font-black uppercase italic tracking-widest shadow-lg group-hover:bg-green-700 transition-all" asChild>
                    <a href={`/chatrooms/${room.id}`}>Enter Discussion</a>
                </Button>
            </CardFooter>
        </Card>
    );
}
