'use client';

import React, { useMemo } from 'react';
import { useFirebase, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, limit, updateDoc, doc, writeBatch, getDocs } from 'firebase/firestore';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
    Bell, 
    Heart, 
    MessageSquare, 
    UserPlus, 
    ShoppingBag, 
    Video, 
    Sparkles,
    Trash2,
    CheckCircle2,
    Loader2,
    ArrowRight,
    ShieldCheck
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { RelativeTime } from '@/components/relative-time';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';

/**
 * @fileOverview Jefis Activity Center.
 * Chronological feed of ecosystem interactions and notifications.
 */
export default function NotificationsPage() {
    const { user, firestore } = useFirebase();
    const { toast } = useToast();

    const notifRef = useMemoFirebase(() => {
        if (!user || !firestore) return null;
        return collection(firestore, 'users', user.uid, 'notifications');
    }, [firestore, user]);

    const notifQuery = useMemoFirebase(() => {
        if (!notifRef) return null;
        return query(notifRef, orderBy('timestamp', 'desc'), limit(50));
    }, [notifRef]);

    const { data: notifications, isLoading } = useCollection<any>(notifQuery);

    const markAllRead = async () => {
        if (!firestore || !notifications || !user) return;
        const batch = writeBatch(firestore);
        notifications.forEach(n => {
            if (!n.read) {
                batch.update(doc(firestore, 'users', user.uid, 'notifications', n.id), { read: true });
            }
        });
        await batch.commit();
        toast({ title: "Inbox Cleared ✨" });
    };

    const getIcon = (type: string) => {
        switch (type) {
            case 'like': return <Heart className="h-5 w-5 text-red-500 fill-red-500" />;
            case 'comment': return <MessageSquare className="h-5 w-5 text-blue-500" />;
            case 'follow': return <UserPlus className="h-5 w-5 text-green-600" />;
            case 'listing': return <ShoppingBag className="h-5 w-5 text-primary" />;
            case 'reel': return <Video className="h-5 w-5 text-purple-600" />;
            default: return <Sparkles className="h-5 w-5 text-amber-500" />;
        }
    };

    if (isLoading) return <div className="h-screen flex items-center justify-center bg-background"><Loader2 className="animate-spin text-primary h-10 w-10" /></div>;

    return (
        <div className="container max-w-2xl mx-auto py-12 px-4 pb-32 space-y-10 animate-in fade-in duration-500">
            <header className="flex justify-between items-center">
                <div className="space-y-1">
                    <h1 className="text-4xl font-black italic uppercase tracking-tighter text-primary">Activity Center</h1>
                    <p className="text-sm text-muted-foreground font-medium">Your live ecosystem updates.</p>
                </div>
                <Button variant="ghost" size="sm" className="rounded-full gap-2 text-[10px] font-black uppercase tracking-widest opacity-60 hover:opacity-100" onClick={markAllRead}>
                    <CheckCircle2 className="h-4 w-4" /> Mark All Read
                </Button>
            </header>

            <div className="space-y-3">
                {notifications && notifications.length > 0 ? (
                    notifications.map((n) => (
                        <Card key={n.id} className={cn(
                            "rounded-[2rem] border-none shadow-lg transition-all hover:translate-x-1",
                            !n.read ? "bg-primary/5 ring-2 ring-primary/10" : "bg-card opacity-80"
                        )}>
                            <CardContent className="p-6 flex items-center gap-4">
                                <div className="relative">
                                    <Avatar className="h-12 w-12 border-2 border-background shadow-md">
                                        <AvatarImage src={n.senderAvatar} />
                                        <AvatarFallback className="bg-muted text-[10px] font-black">{n.senderName?.[0]}</AvatarFallback>
                                    </Avatar>
                                    <div className="absolute -bottom-1 -right-1 bg-white rounded-full p-1 shadow-md">
                                        {getIcon(n.type)}
                                    </div>
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-medium leading-relaxed">
                                        <span className="font-black italic uppercase tracking-tighter mr-1.5">{n.senderName}</span>
                                        {n.content}
                                    </p>
                                    <p className="text-[10px] font-black uppercase opacity-30 tracking-widest mt-1">
                                        <RelativeTime date={n.timestamp?.toDate ? n.timestamp.toDate() : new Date()} />
                                    </p>
                                </div>
                                {!n.read && (
                                    <div className="h-2 w-2 rounded-full bg-primary animate-pulse shrink-0" />
                                )}
                            </CardContent>
                        </Card>
                    ))
                ) : (
                    <div className="py-32 text-center bg-muted/20 rounded-[3rem] border-2 border-dashed">
                        <Bell className="h-12 w-12 mx-auto opacity-10 mb-4" />
                        <h3 className="text-xl font-black italic uppercase tracking-tighter opacity-30">Frequency Silent</h3>
                        <p className="text-sm text-muted-foreground font-medium max-w-xs mx-auto mt-2">Check back later for new interactions in your circle.</p>
                    </div>
                )}
            </div>
            
            <Card className="bg-slate-950 text-white rounded-[2.5rem] p-8 border-none overflow-hidden relative shadow-2xl">
                <div className="absolute top-0 right-0 p-10 opacity-10 rotate-12"><ShieldCheck className="h-32 w-32" /></div>
                <div className="relative z-10 space-y-4">
                    <h3 className="text-2xl font-black italic uppercase tracking-tighter">Security Protocol</h3>
                    <p className="text-xs text-white/60 font-medium leading-relaxed">Notifications are encrypted end-to-end. Only you can access your activity logs.</p>
                    <Button variant="outline" className="rounded-full border-white/20 text-white hover:bg-white/5 h-10 px-6 font-black uppercase tracking-tighter text-[10px]" asChild>
                        <Link href="/security">Learn More <ArrowRight className="ml-2 h-3 w-3" /></Link>
                    </Button>
                </div>
            </Card>
        </div>
    );
}
