
'use client';

import { useCollection, useFirebase, useMemoFirebase } from "@/firebase";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { collection, query, where, orderBy } from "firebase/firestore";
import { MessagesSquare, User as UserIcon, MoreVertical, Lock, UserPlus, Settings, Image as ImageIcon, Bell, Database, QrCode, Share2, Plus, Shield } from "lucide-react";
import Link from "next/link";
import { useMemo, useState, useEffect } from "react";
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
};

const getOtherParticipant = (participants: string[], currentUserId: string) => {
    return participants.find(p => p !== currentUserId);
}

export default function MessagesPage() {
    const { firestore, user } = useFirebase();
    const { toast } = useToast();
    const [activeTab, setActiveTab] = useState('messages');
    
    // Dialog States
    const [isLockDialogOpen, setIsLockDialogOpen] = useState(false);
    const [isInviteDialogOpen, setIsInviteDialogOpen] = useState(false);
    const [isCreateGroupOpen, setIsCreateGroupOpen] = useState(false);

    const conversationsQuery = useMemoFirebase(() => {
        if (!user || !firestore) return null;
        return query(
            collection(firestore, 'chats'), 
            where('participants', 'array-contains', user.uid), 
            orderBy('lastMessageTimestamp', 'desc')
        );
    }, [firestore, user]);

    const { data: conversations, isLoading: areConversationsLoading } = useCollection<Conversation>(conversationsQuery);
    
    const { privateChats, groupChats } = useMemo(() => {
        if (!conversations) {
            return { privateChats: [], groupChats: [] };
        }
        const privateChats = conversations?.filter(c => !c.isGroup) || [];
        const groupChats = conversations?.filter(c => c.isGroup) || [];
        return { privateChats, groupChats };
    }, [conversations]);

    const handleFeatureAction = (feature: string) => {
        toast({ title: feature, description: "This setting has been updated." });
    };

    return (
        <div className="container max-w-4xl mx-auto py-12 px-4 pb-24">
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-4xl font-headline font-bold text-primary">My Messages</h1>
                
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                            <MoreVertical className="h-6 w-6" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-64">
                        <DropdownMenuItem onClick={() => setIsLockDialogOpen(true)}>
                            <Lock className="mr-2 h-4 w-4" /> Locked Chats
                        </DropdownMenuItem>
                        
                        {(activeTab === 'groups' || activeTab === 'communities') && (
                            <DropdownMenuItem onClick={() => setIsCreateGroupOpen(true)}>
                                <Plus className="mr-2 h-4 w-4" /> Create {activeTab === 'groups' ? 'Group' : 'Community'}
                            </DropdownMenuItem>
                        )}

                        <DropdownMenuSeparator />
                        
                        {/* Settings Submenu */}
                        <DropdownMenuSub>
                            <DropdownMenuSubTrigger>
                                <Settings className="mr-2 h-4 w-4" /> Settings
                            </DropdownMenuSubTrigger>
                            <DropdownMenuSubContent>
                                <DropdownMenuItem onClick={() => handleFeatureAction('Theme')}>Chat Themes</DropdownMenuItem>
                                <DropdownMenuItem onClick={() => handleFeatureAction('Font')}>Font Size</DropdownMenuItem>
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

                        {/* Notifications Submenu */}
                        <DropdownMenuSub>
                            <DropdownMenuSubTrigger>
                                <Bell className="mr-2 h-4 w-4" /> Notifications
                            </DropdownMenuSubTrigger>
                            <DropdownMenuSubContent>
                                <DropdownMenuItem onClick={() => handleFeatureAction('Tone')}>Tone</DropdownMenuItem>
                                <DropdownMenuItem className="flex justify-between items-center w-full">
                                    Vibrate <Switch onCheckedChange={() => handleFeatureAction('Vibrate')} />
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => handleFeatureAction('Reactions')}>Reactions</DropdownMenuItem>
                                <DropdownMenuItem onClick={() => handleFeatureAction('Pop up')}>Pop up</DropdownMenuItem>
                                <DropdownMenuItem onClick={() => handleFeatureAction('Ringtone')}>Ringtone</DropdownMenuItem>
                                <DropdownMenuItem onClick={() => handleFeatureAction('Reminders')}>Reminders</DropdownMenuItem>
                            </DropdownMenuSubContent>
                        </DropdownMenuSub>

                        {/* Storage Submenu */}
                        <DropdownMenuSub>
                            <DropdownMenuSubTrigger>
                                <Database className="mr-2 h-4 w-4" /> Storage
                            </DropdownMenuSubTrigger>
                            <DropdownMenuSubContent>
                                <DropdownMenuItem onClick={() => handleFeatureAction('Manage Storage')}>Manage Storage</DropdownMenuItem>
                                <DropdownMenuItem className="flex justify-between items-center w-full">
                                    Data Saver <Switch onCheckedChange={() => handleFeatureAction('Data Saver')} />
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => handleFeatureAction('Usage')}>Network Usage</DropdownMenuItem>
                                <DropdownMenuItem onClick={() => handleFeatureAction('Quality')}>Upload Quality</DropdownMenuItem>
                                <DropdownMenuItem onClick={() => handleFeatureAction('Auto Download')}>Auto Download</DropdownMenuItem>
                            </DropdownMenuSubContent>
                        </DropdownMenuSub>

                        <DropdownMenuSeparator />
                        
                        <DropdownMenuItem onClick={() => setIsInviteDialogOpen(true)}>
                            <UserPlus className="mr-2 h-4 w-4" /> Invite a Friend
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>

            {/* Dialogs */}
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
                            <Input value="https://simuze2.app/invite/u123" readOnly />
                            <Button size="icon" onClick={() => handleFeatureAction('Link Copied')}>
                                <Share2 className="h-4 w-4" />
                            </Button>
                        </div>
                    </div>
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
                    <Card className="mt-4">
                        <CardContent className="p-0">
                            <div className="divide-y">
                                {areConversationsLoading && (
                                    <>
                                        <ConversationSkeleton />
                                        <ConversationSkeleton />
                                    </>
                                )}

                                {privateChats && privateChats.map((convo) => {
                                    const otherUserId = getOtherParticipant(convo.participants, user!.uid);
                                    if (!otherUserId) return null;

                                    const otherUserDetails = convo.participantDetails[otherUserId] || {};

                                    return (
                                        <Link key={convo.id} href={`/messages/${convo.id}`} className="block hover:bg-muted/50 transition-colors">
                                            <div className="flex items-center gap-4 p-4">
                                                <Avatar className="h-12 w-12">
                                                    <AvatarImage src={otherUserDetails.profilePictureUrl} />
                                                    <AvatarFallback><UserIcon /></AvatarFallback>
                                                </Avatar>
                                                <div className="flex-1">
                                                    <div className="flex justify-between">
                                                        <h3 className="font-semibold">{otherUserDetails.displayName || 'Chat User'}</h3>
                                                        <span className="text-xs text-muted-foreground">
                                                            {convo.lastMessageTimestamp?.toDate ? <RelativeTime date={convo.lastMessageTimestamp.toDate()} /> : ''}
                                                        </span>
                                                    </div>
                                                    <p className="text-sm text-muted-foreground truncate">{convo.lastMessage}</p>
                                                </div>
                                            </div>
                                        </Link>
                                    )
                                })}

                                {!areConversationsLoading && (!privateChats || privateChats.length === 0) && (
                                    <div className="text-center py-20 text-muted-foreground">
                                        <MessagesSquare className="mx-auto h-12 w-12" />
                                        <h3 className="mt-4 text-lg font-semibold">No messages yet</h3>
                                        <p className="mt-2 text-sm">
                                            When you start a conversation with a seller, it will appear here.
                                        </p>
                                    </div>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>
                <TabsContent value="groups">
                     <Card className="mt-4">
                        <CardContent className="p-0">
                            <div className="divide-y">
                                {groupChats.length > 0 ? (
                                    groupChats.map(convo => (
                                        <Link key={convo.id} href={`/messages/${convo.id}`} className="block hover:bg-muted/50 transition-colors">
                                            <div className="flex items-center gap-4 p-4">
                                                <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                                                    <Shield className="h-6 w-6 text-primary" />
                                                </div>
                                                <div className="flex-1">
                                                    <h3 className="font-semibold">Team Discussion</h3>
                                                    <p className="text-sm text-muted-foreground truncate">{convo.lastMessage}</p>
                                                </div>
                                            </div>
                                        </Link>
                                    ))
                                ) : (
                                    <div className="text-center py-20 text-muted-foreground">
                                        <MessagesSquare className="mx-auto h-12 w-12" />
                                        <h3 className="mt-4 text-lg font-semibold">No Groups Joined</h3>
                                        <p className="mt-2 text-sm">Create a group to start chatting professionally.</p>
                                        <Button className="mt-4" variant="outline" onClick={() => setIsCreateGroupOpen(true)}>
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
                     <Card className="mt-4">
                        <CardContent className="text-center py-20 text-muted-foreground">
                            <Shield className="mx-auto h-12 w-12" />
                            <h3 className="mt-4 text-lg font-semibold">Communities</h3>
                            <p className="mt-2 text-sm">Join social or professional communities here.</p>
                            <Button className="mt-4" variant="outline" onClick={() => handleFeatureAction('Community Creation Coming Soon')}>
                                Explore Communities
                            </Button>
                        </CardContent>
                    </Card>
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
