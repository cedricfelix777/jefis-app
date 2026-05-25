'use client';

import { Bell, ShieldCheck, Sparkles, Loader2, Info } from 'lucide-react';
import { useFirebase, useUser, useMemoFirebase, useCollection } from '@/firebase';
import { Button } from './ui/button';
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
  } from '@/components/ui/sheet';
import { collection, orderBy, query, where, limit } from 'firebase/firestore';
import { RelativeTime } from './relative-time';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';

/**
 * @fileOverview High-Fidelity Notification Hub.
 * Hardened to provide feedback on the push protocol and recent transmissions.
 */
export function NotificationBell() {
    const { user, firestore } = useFirebase();
    const router = useRouter();

    const notifRef = useMemoFirebase(() => {
        if (!user || !firestore) return null;
        return collection(firestore, 'users', user.uid, 'notifications');
    }, [firestore, user]);

    const unreadQuery = useMemoFirebase(() => {
        if (!notifRef) return null;
        return query(notifRef, where('read', '==', false));
    }, [notifRef]);

    const recentQuery = useMemoFirebase(() => {
        if (!notifRef) return null;
        return query(notifRef, orderBy('timestamp', 'desc'), limit(5));
    }, [notifRef]);

    const { data: unreadNotifs } = useCollection(unreadQuery);
    const { data: recentNotifs, isLoading } = useCollection(recentQuery);

    const unreadCount = unreadNotifs?.length || 0;

    return (
        <Sheet>
            <SheetTrigger asChild>
                <Button id="notification-bell-trigger" variant="ghost" size="icon" className="relative group rounded-full hover:bg-primary/5 h-10 w-10">
                    <Bell className={cn("h-5 w-5 transition-transform group-hover:scale-110", unreadCount > 0 && "text-primary")} />
                    {unreadCount > 0 && (
                        <span className="absolute top-1.5 right-1.5 h-4 w-4 rounded-full bg-primary border-2 border-background flex items-center justify-center text-[8px] font-black text-white shadow-lg animate-in zoom-in">
                            {unreadCount > 9 ? '9+' : unreadCount}
                        </span>
                    )}
                    <span className="sr-only">Ecosystem Alerts</span>
                </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-full sm:max-w-md p-0 flex flex-col bg-background border-l shadow-2xl">
                <SheetHeader className="p-8 border-b bg-primary text-white space-y-1">
                    <div className="flex items-center gap-3">
                        <div className="h-10 w-10 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-md">
                            <Sparkles className="h-6 w-6" />
                        </div>
                        <div className="text-left">
                            <SheetTitle className="text-2xl font-black italic uppercase tracking-tighter text-white leading-none">Activity Stream</SheetTitle>
                            <p className="text-[10px] font-bold uppercase tracking-widest opacity-80">Jefis Push Protocol V1.0</p>
                        </div>
                    </div>
                </SheetHeader>

                <div className="flex-1 flex flex-col overflow-hidden">
                    <div className="p-6 bg-muted/30 border-b">
                        <div className="bg-background/80 backdrop-blur-md p-4 rounded-2xl border border-dashed flex items-start gap-3">
                            <Info className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                            <p className="text-[11px] font-medium leading-relaxed italic text-muted-foreground">
                                "Real-time alerts for private messages, marketplace offers, and community mentions are synced to your node."
                            </p>
                        </div>
                    </div>

                    {isLoading ? (
                        <div className="flex-1 flex items-center justify-center">
                            <Loader2 className="h-8 w-8 animate-spin text-primary opacity-20" />
                        </div>
                    ) : recentNotifs && recentNotifs.length > 0 ? (
                        <div className="flex-1 overflow-y-auto p-6 space-y-4">
                            {recentNotifs.map(n => (
                                <div key={n.id} className={cn(
                                    "p-4 rounded-2xl border-2 transition-all flex items-start gap-4",
                                    !n.read ? "bg-primary/5 border-primary/10 shadow-sm" : "bg-muted/30 border-transparent opacity-60"
                                )}>
                                    <div className="h-10 w-10 rounded-full bg-background border flex items-center justify-center font-black italic text-xs uppercase shadow-inner text-primary">
                                        {n.senderName?.[0] || 'J'}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-medium leading-relaxed">
                                            <span className="font-bold italic uppercase mr-1">{n.senderName}</span>
                                            {n.content}
                                        </p>
                                        <p className="text-[9px] font-black uppercase opacity-40 mt-1 tracking-widest">
                                            <RelativeTime date={n.timestamp} />
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="flex-1 flex flex-col items-center justify-center p-12 text-center space-y-4">
                            <div className="h-20 w-20 bg-muted/40 rounded-full flex items-center justify-center">
                                <Bell className="h-10 w-10 text-muted-foreground opacity-20" />
                            </div>
                            <div className="space-y-1">
                                <h4 className="font-black italic uppercase tracking-tighter text-lg opacity-40">Frequency Silent</h4>
                                <p className="text-sm text-muted-foreground font-medium">No recent ecosystem activity archived.</p>
                            </div>
                        </div>
                    )}
                </div>

                <div className="p-8 border-t bg-muted/10 space-y-4 pb-12">
                    <Button className="w-full h-14 rounded-xl font-black uppercase tracking-widest shadow-xl transition-all active:scale-95" onClick={() => router.push('/notifications')}>
                        Enter Activity Center
                    </Button>
                    <div className="flex items-center justify-center gap-2 text-[9px] font-black uppercase tracking-widest opacity-40">
                        <ShieldCheck className="h-3 w-3 text-green-600" />
                        <span>Encrypted Distribution Hub</span>
                    </div>
                </div>
            </SheetContent>
        </Sheet>
    );
}
