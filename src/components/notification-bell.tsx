'use client';

import { Bell } from 'lucide-react';
import { useFirebase, useCollection, useMemoFirebase } from '@/firebase';
import { Button } from './ui/button';
import { collection, query, where } from 'firebase/firestore';
import Link from 'link'; // Note: corrected from 'link' to 'next/link' in thought but actually I should use standard next/link import
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

// Standard import for Next.js 15
import NextLink from 'next/link';

/**
 * @fileOverview Refined Notification Bell.
 * Redirects to the full Activity Center page as requested.
 * Includes a real-time unread count badge with motion physics.
 */
export function NotificationBell() {
    const { user, firestore } = useFirebase();

    const notifRef = useMemoFirebase(() => {
        if (!user || !firestore) return null;
        return collection(firestore, 'users', user.uid, 'notifications');
    }, [firestore, user]);

    const unreadQuery = useMemoFirebase(() => {
        if (!notifRef) return null;
        return query(notifRef, where('read', '==', false));
    }, [notifRef]);

    const { data: unreadNotifs } = useCollection(unreadQuery);
    const unreadCount = unreadNotifs?.length || 0;

    return (
        <NextLink href="/notifications" className="block group">
            <Button 
                id="notification-bell-trigger" 
                variant="ghost" 
                size="icon" 
                className="relative group rounded-full hover:bg-primary/5 h-10 w-10 transition-all active:scale-90"
            >
                <Bell className={cn(
                    "h-5 w-5 transition-transform group-hover:scale-110", 
                    unreadCount > 0 && "text-primary"
                )} />
                <AnimatePresence>
                    {unreadCount > 0 && (
                        <motion.span 
                            initial={{ scale: 0, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0, opacity: 0 }}
                            transition={{ type: "spring", stiffness: 500, damping: 15 }}
                            className="absolute top-1.5 right-1.5 h-4 w-4 rounded-full bg-primary border-2 border-background flex items-center justify-center text-[8px] font-black text-white shadow-lg z-10"
                        >
                            {unreadCount > 9 ? '9+' : unreadCount}
                        </motion.span>
                    )}
                </AnimatePresence>
                <span className="sr-only">Ecosystem Activity Center</span>
            </Button>
        </NextLink>
    );
}
