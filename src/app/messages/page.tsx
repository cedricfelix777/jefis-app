'use client';

import { useCollection, useFirebase, useMemoFirebase } from "@/firebase";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { collection, query, where, orderBy } from "firebase/firestore";
import { MessagesSquare, User as UserIcon } from "lucide-react";
import Link from "next/link";
import { useMemo, useState, useEffect } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDistanceToNow } from "date-fns";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CallHistory } from "@/components/call-history";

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

    return (
        <div className="container max-w-4xl mx-auto py-12 px-4 pb-24">
            <h1 className="text-4xl font-headline font-bold mb-8 text-primary">My Messages</h1>

            <Tabs defaultValue="messages" className="w-full">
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
                                    if (!otherUserId) return null; // Should not happen in a private chat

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
                        <CardContent className="text-center py-20 text-muted-foreground">
                            <MessagesSquare className="mx-auto h-12 w-12" />
                            <h3 className="mt-4 text-lg font-semibold">No Groups Joined</h3>
                            <p className="mt-2 text-sm">
                                You can create or join groups. This feature is coming soon!
                            </p>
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
                            <MessagesSquare className="mx-auto h-12 w-12" />
                            <h3 className="mt-4 text-lg font-semibold">No Communities Joined</h3>
                            <p className="mt-2 text-sm">
                                You can create or join communities. This feature is coming soon!
                            </p>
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
