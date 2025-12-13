
'use client';

import { useCollection, useFirebase, useMemoFirebase } from "@/firebase";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { collection, query, where } from "firebase/firestore";
import { Bot, MessagesSquare, User as UserIcon, Phone, Users, Shield } from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDistanceToNow } from "date-fns";
import { Button } from "@/components/ui/button";

type Conversation = {
    id: string;
    participants: string[];
    lastMessage: string;
    lastMessageSender: string;
    lastMessageTimestamp: any;
    participantDetails: { [key: string]: { displayName: string, profilePictureUrl?: string } };
};

const getOtherParticipant = (participants: string[], currentUserId: string) => {
    return participants.find(p => p !== currentUserId);
}

export default function MessagesPage() {
    const { firestore, user } = useFirebase();

    const conversationsQuery = useMemoFirebase(() => {
        if (!user || !firestore) return null;
        return query(collection(firestore, 'messages'), where('participants', 'array-contains', user.uid));
    }, [firestore, user]);

    const { data: conversations, isLoading: areConversationsLoading } = useCollection<Conversation>(conversationsQuery);

    return (
        <div className="container max-w-4xl mx-auto py-12 px-4 pb-24">
            <h1 className="text-4xl font-headline font-bold mb-8 text-primary">My Messages</h1>

            <div className="grid grid-cols-3 gap-4 mb-8">
                <FeatureButton href="/calls" icon={Phone} label="Calls" />
                <FeatureButton href="/groups" icon={Users} label="Groups" />
                <FeatureButton href="/communities" icon={Shield} label="Communities" />
            </div>

            <Card>
                <CardContent className="p-0">
                    <div className="divide-y">
                        {/* Estel Chat */}
                        <Link href="/chatbot" className="block hover:bg-muted/50 transition-colors">
                             <div className="flex items-center gap-4 p-4">
                                <Avatar className="h-12 w-12 border-2 border-purple-500">
                                    <AvatarFallback className="bg-purple-100 dark:bg-purple-900"><Bot className="h-6 w-6 text-purple-600 dark:text-purple-400" /></AvatarFallback>
                                </Avatar>
                                <div className="flex-1">
                                    <div className="flex justify-between">
                                        <h3 className="font-semibold">Estel (AI Assistant)</h3>
                                    </div>
                                    <p className="text-sm text-muted-foreground truncate">Ask me for help or product recommendations!</p>
                                </div>
                            </div>
                        </Link>

                        {areConversationsLoading && (
                            <>
                                <ConversationSkeleton />
                                <ConversationSkeleton />
                            </>
                        )}

                        {conversations && conversations.map((convo) => {
                            const otherUserId = getOtherParticipant(convo.participants, user!.uid);
                            if (!otherUserId) return null; // Should not happen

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
                                                    {convo.lastMessageTimestamp?.toDate ? formatDistanceToNow(convo.lastMessageTimestamp.toDate(), { addSuffix: true }) : ''}
                                                </span>
                                            </div>
                                            <p className="text-sm text-muted-foreground truncate">{convo.lastMessage}</p>
                                        </div>
                                    </div>
                                </Link>
                            )
                        })}

                        {!areConversationsLoading && (!conversations || conversations.length === 0) && (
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
        </div>
    );
}

function FeatureButton({ href, icon: Icon, label }: { href: string; icon: React.ElementType; label: string; }) {
    return (
        <Link href={href}>
            <Button variant="outline" className="w-full h-20 flex-col gap-2">
                <Icon className="h-6 w-6 text-primary" />
                <span>{label}</span>
            </Button>
        </Link>
    )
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
