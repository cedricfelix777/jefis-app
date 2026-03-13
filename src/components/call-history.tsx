'use client';
import { useCollection, useFirebase, useMemoFirebase } from "@/firebase";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { collection, query, where, orderBy, or, serverTimestamp } from "firebase/firestore";
import { Phone, PhoneMissed, ArrowUpRight, ArrowDownLeft } from "lucide-react";
import { useMemo, useState, useEffect } from "react";
import { formatDistanceToNow } from "date-fns";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { addDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { Skeleton } from "./ui/skeleton";

function RelativeTime({ date }: { date: string | Date }) {
    const [mounted, setMounted] = useState(false);
    useEffect(() => setMounted(true), []);
    if (!mounted) return <span>...</span>;
    return <>{formatDistanceToNow(new Date(date), { addSuffix: true })}</>;
}

type Call = {
    id: string;
    callerId: string;
    callerName: string;
    callerAvatar: string;
    receiverId: string;
    receiverName: string;
    receiverAvatar: string;
    status: 'answered' | 'missed' | 'rejected' | 'ended';
    type: 'video' | 'audio';
    createdAt: any;
};

export function CallHistory() {
    const { firestore, user } = useFirebase();
    const router = useRouter();

    const callsQuery = useMemoFirebase(() => {
        if (!user || !firestore) return null;
        return query(
            collection(firestore, 'calls'),
            where('participants', 'array-contains', user.uid),
            orderBy('createdAt', 'desc')
        );
    }, [firestore, user]);
    
    const { data: allCalls, isLoading } = useCollection<Call>(callsQuery);

    const getCallIcon = (call: Call) => {
        const isOutgoing = call.callerId === user?.uid;
        const wasAnswered = call.status === 'answered' || call.status === 'ended';

        if (isOutgoing) {
            return <ArrowUpRight className={`h-5 w-5 ${wasAnswered ? 'text-green-500' : 'text-red-500'}`} />;
        } else {
            return <ArrowDownLeft className={`h-5 w-5 ${wasAnswered ? 'text-green-500' : 'text-red-500'}`} />;
        }
    }
    
     const startCall = async (otherUserId: string, otherUserName: string, otherUserAvatar: string, type: 'video' | 'audio') => {
        if (!firestore || !user) {
            router.push('/login');
            return;
        }
        const callsCollection = collection(firestore, 'calls');
        const newCall = {
            callerId: user.uid,
            callerName: user.displayName,
            callerAvatar: user.photoURL,
            receiverId: otherUserId,
            receiverName: otherUserName,
            receiverAvatar: otherUserAvatar,
            participants: [user.uid, otherUserId],
            status: 'offered',
            type: type,
            createdAt: serverTimestamp(),
        };
        const docRef = await addDocumentNonBlocking(callsCollection, newCall);
        if (docRef) {
            router.push(`/call/${docRef.id}`);
        }
    };

    if (isLoading) {
        return (
            <div className="space-y-2 p-4">
                {[...Array(3)].map((_, i) => (
                     <div key={i} className="flex items-center gap-4">
                        <Skeleton className="h-12 w-12 rounded-full" />
                        <div className="flex-1 space-y-2">
                            <Skeleton className="h-4 w-1/2" />
                            <Skeleton className="h-4 w-1/4" />
                        </div>
                        <Skeleton className="h-8 w-8 rounded-full" />
                     </div>
                ))}
            </div>
        )
    }

    if (!allCalls || allCalls.length === 0) {
        return (
            <div className="text-center py-20 text-muted-foreground">
                <PhoneMissed className="mx-auto h-12 w-12" />
                <h3 className="mt-4 text-lg font-semibold">No Call History</h3>
                <p className="mt-2 text-sm">
                    Your voice and video call history will appear here.
                </p>
            </div>
        )
    }

    return (
        <div className="divide-y">
            {allCalls.map((call) => {
                const isOutgoing = call.callerId === user?.uid;
                const otherUser = {
                    id: isOutgoing ? call.receiverId : call.callerId,
                    name: isOutgoing ? call.receiverName : call.callerName,
                    avatar: isOutgoing ? call.receiverAvatar : call.callerAvatar
                };
                return (
                    <div key={call.id} className="flex items-center gap-4 p-4">
                        <Avatar className="h-12 w-12">
                            <AvatarImage src={otherUser.avatar} />
                            <AvatarFallback>{otherUser.name?.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                            <h3 className="font-semibold">{otherUser.name}</h3>
                            <div className="flex items-center text-sm text-muted-foreground gap-2">
                                {getCallIcon(call)}
                                <span>{call.createdAt?.toDate ? <RelativeTime date={call.createdAt.toDate()} /> : '...'}</span>
                            </div>
                        </div>
                        <Button variant="ghost" size="icon" onClick={() => startCall(otherUser.id, otherUser.name, otherUser.avatar, 'video')}>
                            <Phone className="h-5 w-5 text-primary" />
                        </Button>
                    </div>
                )
            })}
        </div>
    )
}
