'use client';

import React, { useMemo } from 'react';
import { Link } from '@/navigation';
import { usePathname } from 'next/navigation';
import { Home, Video, Users, MessagesSquare } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useFirebase, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import { m } from 'framer-motion';

/**
 * @fileOverview High-Fidelity Bottom Navigation.
 * Optimized with Atomic Selectors and prefetch deferral.
 * Implements the Immersive Shield Protocol for room-based features.
 */

const navItems = [
  { href: '/', icon: Home, label: 'Market' },
  { href: '/reels', icon: Video, label: 'Reels' },
  { href: '/socialize', icon: Users, label: 'Socialize' },
  { href: '/messages', icon: MessagesSquare, label: 'Messages', badge: true },
];

export function BottomNav() {
  const pathname = usePathname();
  const firebase = useFirebase();
  const user = firebase?.user;
  const firestore = firebase?.firestore;

  // Atomic Query Selector: Maintains a stable reference to unread state
  const unreadQuery = useMemoFirebase(() => {
      if (!user || !firestore) return null;
      return query(
          collection(firestore, 'chats'),
          where('participants', 'array-contains', user.uid),
          where('unreadCount', '>', 0)
      );
  }, [user?.uid, firestore]);

  const { data: unreadChats } = useCollection(unreadQuery);

  /**
   * Immersive Shield Protocol: 
   * Hides the navigation node on coordinates that require maximum visual immersion.
   */
  const hidePaths = [
    '/onboarding', 
    '/login', 
    '/signup', 
    '/messages/', 
    '/talkrooms/', 
    '/reels', 
    '/gaming/'
  ];
  const shouldHide = hidePaths.some(p => pathname.startsWith(p));

  if (shouldHide) return null;

  return (
    <footer className="fixed bottom-0 z-[100] w-full border-t bg-background/95 backdrop-blur-md pb-safe">
      <div className="container flex h-16 items-center justify-around px-1">
        {navItems.map((item) => {
          const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
          
          return (
            <Link 
              href={item.href} 
              key={item.href} 
              prefetch={false} // Defer background prefetching to prioritize UI interaction
              className="relative flex-1 flex flex-col items-center justify-center group"
            >
              {isActive && (
                <m.div 
                  layoutId="active-nav-node" 
                  initial={false}
                  className="absolute inset-0 bg-primary/5 rounded-2xl" 
                  transition={{ type: "spring", stiffness: 400, damping: 35 }} 
                />
              )}
              <div className={cn('flex flex-col items-center gap-0.5 relative z-10 transition-colors', isActive ? 'text-primary' : 'text-muted-foreground')}>
                <item.icon className={cn("transition-transform duration-300", isActive ? "h-6 w-6 scale-110" : "h-5 w-5")} />
                <span className="text-[8px] font-black uppercase tracking-tighter whitespace-nowrap">{item.label}</span>
              </div>
              {item.badge && unreadChats && unreadChats.length > 0 && (
                  <div className="absolute top-2 right-1/4 h-2.5 w-2.5 rounded-full bg-primary border-2 border-background animate-pulse" />
              )}
            </Link>
          );
        })}
      </div>
    </footer>
  );
}
