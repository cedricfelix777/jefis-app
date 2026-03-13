'use client';

import { Bell, PhoneMissed, MessageSquare, ThumbsUp } from 'lucide-react';
import { useFirebase, useUser, useMemoFirebase } from '@/firebase';
import { requestNotificationPermission } from '@/firebase/messaging';
import { Button } from './ui/button';
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
  } from '@/components/ui/sheet';
import { useCollection } from '@/firebase/firestore/use-collection';
import { collection, orderBy, query } from 'firebase/firestore';
import { formatDistanceToNow } from 'date-fns';
import { useState, useEffect } from 'react';

function RelativeTime({ date }: { date: string | Date }) {
    const [mounted, setMounted] = useState(false);
    useEffect(() => setMounted(true), []);
    if (!mounted) return null;
    return <>{formatDistanceToNow(new Date(date), { addSuffix: true })}</>;
}

type Notification = {
    id: string;
    type: 'like' | 'comment' | 'missed_call';
    content: string;
    timestamp: any;
    isRead: boolean;
}

export function NotificationBell() {
    const { user, firestore } = useFirebase();

    const notificationsCollectionRef = useMemoFirebase(() => {
        if (!user) return null;
        return collection(firestore, 'users', user.uid, 'notifications');
    }, [firestore, user]);

    const notificationsQuery = useMemoFirebase(() => {
        if (!notificationsCollectionRef) return null;
        return query(notificationsCollectionRef, orderBy('timestamp', 'desc'));
    }, [notificationsCollectionRef]);

    const { data: notifications, isLoading } = useCollection<Notification>(notificationsQuery);

    const handleEnableNotifications = () => {
        if (!user) return;
        requestNotificationPermission();
    };

    const getIcon = (type: Notification['type']) => {
        switch (type) {
            case 'like': return <ThumbsUp className="h-5 w-5 text-blue-500" />;
            case 'comment': return <MessageSquare className="h-5 w-5 text-green-500" />;
            case 'missed_call': return <PhoneMissed className="h-5 w-5 text-red-500" />;
            default: return <Bell className="h-5 w-5" />;
        }
    }

    return (
        <Sheet>
            <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="relative">
                    <Bell className="h-5 w-5" />
                    {notifications && notifications.filter(n => !n.isRead).length > 0 && (
                        <span className="absolute top-1 right-1 h-2.5 w-2.5 rounded-full bg-destructive flex items-center justify-center text-xs text-white">
                           
                        </span>
                    )}
                    <span className="sr-only">Toggle notifications</span>
                </Button>
            </SheetTrigger>
            <SheetContent>
                <SheetHeader>
                    <SheetTitle>Notifications</SheetTitle>
                    <SheetDescription>
                        Here are your recent updates.
                    </SheetDescription>
                </SheetHeader>
                <div className="mt-4">
                    {!user ? (
                        <div className="text-center text-sm text-muted-foreground py-8">
                            <p className="mb-4">Please log in to see your notifications.</p>
                            <Button asChild>
                                <a href="/login">Login</a>
                            </Button>
                        </div>
                    ) : isLoading ? (
                         <p>Loading notifications...</p>
                    ) : notifications && notifications.length > 0 ? (
                        <div className="space-y-4">
                            {notifications.map(notif => (
                                <div key={notif.id} className={`p-3 rounded-lg ${!notif.isRead ? 'bg-primary/10' : ''}`}>
                                    <div className="flex items-start gap-3">
                                        <div className="mt-1">{getIcon(notif.type)}</div>
                                        <div className="flex-1">
                                            <p className="text-sm">{notif.content}</p>
                                            <p className="text-xs text-muted-foreground mt-1">
                                                {notif.timestamp?.toDate ? <RelativeTime date={notif.timestamp.toDate()} /> : 'Just now'}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center text-sm text-muted-foreground py-8">
                            <p className="mb-4">You have no new notifications.</p>
                            {typeof window !== 'undefined' && 'Notification' in window && Notification.permission !== 'granted' && (
                               <Button onClick={handleEnableNotifications}>
                                    Enable Push Notifications
                               </Button>
                            )}
                        </div>
                    )}
                </div>
            </SheetContent>
        </Sheet>
    );
}
