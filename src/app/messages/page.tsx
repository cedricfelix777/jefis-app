
'use client';

import { useCollection, useFirebase, useMemoFirebase } from "@/firebase";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { collection, query, where, orderBy, serverTimestamp } from "firebase/firestore";
import { MessagesSquare, User as UserIcon, MoreVertical, Lock, UserPlus, Settings, Image as ImageIcon, Bell, Database, QrCode, Share2, Plus, Shield, Users, Briefcase, Search, Star, Circle, Check, Zap, MessageCircle, Camera } from "lucide-react";
import Link from "next/link";
import { useMemo, useState, useEffect, useRef } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDistanceToNow } from "date-fns";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CallHistory } from "@/components/call-history";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
    DropdownMenuSub,
    DropdownMenuSubTrigger,
    DropdownMenuSubContent,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuCheckboxItem,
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
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { addDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";

function RelativeTime({ date }: { date: string | Date }) {
    const [mounted, setMounted] = useState(false);
    useEffect(() => setMounted(true), []);
    if (!mounted) return null;
    return <>{formatDistanceToNow(new Date(date), { addSuffix: true })}</>;
}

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
    unreadCount?: number;
    isFavorite?: boolean;
    mode?: 'discussion' | 'meeting';
};

const getOtherParticipant = (participants: string[], currentUserId: string) => {
    return participants.find(p => p !== currentUserId);
}

// VIRTUAL DEMO DATA (Design Stage)
const DEMO_CONVERSATIONS: Conversation[] = [
    {
        id: 'demo_private',
        participants: ['current', 'demo_jane'],
        lastMessage: 'Check out the new stock list! 📷',
        lastMessageSender: 'demo_jane',
        lastMessageTimestamp: { toDate: () => new Date() },
        participantDetails: {
            'demo_jane': { displayName: 'Jane Doe (Demo)', profilePictureUrl: 'https://picsum.photos/seed/jane/200' },
            'current': { displayName: 'You', profilePictureUrl: '' }
        },
        unreadCount: 1,
        isFavorite: true
    },
    {
        id: 'demo_tech_group',
        isGroup: true,
        groupName: 'Wholesale Partners Arusha (Demo)',
        groupType: 'professional',
        lastMessage: 'Meeting Mode is now active for our sync.',
        lastMessageSender: 'demo_admin',
        lastMessageTimestamp: { toDate: () => new Date() },
        participantDetails: {
            'current': { displayName: 'You' }
        },
        mode: 'meeting',
        unreadCount: 0
    }
];

export default function MessagesPage() {
    const { firestore, user, storage } = useFirebase();
    const { toast } = useToast();
    const [activeTab, setActiveTab] = useState('messages');
    const [messageFilter, setMessageFilter] = useState<'all' | 'unread' | 'read' | 'favorite'>('all');
    const [searchQuery, setSearchQuery] = useState('');
    
    const [isLockDialogOpen, setIsLockDialogOpen] = useState(false);
    const [isInviteDialogOpen, setIsInviteDialogOpen] = useState(false);
    const [isCreateGroupOpen, setIsCreateGroupOpen] = useState(false);
    
    const [newGroupName, setNewGroupName] = useState('');
    const [newGroupType, setNewGroupType] = useState<'socializing' | 'professional'>('socializing');

    const [fontSize, setFontSize] = useState('medium');
    const [chatTheme, setChatTheme] = useState('blue');
    const [notifTone, setNotifTone] = useState('default');
    const [ringtone, setRingtone] = useState('classic');
    const [uploadQuality, setUploadQuality] = useState('auto');

    // Banner Personalization
    const [bannerUrl, setBannerUrl] = useLocalStorage<string | null>('messages-banner-url', null);
    const bannerInputRef = useRef<HTMLInputElement>(null);
    const [isBannerUploading, setIsBannerUploading] = useState(false);

    const conversationsQuery = useMemoFirebase(() => {
        if (!user || !firestore) return null;
        return query(
            collection(firestore, 'chats'), 
            where('participants', 'array-contains', user.uid), 
            orderBy('lastMessageTimestamp', 'desc')
        );
    }, [firestore, user]);

    const { data: realConversations, isLoading: areConversationsLoading } = useCollection<Conversation>(conversationsQuery);
    
    const conversations = useMemo(() => {
        return [...(realConversations || []), ...DEMO_CONVERSATIONS];
    }, [realConversations]);

    const { privateChats, groupChats } = useMemo(() => {
        if (!conversations) {
            return { privateChats: [], groupChats: [] };
        }

        const filtered = conversations.filter(convo => {
            if (messageFilter === 'unread') return (convo.unreadCount || 0) > 0;
            if (messageFilter === 'read') return (convo.unreadCount || 0) === 0;
            if (messageFilter === 'favorite') return !!convo.isFavorite;
            return true;
        }).filter(convo => {
            if (!searchQuery.trim()) return true;
            const term = searchQuery.toLowerCase();
            
            if (convo.isGroup) {
                const gName = (convo.groupName || 'Team Discussion').toLowerCase();
                const lastMsg = convo.lastMessage.toLowerCase();
                return gName.includes(term) || lastMsg.includes(term);
            } else {
                const otherUserId = getOtherParticipant(convo.participants, user?.uid || 'current');
                const otherUserDetails = convo.participantDetails[otherUserId!] || {};
                const name = (otherUserDetails.displayName || 'Chat User').toLowerCase();
                const lastMsg = convo.lastMessage.toLowerCase();
                return name.includes(term) || lastMsg.includes(term);
            }
        });

        const pChats = filtered.filter(c => !c.isGroup) || [];
        const gChats = filtered.filter(c => c.isGroup) || [];
        return { privateChats: pChats, groupChats: gChats };
    }, [conversations, messageFilter, searchQuery, user]);

    const handleFeatureAction = (feature: string, value?: string) => {
        toast({ 
            title: feature, 
            description: value ? `Set to: ${value}` : "Setting updated successfully." 
        });
    };

    const handleBannerUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file || !user || !storage) return;

        setIsBannerUploading(true);
        try {
            const storageRef = ref(storage, `users/${user.uid}/messages_banner_${Date.now()}`);
            const uploadResult = await uploadBytes(storageRef, file);
            const url = await getDownloadURL(uploadResult.ref);
            setBannerUrl(url);
            toast({ title: "Workspace Banner Updated! 🎨" });
        } catch (error) {
            console.error("Banner upload failed:", error);
            toast({ variant: "destructive", title: "Could not upload banner" });
        } finally {
            setIsBannerUploading(false);
        }
    };

    const handleCreateGroup = async () => {
        if (!newGroupName.trim() || !user || !firestore) {
            toast({ variant: 'destructive', title: 'Group name required' });
            return;
        }

        const chatsCol = collection(firestore, 'chats');
        const newGroup = {
            groupName: newGroupName,
            groupType: newGroupType,
            isGroup: true,
            participants: [user.uid],
            adminId: user.uid,
            lastMessage: `Group created for ${newGroupType}`,
            lastMessageSender: user.uid,
            lastMessageTimestamp: serverTimestamp(),
            mode: 'discussion',
            participantDetails: {
                [user.uid]: { displayName: user.displayName, profilePictureUrl: user.photoURL }
            }
        };

        const docRef = await addDocumentNonBlocking(chatsCol, newGroup);
        if (docRef) {
            toast({ 
                title: "Group Created", 
                description: `Your ${newGroupType} group "${newGroupName}" is ready!` 
            });
            setIsCreateGroupOpen(false);
            setNewGroupName('');
        }
    };

    const filterOptions = [
        { id: 'all', label: 'All' },
        { id: 'unread', label: 'Unread' },
        { id: 'read', label: 'Read' },
        { id: 'favorite', label: 'Favorites' },
    ] as const;

    return (
        <div className="container max-w-4xl mx-auto py-12 px-4 pb-24">
            
            {/* Cool Interaction Header with Background Support */}
            <div 
                className={cn(
                    "relative rounded-3xl overflow-hidden mb-8 transition-all duration-700 ease-in-out group",
                    bannerUrl ? "min-h-[180px] shadow-2xl scale-[1.02]" : "min-h-[100px]"
                )}
                style={{
                    backgroundImage: bannerUrl ? `url(${bannerUrl})` : 'none',
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                }}
            >
                {bannerUrl && <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />}
                
                <div className="relative h-full p-8 flex flex-col justify-end">
                    <div className="flex justify-between items-end w-full">
                        <div className="space-y-1">
                            <h1 className={cn(
                                "text-4xl font-headline font-bold tracking-tight transition-all duration-500",
                                bannerUrl ? "text-white drop-shadow-2xl translate-y-0" : "text-primary"
                            )}>
                                My Messages
                            </h1>
                            {bannerUrl && (
                                <div className="flex items-center gap-2 animate-in fade-in slide-in-from-left-4 duration-1000">
                                    <Badge variant="outline" className="bg-white/10 text-white border-white/20 backdrop-blur-sm text-[10px] uppercase font-bold tracking-tighter">
                                        Personal Workspace
                                    </Badge>
                                </div>
                            )}
                        </div>
                        
                        <div className="flex items-center gap-2">
                            <Button 
                                variant="secondary" 
                                size="icon" 
                                className={cn(
                                    "h-10 w-10 rounded-full transition-all duration-300",
                                    bannerUrl 
                                        ? "bg-white/20 backdrop-blur-md border-white/30 text-white hover:bg-white/40 opacity-0 group-hover:opacity-100" 
                                        : "bg-primary/5 text-primary hover:bg-primary/10"
                                )}
                                onClick={() => bannerInputRef.current?.click()}
                                disabled={isBannerUploading}
                            >
                                {isBannerUploading ? <Zap className="h-4 w-4 animate-spin" /> : <Camera className="h-5 w-5" />}
                            </Button>
                            
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button 
                                        variant="ghost" 
                                        size="icon" 
                                        className={cn(
                                            "h-10 w-10 rounded-full transition-colors",
                                            bannerUrl ? "text-white hover:bg-white/20" : "text-muted-foreground"
                                        )}
                                    >
                                        <MoreVertical className="h-6 w-6" />
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="w-72">
                                    <DropdownMenuLabel>Messaging Options</DropdownMenuLabel>
                                    <DropdownMenuItem onClick={() => setIsLockDialogOpen(true)}>
                                        <Lock className="mr-2 h-4 w-4" /> Locked Chats
                                    </DropdownMenuItem>
                                    
                                    {(activeTab === 'groups' || activeTab === 'communities') && (
                                        <DropdownMenuItem onClick={() => setIsCreateGroupOpen(true)}>
                                            <Plus className="mr-2 h-4 w-4" /> Create {activeTab === 'groups' ? 'Group' : 'Community'}
                                        </DropdownMenuItem>
                                    )}

                                    <DropdownMenuSeparator />
                                    
                                    <DropdownMenuSub>
                                        <DropdownMenuSubTrigger>
                                            <Settings className="mr-2 h-4 w-4" /> Settings
                                        </DropdownMenuSubTrigger>
                                        <DropdownMenuSubContent className="w-56">
                                            <DropdownMenuSub>
                                                <DropdownMenuSubTrigger>Chat Themes</DropdownMenuSubTrigger>
                                                <DropdownMenuSubContent>
                                                    <DropdownMenuRadioGroup value={chatTheme} onValueChange={(v) => { setChatTheme(v); handleFeatureAction('Theme', v); }}>
                                                        <DropdownMenuRadioItem value="blue">Blue Mint (Default)</DropdownMenuRadioItem>
                                                        <DropdownMenuRadioItem value="dark">Pitch Black</DropdownMenuRadioItem>
                                                        <DropdownMenuRadioItem value="pink">Light Pink</DropdownMenuRadioItem>
                                                        <DropdownMenuRadioItem value="violet">Violet Accent</DropdownMenuRadioItem>
                                                        <DropdownMenuRadioItem value="classic">Gray</DropdownMenuRadioItem>
                                                    </DropdownMenuRadioGroup>
                                                </DropdownMenuSubContent>
                                            </DropdownMenuSub>

                                            <DropdownMenuSub>
                                                <DropdownMenuSubTrigger>Font Size</DropdownMenuSubTrigger>
                                                <DropdownMenuSubContent>
                                                    <DropdownMenuRadioGroup value={fontSize} onValueChange={(v) => { setFontSize(v); handleFeatureAction('Font Size', v); }}>
                                                        <DropdownMenuRadioItem value="v-small">Very Small</DropdownMenuRadioItem>
                                                        <DropdownMenuRadioItem value="small">Small</DropdownMenuRadioItem>
                                                        <DropdownMenuRadioItem value="medium">Medium</DropdownMenuRadioItem>
                                                        <DropdownMenuRadioItem value="large">Large</DropdownMenuRadioItem>
                                                        <DropdownMenuRadioItem value="v-large">Very Large</DropdownMenuRadioItem>
                                                        <DropdownMenuRadioItem value="system">As per phone setting</DropdownMenuRadioItem>
                                                    </DropdownMenuRadioGroup>
                                                </DropdownMenuSubContent>
                                            </DropdownMenuSub>

                                            <DropdownMenuItem onClick={() => handleFeatureAction('Background')}>Chat Background</DropdownMenuItem>
                                            <DropdownMenuItem onClick={() => handleFeatureAction('Listing Format')}>Listing Format</DropdownMenuItem>
                                        </DropdownMenuSubContent>
                                    </DropdownMenuSub>

                                    <DropdownMenuItem className="flex items-center justify-between">
                                        <div className="flex items-center">
                                            <ImageIcon className="mr-2 h-4 w-4" /> Media Visibility
                                        </div>
                                        <Switch onCheckedChange={() => handleFeatureAction('Media Visibility')} />
                                    </DropdownMenuItem>

                                    <DropdownMenuSub>
                                        <DropdownMenuSubTrigger>
                                            <Bell className="mr-2 h-4 w-4" /> Notifications
                                        </DropdownMenuSubTrigger>
                                        <DropdownMenuSubContent className="w-56">
                                            <DropdownMenuSub>
                                                <DropdownMenuSubTrigger>Notification Tone</DropdownMenuSubTrigger>
                                                <DropdownMenuSubContent>
                                                    <DropdownMenuRadioGroup value={notifTone} onValueChange={(v) => { setNotifTone(v); handleFeatureAction('Tone', v); }}>
                                                        <DropdownMenuRadioItem value="default">Default</DropdownMenuRadioItem>
                                                        <DropdownMenuRadioItem value="chime">Chime</DropdownMenuRadioItem>
                                                        <DropdownMenuRadioItem value="bloop">Bloop</DropdownMenuRadioItem>
                                                        <DropdownMenuRadioItem value="sparkle">Sparkle</DropdownMenuRadioItem>
                                                        <DropdownMenuRadioItem value="silent">Silent</DropdownMenuRadioItem>
                                                    </DropdownMenuRadioGroup>
                                                </DropdownMenuSubContent>
                                            </DropdownMenuSub>

                                            <DropdownMenuItem className="flex justify-between items-center w-full">
                                                Vibrate <Switch onCheckedChange={() => handleFeatureAction('Vibrate')} />
                                            </DropdownMenuItem>
                                            
                                            <DropdownMenuCheckboxItem checked onCheckedChange={() => handleFeatureAction('Reactions')}>
                                                Reactions
                                            </DropdownMenuCheckboxItem>
                                            
                                            <DropdownMenuCheckboxItem checked onCheckedChange={() => handleFeatureAction('Pop up')}>
                                                Pop up Notification
                                            </DropdownMenuCheckboxItem>

                                            <DropdownMenuSub>
                                                <DropdownMenuSubTrigger>Ringtone</DropdownMenuSubTrigger>
                                                <DropdownMenuSubContent>
                                                    <DropdownMenuRadioGroup value={ringtone} onValueChange={(v) => { setRingtone(v); handleFeatureAction('Ringtone', v); }}>
                                                        <DropdownMenuRadioItem value="classic">Classic Ring</DropdownMenuRadioItem>
                                                        <DropdownMenuRadioItem value="digital">Digital Wave</DropdownMenuRadioItem>
                                                        <DropdownMenuRadioItem value="marimba">Marimba</DropdownMenuRadioItem>
                                                        <DropdownMenuRadioItem value="retro">8-Bit Retro</DropdownMenuRadioItem>
                                                    </DropdownMenuRadioGroup>
                                                </DropdownMenuSubContent>
                                            </DropdownMenuSub>

                                            <DropdownMenuItem onClick={() => handleFeatureAction('Reminders')}>Call/Message Reminders</DropdownMenuItem>
                                        </DropdownMenuSubContent>
                                    </DropdownMenuSub>

                                    <DropdownMenuSub>
                                        <DropdownMenuSubTrigger>
                                            <Database className="mr-2 h-4 w-4" /> Storage
                                        </DropdownMenuSubTrigger>
                                        <DropdownMenuSubContent className="w-64">
                                            <DropdownMenuItem onClick={() => handleFeatureAction('Manage Storage')}>Manage Storage</DropdownMenuItem>
                                            <DropdownMenuItem className="flex justify-between items-center w-full">
                                                Data Saver <Switch onCheckedChange={() => handleFeatureAction('Data Saver')} />
                                            </DropdownMenuItem>
                                            <DropdownMenuItem onClick={() => handleFeatureAction('Usage')}>Network Usage</DropdownMenuItem>
                                            
                                            <DropdownMenuSeparator />
                                            <DropdownMenuLabel className="text-[10px] uppercase font-bold text-muted-foreground px-2 py-1">Media Quality</DropdownMenuLabel>
                                            <DropdownMenuRadioGroup value={uploadQuality} onValueChange={setUploadQuality}>
                                                <DropdownMenuRadioItem value="auto">Auto (Recommended)</DropdownMenuRadioItem>
                                                <DropdownMenuRadioItem value="best">Best Quality</DropdownMenuRadioItem>
                                                <DropdownMenuRadioItem value="saver">Data Saver</DropdownMenuRadioItem>
                                            </DropdownMenuRadioGroup>

                                            <DropdownMenuSeparator />
                                            <DropdownMenuLabel className="text-[10px] uppercase font-bold text-muted-foreground px-2 py-1">Auto Download</DropdownMenuLabel>
                                            <DropdownMenuItem className="flex justify-between items-center w-full">
                                                On Mobile Data <Badge variant="outline" className="text-[10px]">None</Badge>
                                            </DropdownMenuItem>
                                            <DropdownMenuItem className="flex justify-between items-center w-full">
                                                On WiFi <Badge variant="outline" className="text-[10px]">All Media</Badge>
                                            </DropdownMenuItem>
                                        </DropdownMenuSubContent>
                                    </DropdownMenuSub>

                                    <DropdownMenuSeparator />
                                    
                                    <DropdownMenuItem onClick={() => setIsInviteDialogOpen(true)}>
                                        <UserPlus className="mr-2 h-4 w-4" /> Invite a Friend
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </div>
                    </div>
                </div>
                <input 
                    type="file" 
                    ref={bannerInputRef} 
                    onChange={handleBannerUpload} 
                    className="hidden" 
                    accept="image/*" 
                />
            </div>

            {activeTab !== 'calls' && (
                <div className="flex items-center gap-2 overflow-x-auto pb-6 scrollbar-hide">
                    {filterOptions.map((option) => (
                        <Button
                            key={option.id}
                            variant={messageFilter === option.id ? 'default' : 'outline'}
                            size="sm"
                            onClick={() => setMessageFilter(option.id as any)}
                            className="rounded-full px-4 h-8 text-xs whitespace-nowrap shadow-sm"
                        >
                            {option.id === 'favorite' && <Star className={cn("mr-1.5 h-3 w-3", messageFilter === 'favorite' && "fill-current")} />}
                            {option.id === 'unread' && <Circle className={cn("mr-1.5 h-2 w-2 fill-current", messageFilter === 'unread' ? "text-primary-foreground" : "text-primary")} />}
                            {option.label}
                        </Button>
                    ))}
                </div>
            )}

            <Dialog open={isLockDialogOpen} onOpenChange={setIsLockDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Locked Chats</DialogTitle>
                        <DialogDescription>Enter your password to view locked conversations.</DialogDescription>
                    </DialogHeader>
                    <div className="py-4 space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="pass">Password</Label>
                            <Input id="pass" type="password" placeholder="••••••" />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button onClick={() => { setIsLockDialogOpen(false); toast({ title: "Unlocked", description: "Safe to browse." }); }}>Unlock</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <Dialog open={isInviteDialogOpen} onOpenChange={setIsInviteDialogOpen}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Invite a Friend</DialogTitle>
                        <DialogDescription>Share your profile or group link with others.</DialogDescription>
                    </DialogHeader>
                    <div className="flex flex-col items-center justify-center space-y-6 py-6">
                        <div className="bg-white p-4 rounded-xl shadow-inner border-2 border-primary/20">
                            <QrCode className="h-40 w-40 text-black" />
                        </div>
                        <p className="text-sm font-medium">Your Personal QR Code</p>
                        <div className="flex w-full gap-2">
                            <Input value={`https://simuze2.app/invite/${user?.uid || 'u123'}`} readOnly />
                            <Button size="icon" onClick={() => handleFeatureAction('Link Copied')}>
                                <Share2 className="h-4 w-4" />
                            </Button>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>

            <Dialog open={isCreateGroupOpen} onOpenChange={setIsCreateGroupOpen}>
                <DialogContent className="sm:max-w-lg">
                    <DialogHeader>
                        <DialogTitle>Create New {activeTab === 'groups' ? 'Group' : 'Community'}</DialogTitle>
                        <DialogDescription>Set up a space for connection or business.</DialogDescription>
                    </DialogHeader>
                    <div className="py-4 space-y-6">
                        <div className="space-y-2">
                            <Label htmlFor="g-name">Name</Label>
                            <Input id="g-name" value={newGroupName} onChange={(e) => setNewGroupName(e.target.value)} placeholder="e.g., Tech Enthusiasts TZ" />
                        </div>
                        <div className="space-y-3">
                            <Label>Category Type</Label>
                            <RadioGroup value={newGroupType} onValueChange={(v) => setNewGroupType(v as any)} className="grid grid-cols-2 gap-4">
                                <div>
                                    <RadioGroupItem value="socializing" id="type-social" className="peer sr-only" />
                                    <Label
                                        htmlFor="type-social"
                                        className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary"
                                    >
                                        <Users className="mb-3 h-6 w-6" />
                                        <span className="font-semibold">Socializing</span>
                                        <span className="text-[10px] text-muted-foreground text-center mt-1">Friends, Hobbies & Fun</span>
                                    </Label>
                                </div>
                                <div>
                                    <RadioGroupItem value="professional" id="type-prof" className="peer sr-only" />
                                    <Label
                                        htmlFor="type-prof"
                                        className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary"
                                    >
                                        <Briefcase className="mb-3 h-6 w-6" />
                                        <span className="font-semibold">Professional</span>
                                        <span className="text-[10px] text-muted-foreground text-center mt-1">Business, Jobs & Networking</span>
                                    </Label>
                                </div>
                            </RadioGroup>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="g-desc">Description (Optional)</Label>
                            <Textarea id="g-desc" placeholder="What is this space about?" rows={3} />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsCreateGroupOpen(false)}>Cancel</Button>
                        <Button onClick={handleCreateGroup}>Create Space</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <Tabs defaultValue="messages" className="w-full" onValueChange={setActiveTab}>
                <TabsList className="grid w-full grid-cols-4">
                    <TabsTrigger value="messages">Messages</TabsTrigger>
                    <TabsTrigger value="groups">Groups</TabsTrigger>
                    <TabsTrigger value="calls">Calls</TabsTrigger>
                    <TabsTrigger value="communities">Communities</TabsTrigger>
                </TabsList>
                <TabsContent value="messages">
                    <div className="relative mt-4 mb-2">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input 
                            placeholder="Search account names or messages..." 
                            className="pl-10 rounded-full bg-muted/50 border-none"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                    <Card>
                        <CardContent className="p-0">
                            <div className="divide-y">
                                {areConversationsLoading && (
                                    <>
                                        <ConversationSkeleton />
                                        <ConversationSkeleton />
                                    </>
                                )}

                                {privateChats && privateChats.map((convo) => {
                                    const otherUserId = getOtherParticipant(convo.participants, user?.uid || 'current');
                                    if (!otherUserId) return null;
                                    const otherUserDetails = convo.participantDetails[otherUserId] || {};

                                    return (
                                        <Link key={convo.id} href={`/messages/${convo.id}`} className="block hover:bg-muted/50 transition-colors">
                                            <div className="flex items-center gap-4 p-4">
                                                <div className="relative">
                                                    <Avatar className="h-12 w-12">
                                                        <AvatarImage src={otherUserDetails.profilePictureUrl} />
                                                        <AvatarFallback><UserIcon /></AvatarFallback>
                                                    </Avatar>
                                                    {convo.unreadCount && convo.unreadCount > 0 && (
                                                        <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground border-2 border-background">
                                                            {convo.unreadCount}
                                                        </span>
                                                    )}
                                                </div>
                                                <div className="flex-1">
                                                    <div className="flex justify-between">
                                                        <div className="flex items-center gap-2">
                                                            <h3 className="font-semibold">{otherUserDetails.displayName || 'Chat User'}</h3>
                                                            {convo.isFavorite && <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />}
                                                        </div>
                                                        <span className="text-xs text-muted-foreground">
                                                            {convo.lastMessageTimestamp?.toDate ? <RelativeTime date={convo.lastMessageTimestamp.toDate()} /> : ''}
                                                        </span>
                                                    </div>
                                                    <p className={cn(
                                                        "text-sm truncate",
                                                        convo.unreadCount && convo.unreadCount > 0 ? "text-foreground font-medium" : "text-muted-foreground"
                                                    )}>
                                                        {convo.lastMessage}
                                                    </p>
                                                </div>
                                            </div>
                                        </Link>
                                    )
                                })}

                                {!areConversationsLoading && (!privateChats || privateChats.length === 0) && (
                                    <div className="text-center py-20 text-muted-foreground">
                                        <MessagesSquare className="mx-auto h-12 w-12" />
                                        <h3 className="mt-4 text-lg font-semibold">
                                            {searchQuery ? 'No results found' : (messageFilter === 'all' ? 'No messages yet' : `No ${messageFilter} messages`)}
                                        </h3>
                                        <p className="mt-2 text-sm px-10">
                                            {searchQuery 
                                                ? `We couldn't find any matches for "${searchQuery}" in your messages.`
                                                : (messageFilter === 'all' 
                                                    ? 'When you start a conversation with a seller, it will appear here.'
                                                    : `You don't have any conversations that match the "${messageFilter}" filter.`)}
                                        </p>
                                    </div>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>
                <TabsContent value="groups">
                    <div className="relative mt-4 mb-2">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input 
                            placeholder="Search group names or texts..." 
                            className="pl-10 rounded-full bg-muted/50 border-none"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                    <Card>
                        <CardContent className="p-0">
                            <div className="divide-y">
                                {groupChats.length > 0 ? (
                                    groupChats.map(convo => (
                                        <Link key={convo.id} href={`/messages/${convo.id}`} className="block hover:bg-muted/50 transition-colors">
                                            <div className="flex items-center gap-4 p-4">
                                                <div className={cn(
                                                    "h-12 w-12 rounded-full flex items-center justify-center relative",
                                                    convo.mode === 'meeting' ? "bg-indigo-600 text-white" : "bg-primary/10 text-primary"
                                                )}>
                                                    {convo.mode === 'meeting' ? <Zap className="h-6 w-6 animate-pulse" /> : <Shield className="h-6 w-6" />}
                                                    {convo.groupType === 'professional' && (
                                                        <Briefcase className="absolute -bottom-1 -right-1 h-4 w-4 bg-background rounded-full p-0.5 text-blue-500 border" />
                                                    )}
                                                    {convo.unreadCount && convo.unreadCount > 0 && (
                                                        <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground border-2 border-background">
                                                            {convo.unreadCount}
                                                        </span>
                                                    )}
                                                </div>
                                                <div className="flex-1">
                                                    <div className="flex justify-between items-center">
                                                        <div className="flex items-center gap-2">
                                                            <h3 className="font-semibold">{convo.groupName || 'Team Discussion'}</h3>
                                                            {convo.mode === 'meeting' && <Badge variant="destructive" className="text-[8px] h-4 py-0 px-1 animate-pulse">Meeting Live</Badge>}
                                                            {convo.isFavorite && <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />}
                                                        </div>
                                                        <Badge variant="outline" className="text-[10px] capitalize">
                                                            {convo.groupType || 'Socializing'}
                                                        </Badge>
                                                    </div>
                                                    <p className={cn(
                                                        "text-sm truncate",
                                                        convo.unreadCount && convo.unreadCount > 0 ? "text-foreground font-medium" : "text-muted-foreground"
                                                    )}>
                                                        {convo.lastMessage}
                                                    </p>
                                                </div>
                                            </div>
                                        </Link>
                                    ))
                                ) : (
                                    <div className="text-center py-20 text-muted-foreground px-6">
                                        <div className="flex justify-center gap-4 mb-4">
                                            <div className="p-3 bg-muted rounded-xl"><Users className="h-8 w-8 text-primary" /></div>
                                            <div className="p-3 bg-muted rounded-xl"><Briefcase className="h-8 w-8 text-blue-500" /></div>
                                        </div>
                                        <h3 className="text-lg font-semibold">
                                            {searchQuery ? 'No groups found' : (messageFilter === 'all' ? 'No Groups Joined' : `No ${messageFilter} groups`)}
                                        </h3>
                                        <Button className="mt-6" variant="outline" onClick={() => setIsCreateGroupOpen(true)}>
                                            <Plus className="mr-2 h-4 w-4" /> Create Group
                                        </Button>
                                    </div>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>
                <TabsContent value="calls">
                     <Card className="mt-4">
                        <CardContent className="p-0">
                           <CallHistory />
                        </CardContent>
                    </Card>
                </TabsContent>
                <TabsContent value="communities">
                     <div className="space-y-6 mt-4">
                        <Card className="bg-primary/5 border-primary/20">
                            <CardContent className="p-6">
                                <div className="flex flex-col md:flex-row items-center gap-6">
                                    <div className="flex-1 text-center md:text-left">
                                        <h2 className="text-2xl font-bold font-headline text-primary">Discover Communities</h2>
                                        <p className="text-muted-foreground mt-2">
                                            Find your tribe. Join specialized spaces for hobbies or professional growth.
                                        </p>
                                        <div className="flex flex-wrap justify-center md:justify-start gap-2 mt-4">
                                            <Button size="sm" variant="secondary" className="gap-2">
                                                <Users className="h-4 w-4" /> Socializing
                                            </Button>
                                            <Button size="sm" variant="secondary" className="gap-2">
                                                <Briefcase className="h-4 w-4" /> Professional
                                            </Button>
                                        </div>
                                    </div>
                                    <div className="w-full md:w-1/3 relative">
                                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                        <Input className="pl-10" placeholder="Search categories..." />
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* VIRTUAL JOINED COMMUNITY (Design Stage) */}
                        <div className="mb-8">
                            <h3 className="text-sm font-bold uppercase tracking-widest text-muted-foreground mb-4 px-2">Your Communities (Demo)</h3>
                            <Link href="/messages/demo_community" className="block">
                                <Card className="hover:bg-primary/5 transition-colors border-l-4 border-l-primary">
                                    <CardContent className="p-4 flex items-center gap-4">
                                        <Avatar className="h-12 w-12 rounded-xl">
                                            <AvatarImage src="https://picsum.photos/seed/busara/200" />
                                            <AvatarFallback>S</AvatarFallback>
                                        </Avatar>
                                        <div className="flex-1 min-w-0">
                                            <h4 className="font-bold truncate">Sauti za Busara Fans</h4>
                                            <p className="text-xs text-muted-foreground truncate">Official Hub for Festival Lovers</p>
                                        </div>
                                        <div className="bg-primary text-primary-foreground text-[10px] font-bold px-2 py-1 rounded-full animate-pulse">12 NEW</div>
                                    </CardContent>
                                </Card>
                            </Link>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <Card className="hover:shadow-md transition-shadow cursor-pointer border-l-4 border-l-primary">
                                <CardContent className="p-4 flex items-start gap-4">
                                    <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                                        <Users className="h-6 w-6 text-primary" />
                                    </div>
                                    <div className="flex-1 overflow-hidden">
                                        <h3 className="font-bold">Socializing Hubs</h3>
                                        <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
                                            Music, Festivals, Lifestyle, and Personal growth communities.
                                        </p>
                                        <p className="text-[10px] text-primary font-bold mt-2 uppercase tracking-wider">12 Active Spaces</p>
                                    </div>
                                </CardContent>
                            </Card>

                            <Card className="hover:shadow-md transition-shadow cursor-pointer border-l-4 border-l-blue-500">
                                <CardContent className="p-4 flex items-start gap-4">
                                    <div className="h-12 w-12 rounded-lg bg-blue-500/10 flex items-center justify-center shrink-0">
                                        <Briefcase className="h-6 w-6 text-blue-500" />
                                    </div>
                                    <div className="flex-1 overflow-hidden">
                                        <h3 className="font-bold">Professional Networks</h3>
                                        <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
                                            B2B, Wholesalers, Real Estate, and Tech networking spaces.
                                        </p>
                                        <p className="text-[10px] text-blue-500 font-bold mt-2 uppercase tracking-wider">8 Business Spaces</p>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>

                        <div className="text-center py-8 text-muted-foreground">
                            <Shield className="mx-auto h-12 w-12 mb-4 opacity-20" />
                            <h3 className="text-lg font-semibold">Protected Spaces</h3>
                            <p className="text-sm max-w-sm mx-auto mt-2">
                                All communities are moderated to ensure high-quality interactions and security.
                            </p>
                            <Button className="mt-6" variant="outline" onClick={() => setIsCreateGroupOpen(true)}>
                                <Plus className="mr-2 h-4 w-4" /> Launch Community
                            </Button>
                        </div>
                     </div>
                </TabsContent>
            </Tabs>
        </div>
    );
}

function ConversationSkeleton() {
    return (
        <div className="flex items-center gap-4 p-4">
            <Skeleton className="h-12 w-12 rounded-full" />
            <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-4 w-3/4" />
            </div>
        </div>
    )
}
