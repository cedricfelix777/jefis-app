'use client';

import { useCollection, useFirebase, useMemoFirebase } from "@/firebase";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { collection, query, where, orderBy, serverTimestamp, doc } from "firebase/firestore";
import { 
    MessagesSquare, 
    User as UserIcon, 
    EllipsisVertical, 
    Plus, 
    Shield, 
    Briefcase, 
    Search, 
    Star, 
    Circle, 
    Zap, 
    Image as ImageIcon, 
    Loader2, 
    PhoneMissed, 
    MessageSquarePlus, 
    Phone, 
    Inbox,
    Globe
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState, useEffect, useRef } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CallHistory } from "@/components/call-history";
import { 
    Card, 
    CardContent, 
    CardHeader, 
    CardTitle, 
    CardDescription, 
    CardFooter 
} from "@/components/ui/card";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { cn } from "@/lib/utils";
import { addDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { RelativeTime } from "@/components/relative-time";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { audioManager } from "@/lib/audio-manager";

type Conversation = {
    id: string;
    participants: string[];
    lastMessage: string;
    lastMessageSender: string;
    lastMessageTimestamp: any;
    participantDetails: { [key: string]: { displayName: string, profilePictureUrl?: string } };
    isGroup?: boolean;
    groupName?: string;
    groupType?: 'socializing' | 'professional';
    type?: 'public' | 'private' | 'closed';
    isPublic?: boolean;
    maxMembers?: number;
    unreadCount?: number;
    isFavorite?: boolean;
    mode?: 'discussion' | 'meeting';
};

export default function MessagesPage() {
    const { firestore, user } = useFirebase();
    const { toast } = useToast();
    const router = useRouter();
    const [activeTab, setActiveTab] = useState('messages');
    const [messageFilter, setMessageFilter] = useState<'all' | 'unread' | 'favorite'>('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [isCreateGroupOpen, setIsCreateGroupOpen] = useState(false);
    const [isCreatingGroup, setIsCreatingGroup] = useState(false);
    const [newGroupName, setNewGroupName] = useState('');
    const [newGroupType, setNewGroupType] = useState<'socializing' | 'professional'>('socializing');
    const [groupVisibilityType, setGroupVisibilityType] = useState<'public' | 'private' | 'closed'>('private');
    const [headerBg, setHeaderBg] = useLocalStorage('messages-header-bg', 'https://picsum.photos/seed/messages/1200/400');
    const fileInputRef = useRef<HTMLInputElement>(null);

    const conversationsQuery = useMemoFirebase(() => {
        if (!user || !firestore) return null;
        return query(
            collection(firestore, 'chats'), 
            where('participants', 'array-contains', user.uid), 
            orderBy('lastMessageTimestamp', 'desc')
        );
    }, [firestore, user]);

    const { data: conversations, isLoading } = useCollection<Conversation>(conversationsQuery);

    const filteredChats = useMemo(() => {
        if (!conversations) return [];
        return conversations.filter(c => {
            if (activeTab === 'messages' && c.isGroup) return false;
            if (activeTab === 'groups' && !c.isGroup) return false;
            
            if (messageFilter === 'unread' && !(c.unreadCount && c.unreadCount > 0)) return false;
            if (messageFilter === 'favorite' && !c.isFavorite) return false;

            const term = searchQuery.toLowerCase();
            const otherId = c.participants?.find(p => p !== user?.uid) || '';
            const otherName = c.participantDetails?.[otherId]?.displayName || '';
            const name = c.isGroup ? (c.groupName || '') : otherName;
            
            return name.toLowerCase().includes(term) || (c.lastMessage || '').toLowerCase().includes(term);
        });
    }, [conversations, activeTab, messageFilter, searchQuery, user?.uid]);

    const handleCreateGroup = async () => {
        if (!newGroupName.trim() || !user || !firestore || isCreatingGroup) return;

        setIsCreatingGroup(true);
        audioManager.vibrate(30);

        try {
            const res = await addDocumentNonBlocking(collection(firestore, 'chats'), {
                groupName: newGroupName,
                groupType: newGroupType,
                type: groupVisibilityType,
                isPublic: groupVisibilityType === 'public',
                maxMembers: groupVisibilityType === 'public' ? 10000 : 500,
                isGroup: true,
                participants: [user.uid],
                adminId: user.uid,
                admins: [user.uid],
                lastMessage: `Group established by ${user.displayName}`,
                lastMessageTimestamp: serverTimestamp(),
                participantDetails: { [user.uid]: { displayName: user.displayName, profilePictureUrl: user.photoURL } },
                unreadCount: 0,
                createdAt: serverTimestamp(),
                mode: 'discussion',
                onlyAdminsCanPost: false,
                allowMemberInvites: true
            });
            
            if (res) { 
                setIsCreateGroupOpen(false); 
                setNewGroupName(''); 
                toast({ title: "Group Deployed ✨", description: "Establishing connection node..." }); 
                router.push(`/messages/${res.id}`);
            }
        } catch (error) {
            toast({ variant: 'destructive', title: "Signal Failure", description: "Failed to initialize group node." });
        } finally {
            setIsCreatingGroup(false);
        }
    };

    const handleHeaderBgChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const url = URL.createObjectURL(file);
            setHeaderBg(url);
        }
    };

    return (
        <div className="container max-w-4xl mx-auto py-12 px-4 pb-32 animate-in fade-in duration-500 relative">
             <div 
                className="relative h-48 rounded-[2.5rem] overflow-hidden mb-8 shadow-xl flex items-end group border-4 border-background"
                style={{ backgroundImage: `url(${headerBg})`, backgroundSize: 'cover', backgroundPosition: 'center' }}
            >
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                <div className="relative z-10 p-8 flex justify-between items-center w-full">
                    <div>
                        <h1 className="text-5xl font-black italic uppercase tracking-tighter text-white">Archives</h1>
                        <p className="text-white/60 text-xs font-bold uppercase tracking-widest mt-1">Ecosystem Communications</p>
                    </div>
                    <Button 
                        variant="ghost" 
                        size="icon" 
                        className="text-white bg-white/10 backdrop-blur-md opacity-0 group-hover:opacity-100 transition-opacity rounded-full h-12 w-12"
                        onClick={() => fileInputRef.current?.click()}
                    >
                        <ImageIcon className="h-6 w-6" />
                    </Button>
                    <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleHeaderBgChange} />
                </div>
            </div>

            <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-4 mb-8">
                <div className="flex gap-2 overflow-x-auto pb-2 sm:pb-0 scrollbar-hide">
                    <TooltipProvider>
                    {['all', 'unread', 'favorite'].map(f => (
                        <Tooltip key={f}>
                            <TooltipTrigger asChild>
                                <Button variant={messageFilter === f ? 'default' : 'outline'} size="sm" onClick={() => setMessageFilter(f as any)} className="rounded-full capitalize font-bold h-10 px-6 border-primary/10">
                                    {f === 'favorite' && <Star className="mr-1.5 h-3 w-3 fill-current"/>}
                                    {f}
                                </Button>
                            </TooltipTrigger>
                            {f === 'favorite' && (
                                <TooltipContent className="rounded-xl font-bold text-[10px] uppercase bg-indigo-950 text-white border-none shadow-xl px-4 py-2">
                                    Tap the star ★ on any conversation to add it to Favorites for quick access.
                                </TooltipContent>
                            )}
                        </Tooltip>
                    ))}
                    </TooltipProvider>
                </div>
                {activeTab === 'groups' && (
                    <Button onClick={() => setIsCreateGroupOpen(true)} className="rounded-full h-11 px-6 font-black uppercase italic tracking-tighter gap-2 shadow-lg">
                        <Plus className="h-4 w-4"/> Create Group
                    </Button>
                )}
            </div>

            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                <TabsList className="grid w-full grid-cols-3 h-14 p-1 bg-muted/50 rounded-2xl border-none shadow-inner mb-8">
                    <TabsTrigger value="messages" className="rounded-xl font-black uppercase text-[10px] tracking-widest gap-2">
                        <UserIcon className="h-3.5 w-3.5" /> Direct
                    </TabsTrigger>
                    <TabsTrigger value="groups" className="rounded-xl font-black uppercase text-[10px] tracking-widest gap-2">
                        <Briefcase className="h-3.5 w-3.5" /> Groups
                    </TabsTrigger>
                    <TabsTrigger value="calls" className="rounded-xl font-black uppercase text-[10px] tracking-widest gap-2">
                        <Phone className="h-3.5 w-3.5" /> Calls
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="messages" className="m-0 space-y-4">
                    <SearchInput value={searchQuery} onChange={setSearchQuery}/>
                    <div className="grid gap-3">
                        {isLoading ? <ChatSkeleton/> : filteredChats.length > 0 ? (
                            filteredChats.map(c => <ChatLink key={c.id} convo={c} userId={user?.uid || ''}/>)
                        ) : (
                            <div className="py-20 flex flex-col items-center justify-center text-center space-y-6 bg-muted/20 rounded-[3rem] border-2 border-dashed">
                                <MessagesSquare className="h-16 w-16 opacity-10" />
                                <div className="space-y-1">
                                    <h3 className="text-xl font-black italic uppercase tracking-tighter opacity-40">Frequency Silent</h3>
                                    <p className="text-sm text-muted-foreground font-medium max-w-xs mx-auto px-4 italic">
                                        "No messages yet. When you tap 'Message' on a listing or chat with a member, it appears here. 🌿"
                                    </p>
                                </div>
                                <Button variant="outline" className="rounded-full border-primary/20 text-primary font-black uppercase italic tracking-widest" asChild>
                                    <Link href="/socialize?tab=community">Find Members</Link>
                                </Button>
                            </div>
                        )}
                    </div>
                </TabsContent>

                <TabsContent value="groups" className="m-0 space-y-4">
                    <SearchInput value={searchQuery} onChange={setSearchQuery}/>
                    <div className="grid gap-3">
                        {isLoading ? <ChatSkeleton/> : filteredChats.length > 0 ? (
                            filteredChats.map(c => <ChatLink key={c.id} convo={c} userId={user?.uid || ''}/>)
                        ) : (
                            <div className="py-20 flex flex-col items-center justify-center text-center space-y-6 bg-muted/20 rounded-[3rem] border-2 border-dashed">
                                <Shield className="h-16 w-16 opacity-10" />
                                <div className="space-y-1">
                                    <h3 className="text-xl font-black italic uppercase tracking-tighter opacity-40">No Group Nodes</h3>
                                    <p className="text-sm text-muted-foreground font-medium max-w-xs mx-auto px-4 italic">
                                        "Groups let you create a chat with multiple sellers or buyers. Tap + to establish your first community or professional node."
                                    </p>
                                </div>
                                <Button onClick={() => setIsCreateGroupOpen(true)} className="rounded-full font-black uppercase italic tracking-widest">Deploy Group</Button>
                            </div>
                        )}
                    </div>
                </TabsContent>

                <TabsContent value="calls" className="m-0">
                    <div className="grid gap-3">
                         <Card className="rounded-[2.5rem] border-none shadow-xl overflow-hidden bg-card min-h-[400px] flex flex-col items-center justify-center text-center p-8">
                            <CallHistory/>
                            {(!isLoading && (!conversations || conversations.length === 0)) && (
                                <div className="space-y-6 animate-in fade-in duration-700">
                                    <PhoneMissed className="h-16 w-16 mx-auto opacity-10" />
                                    <div className="space-y-1">
                                        <h3 className="text-xl font-black italic uppercase tracking-tighter opacity-40">Log Archive Silent</h3>
                                        <p className="text-sm text-muted-foreground font-medium max-w-xs mx-auto italic">
                                            "Voice and video calls are active. Your recent transmission history will be archived here for record-keeping."
                                        </p>
                                    </div>
                                </div>
                            )}
                        </Card>
                    </div>
                </TabsContent>
            </Tabs>

            <Dialog open={isCreateGroupOpen} onOpenChange={(v) => !isCreatingGroup && setIsCreateGroupOpen(v)}>
                <DialogContent className="rounded-[3rem] border-none shadow-2xl p-0 overflow-hidden bg-card max-w-lg">
                    <div className="bg-primary p-8 text-white text-center space-y-2">
                        <Shield className="mx-auto h-12 w-12 mb-2" />
                        <DialogTitle className="text-3xl font-black italic uppercase tracking-tighter leading-none">Initialize Group</DialogTitle>
                        <DialogDescription className="text-white/80 font-medium">Establish a communication node within the Jefis Ecosystem.</DialogDescription>
                    </div>
                    <div className="p-8 space-y-8">
                        <div className="space-y-3">
                            <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Group Identification</Label>
                            <Input 
                                value={newGroupName} 
                                onChange={e => setNewGroupName(e.target.value)} 
                                placeholder="e.g. Arusha Retailers Network" 
                                className="h-12 rounded-xl bg-muted/30 border-none shadow-inner font-bold"
                                disabled={isCreatingGroup}
                            />
                        </div>

                        <div className="space-y-4">
                            <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Visibility & Capacity</Label>
                            <RadioGroup value={groupVisibilityType} onValueChange={v => setGroupVisibilityType(v as any)} className="grid grid-cols-1 gap-3">
                                <VisibilityOption 
                                    id="v-public" 
                                    value="public" 
                                    title="Public Group" 
                                    desc="Discoverable by anyone • Up to 10,000 members" 
                                    icon={<Globe className="h-5 w-5" />} 
                                    active={groupVisibilityType === 'public'} 
                                />
                                <VisibilityOption 
                                    id="v-private" 
                                    value="private" 
                                    title="Private Group" 
                                    desc="Hidden from search • Members added by link or invite" 
                                    icon={<Shield className="h-5 w-5" />} 
                                    active={groupVisibilityType === 'private'} 
                                />
                            </RadioGroup>
                        </div>

                        <div className="space-y-3">
                            <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Deployment Logic</Label>
                            <RadioGroup value={newGroupType} onValueChange={v => setNewGroupType(v as any)} className="grid grid-cols-2 gap-4">
                                <div className={cn("flex items-center space-x-2 p-4 rounded-2xl border transition-all cursor-pointer", newGroupType === 'socializing' ? "bg-primary/5 border-primary/20" : "bg-muted/20 border-transparent")} onClick={() => !isCreatingGroup && setNewGroupType('socializing')}>
                                    <RadioGroupItem value="socializing" id="g-social" disabled={isCreatingGroup} />
                                    <Label htmlFor="g-social" className="font-bold cursor-pointer">Social Hub</Label>
                                </div>
                                <div className={cn("flex items-center space-x-2 p-4 rounded-2xl border transition-all cursor-pointer", newGroupType === 'professional' ? "bg-indigo-50 border-indigo-200" : "bg-muted/20 border-transparent")} onClick={() => !isCreatingGroup && setNewGroupType('professional')}>
                                    <RadioGroupItem value="professional" id="g-prof" disabled={isCreatingGroup} />
                                    <Label htmlFor="g-prof" className="font-bold cursor-pointer text-indigo-700">Professional</Label>
                                </div>
                            </RadioGroup>
                        </div>
                    </div>
                    <DialogFooter className="p-8 pt-0">
                        <Button 
                            onClick={handleCreateGroup} 
                            disabled={isCreatingGroup || !newGroupName.trim()} 
                            className="w-full h-16 rounded-[1.8rem] font-black uppercase italic tracking-widest shadow-xl text-lg"
                        >
                            {isCreatingGroup ? <Loader2 className="animate-spin h-5 w-5 mr-2" /> : null}
                            {isCreatingGroup ? "Archiving Node..." : "Establish Signal"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}

function VisibilityOption({ id, value, title, desc, icon, active }: any) {
    return (
        <div className={cn(
            "flex items-start gap-4 p-4 rounded-2xl border-2 transition-all cursor-pointer group",
            active ? "bg-primary/5 border-primary shadow-sm" : "bg-muted/10 border-transparent hover:border-primary/10"
        )}>
            <RadioGroupItem value={value} id={id} className="mt-1" />
            <div className="flex-1 min-w-0">
                <label htmlFor={id} className="cursor-pointer block">
                    <div className="flex items-center gap-2 mb-0.5">
                        {React.cloneElement(icon, { className: cn("h-4 w-4", active ? "text-primary" : "text-muted-foreground") })}
                        <p className={cn("font-black italic uppercase tracking-tighter text-sm", active ? "text-primary" : "text-foreground")}>{title}</p>
                    </div>
                    <p className="text-[10px] font-medium text-muted-foreground leading-relaxed italic">{desc}</p>
                </label>
            </div>
        </div>
    );
}

function ChatLink({ convo, userId }: { convo: Conversation, userId: string }) {
    const otherId = convo.participants?.find(p => p !== userId) || '';
    const details = convo.participantDetails?.[otherId] || {};
    
    return (
        <Link href={`/messages/${convo.id}`} className="block group">
            <Card className="rounded-[1.8rem] border-none shadow-md group-hover:shadow-xl transition-all duration-300 group-hover:-translate-y-0.5 bg-card overflow-hidden">
                <CardContent className="p-5 flex items-center gap-5">
                    <div className="relative">
                        <Avatar className="h-14 w-14 border-2 border-background shadow-lg transition-transform group-hover:scale-105">
                            <AvatarImage src={convo.isGroup ? undefined : details.profilePictureUrl}/>
                            <AvatarFallback className="bg-muted text-sm font-black italic uppercase">{convo.isGroup ? 'G' : (details.displayName?.charAt(0) || 'U')}</AvatarFallback>
                        </Avatar>
                        {convo.mode === 'meeting' && (
                            <div className="absolute -top-1 -right-1 bg-indigo-600 p-1 rounded-full shadow-lg border-2 border-background animate-pulse">
                                <Zap className="h-2.5 w-2.5 text-white fill-current"/>
                            </div>
                        )}
                        {convo.type === 'public' && (
                             <div className="absolute -bottom-1 -right-1 bg-primary p-1 rounded-full shadow-lg border-2 border-background">
                                <Globe className="h-2.5 w-2.5 text-white"/>
                            </div>
                        )}
                    </div>
                    <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-start mb-0.5">
                            <h3 className="font-black italic uppercase tracking-tighter text-sm truncate group-hover:text-primary transition-colors">
                                {convo.isGroup ? convo.groupName : details.displayName}
                            </h3>
                            <span className="text-[9px] font-black uppercase opacity-30 tracking-widest whitespace-nowrap ml-2">
                                {convo.lastMessageTimestamp?.toDate ? <RelativeTime date={convo.lastMessageTimestamp.toDate()} /> : 'Now'}
                            </span>
                        </div>
                        <p className="text-xs text-muted-foreground truncate font-medium opacity-80 italic line-clamp-1">
                            {convo.lastMessageSender === userId ? 'You: ' : ''}{convo.lastMessage || 'No transmissions recorded.'}
                        </p>
                    </div>
                    {convo.unreadCount && convo.unreadCount > 0 && (
                        <div className="h-6 w-6 bg-primary rounded-full flex items-center justify-center text-[10px] font-black text-white shadow-xl animate-in zoom-in">
                            {convo.unreadCount}
                        </div>
                    )}
                </CardContent>
            </Card>
        </Link>
    )
}

function SearchInput({ value, onChange }: any) {
    return (
        <div className="relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground group-focus-within:text-primary transition-colors"/>
            <Input 
                placeholder="Search archive or contacts..." 
                value={value} 
                onChange={e => onChange(e.target.value)} 
                className="pl-12 h-14 rounded-2xl bg-muted/30 border-none shadow-inner font-medium placeholder:italic"
            />
        </div>
    )
}

function ChatSkeleton() {
    return (
        <div className="grid gap-3">
            {[1, 2, 3].map(i => (
                <div key={i} className="h-24 w-full rounded-[1.8rem] bg-muted/40 animate-pulse" />
            ))}
        </div>
    );
}
