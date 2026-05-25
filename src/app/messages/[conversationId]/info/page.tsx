'use client';

import React, { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useDoc, useCollection, useFirebase, useMemoFirebase } from '@/firebase';
import { doc, collection, query, orderBy } from 'firebase/firestore';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
    ArrowLeft, 
    Image as ImageIcon, 
    FileText, 
    Link as LinkIcon, 
    Bell, 
    Download, 
    Trash2, 
    UserPlus, 
    Shield, 
    Smartphone,
    Info,
    Volume2,
    HardDrive,
    LogOut,
    Loader2
} from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import Image from 'next/image';

type Message = {
    id: string;
    text?: string;
    senderId: string;
    timestamp: any;
    mediaUrl?: string;
    mediaType?: 'image' | 'video' | 'file';
};

type ConversationData = {
    id: string;
    isGroup?: boolean;
    groupName?: string;
    groupAvatar?: string;
    participants: string[];
    participantDetails?: { [key: string]: { displayName: string, profilePictureUrl?: string, bio?: string } };
    groupType?: 'socializing' | 'professional';
};

export default function ChatInfoPage({ params }: { params: Promise<{ conversationId: string }> }) {
    const { conversationId } = React.use(params);
    const router = useRouter();
    const { toast } = useToast();
    const { firestore, user } = useFirebase();

    const [autoDownload, setAutoDownload] = useState(true);
    const [notificationsEnabled, setNotificationsEnabled] = useState(true);
    const [ringtone, setRingtone] = useState('default');

    const convoDocRef = useMemoFirebase(() => {
        if (!firestore || !conversationId) return null;
        return doc(firestore, 'chats', conversationId);
    }, [firestore, conversationId]);

    const { data: convo, isLoading: isConvoLoading } = useDoc<ConversationData>(convoDocRef);
    const myId = user?.uid || 'current';
    
    const otherParticipantId = useMemo(() => convo?.participants?.find(p => p !== myId), [convo, myId]);
    const otherParticipant = useMemo(() => convo?.participantDetails?.[otherParticipantId || ''], [convo, otherParticipantId]);

    const messagesQuery = useMemoFirebase(() => {
        if (!firestore || !conversationId) return null;
        return query(collection(firestore, 'chats', conversationId, 'messages'), orderBy('timestamp', 'desc'));
    }, [firestore, conversationId]);

    const { data: messages } = useCollection<Message>(messagesQuery);
    
    const media = useMemo(() => messages?.filter(m => m.mediaUrl && (m.mediaType === 'image' || m.mediaType === 'video')) || [], [messages]);
    const documents = useMemo(() => messages?.filter(m => m.mediaType === 'file') || [], [messages]);
    const links = useMemo(() => {
        const urlRegex = /(https?:\/\/[^\s]+)/g;
        return messages?.filter(m => m.text?.match(urlRegex)).map(m => ({
            id: m.id,
            url: m.text?.match(urlRegex)?.[0] || '',
            timestamp: m.timestamp
        })) || [];
    }, [messages]);

    const handleCreateGroup = () => {
        toast({ title: "Creating Group...", description: `Starting a new group with ${otherParticipant?.displayName}` });
    };

    const handleClearChat = () => {
        toast({ title: "Manage Storage", description: "Chat cache cleared. Firestore history remains." });
    };

    if (isConvoLoading) return <div className="h-screen flex items-center justify-center bg-background"><Loader2 className="animate-spin text-primary" /></div>;
    if (!convo) return <div className="p-20 text-center italic opacity-40">Conversation node unreachable.</div>;

    return (
        <div className="container max-w-2xl mx-auto p-0 flex flex-col h-full bg-muted/10">
            <header className="flex items-center gap-4 py-4 border-b sticky top-0 z-10 px-4 bg-background">
                <Button variant="ghost" size="icon" onClick={() => router.back()}><ArrowLeft /></Button>
                <h1 className="font-bold text-lg">Chat Details</h1>
            </header>

            <ScrollArea className="flex-1 pb-24">
                <div className="p-4 space-y-6">
                    <Card className="text-center p-6 border-none shadow-none bg-transparent">
                        <Avatar className="h-32 w-32 mx-auto mb-4 border-4 border-primary/10">
                            <AvatarImage src={convo.isGroup ? convo.groupAvatar : otherParticipant?.profilePictureUrl} />
                            <AvatarFallback className="text-4xl">{convo.isGroup ? 'G' : (otherParticipant?.displayName?.charAt(0) || 'U')}</AvatarFallback>
                        </Avatar>
                        <h2 className="text-2xl font-black italic tracking-tighter uppercase">
                            {convo.isGroup ? convo.groupName : otherParticipant?.displayName}
                        </h2>
                        <p className="text-sm text-muted-foreground mt-2 max-w-xs mx-auto leading-relaxed">
                            {otherParticipant?.bio || "Participating in the Jefis Ecosystem."}
                        </p>
                        <div className="flex items-center justify-center gap-3 mt-6">
                            {!convo.isGroup && (
                                <Button className="rounded-full gap-2 px-6" onClick={handleCreateGroup}>
                                    <UserPlus className="h-4 w-4" /> Create Group
                                </Button>
                            )}
                            <Button variant="outline" className="rounded-full gap-2 px-6" onClick={() => router.push(`/profile/${otherParticipantId}`)}>
                                <Shield className="h-4 w-4" /> View Profile
                            </Button>
                        </div>
                    </Card>

                    <Tabs defaultValue="media" className="w-full">
                        <TabsList className="grid w-full grid-cols-3 h-12 bg-muted/50 rounded-xl p-1">
                            <TabsTrigger value="media" className="gap-2"><ImageIcon className="h-4 w-4"/> Media</TabsTrigger>
                            <TabsTrigger value="docs" className="gap-2"><FileText className="h-4 w-4"/> Docs</TabsTrigger>
                            <TabsTrigger value="links" className="gap-2"><LinkIcon className="h-4 w-4"/> Links</TabsTrigger>
                        </TabsList>
                        
                        <TabsContent value="media" className="mt-4">
                            <Card className="border-none shadow-sm">
                                <CardContent className="p-4">
                                    {media.length > 0 ? (
                                        <div className="grid grid-cols-3 gap-2">
                                            {media.map(m => (
                                                <div key={m.id} className="relative aspect-square rounded-md overflow-hidden bg-muted group cursor-pointer">
                                                    <Image src={m.mediaUrl!} alt="Shared media" fill className="object-cover transition-transform group-hover:scale-105" />
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <div className="py-12 text-center text-muted-foreground italic text-sm">No media shared yet.</div>
                                    )}
                                </CardContent>
                            </Card>
                        </TabsContent>

                        <TabsContent value="docs" className="mt-4">
                            <Card className="border-none shadow-sm">
                                <CardContent className="p-2">
                                    {documents.length > 0 ? (
                                        <div className="space-y-1">
                                            {documents.map(d => (
                                                <div key={d.id} className="flex items-center gap-3 p-3 hover:bg-muted/50 rounded-lg transition-colors cursor-pointer">
                                                    <div className="h-10 w-10 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600"><FileText className="h-5 w-5"/></div>
                                                    <div className="flex-1 min-w-0">
                                                        <p className="text-sm font-bold truncate">Resource_{d.id.substring(0,5)}</p>
                                                        <p className="text-[10px] text-muted-foreground uppercase font-black tracking-widest">Shared File</p>
                                                    </div>
                                                    <Download className="h-4 w-4 text-muted-foreground"/>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <div className="py-12 text-center text-muted-foreground italic text-sm">No documents shared yet.</div>
                                    )}
                                </CardContent>
                            </Card>
                        </TabsContent>

                        <TabsContent value="links" className="mt-4">
                            <Card className="border-none shadow-sm">
                                <CardContent className="p-2">
                                    {links.length > 0 ? (
                                        <div className="space-y-1">
                                            {links.map(l => (
                                                <a key={l.id} href={l.url} target="_blank" className="flex items-center gap-3 p-3 hover:bg-muted/50 rounded-lg transition-colors group">
                                                    <div className="h-10 w-10 rounded-lg bg-green-50 flex items-center justify-center text-green-600 group-hover:scale-110 transition-transform"><LinkIcon className="h-5 w-5"/></div>
                                                    <div className="flex-1 min-w-0">
                                                        <p className="text-sm font-bold truncate text-blue-600">{l.url}</p>
                                                        <p className="text-[10px] text-muted-foreground uppercase font-black tracking-widest">Web Link</p>
                                                    </div>
                                                </a>
                                            ))}
                                        </div>
                                    ) : (
                                        <div className="py-12 text-center text-muted-foreground italic text-sm">No links shared yet.</div>
                                    )}
                                </CardContent>
                            </Card>
                        </TabsContent>
                    </Tabs>

                    <div className="space-y-4">
                        <h3 className="text-xs font-black uppercase tracking-widest text-muted-foreground ml-1">Configuration</h3>
                        <Card>
                            <CardContent className="p-0 divide-y">
                                <div className="flex items-center justify-between p-4">
                                    <div className="flex items-center gap-3">
                                        <div className="h-8 w-8 rounded-full bg-blue-50 flex items-center justify-center text-blue-600"><Download className="h-4 w-4"/></div>
                                        <div className="space-y-0.5">
                                            <Label className="text-sm font-bold">Auto-Download Media</Label>
                                            <p className="text-[10px] text-muted-foreground">Save images/videos to gallery</p>
                                        </div>
                                    </div>
                                    <Switch checked={autoDownload} onCheckedChange={setAutoDownload} />
                                </div>
                                <div className="flex items-center justify-between p-4">
                                    <div className="flex items-center gap-3">
                                        <div className="h-8 w-8 rounded-full bg-orange-50 flex items-center justify-center text-orange-600"><Bell className="h-4 w-4"/></div>
                                        <div className="space-y-0.5">
                                            <Label className="text-sm font-bold">Chat Notifications</Label>
                                            <p className="text-[10px] text-muted-foreground">Alerts for new messages</p>
                                        </div>
                                    </div>
                                    <Switch checked={notificationsEnabled} onCheckedChange={setNotificationsEnabled} />
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    <div className="space-y-4">
                        <h3 className="text-xs font-black uppercase tracking-widest text-muted-foreground ml-1">Storage & Data</h3>
                        <Card className="border-l-4 border-l-red-500">
                            <CardContent className="p-4 space-y-4">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3 text-red-600">
                                        <HardDrive className="h-5 w-5"/>
                                        <span className="text-sm font-bold">Session Size</span>
                                    </div>
                                    <span className="font-mono text-sm font-black">Dynamic</span>
                                </div>
                                <Progress value={5} className="h-1.5" />
                                <div className="flex gap-2">
                                    <Button variant="outline" size="sm" className="flex-1 text-xs border-red-200 text-red-600 hover:bg-red-50" onClick={handleClearChat}>
                                        <Trash2 className="h-3 w-3 mr-2"/> Clear Cache
                                    </Button>
                                    <Button variant="destructive" size="sm" className="flex-1 text-xs shadow-lg">
                                        <LogOut className="h-3 w-3 mr-2"/> Purge History
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    <div className="text-center py-6">
                        <p className="text-[10px] text-muted-foreground uppercase font-black tracking-[0.2em]">Encrypted Signal Established</p>
                    </div>
                </div>
            </ScrollArea>
        </div>
    );
}