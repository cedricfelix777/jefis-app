
'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Video, PlusCircle, Users, MessagesSquare, Gamepad2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useFirebase, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';

/**
 * @fileOverview High-Fidelity Bottom Navigation Controller.
 * Manages visibility and unread badges based on ecosystem coordinates.
 * Optimized to include the Gaming Zone as a primary destination.
 */

const navItems = [
  { href: '/', icon: Home, label: 'Market' },
  { href: '/reels', icon: Video, label: 'Reels' },
  { href: '/publish', icon: PlusCircle, label: 'Publish', isCenter: true },
  { href: '/gaming', icon: Gamepad2, label: 'Games' },
  { href: '/socialize', icon: Users, label: 'Socialize' },
  { href: '/messages', icon: MessagesSquare, label: 'Messages', badge: true },
];

export function BottomNav() {
  const pathname = usePathname();
  const { user, firestore } = useFirebase();

  // Aggregate unread counts across all active conversation nodes
  const unreadQuery = useMemoFirebase(() => {
      if (!user || !firestore) return null;
      return query(
          collection(firestore, 'chats'),
          where('participants', 'array-contains', user.uid),
          where('unreadCount', '>', 0)
      );
  }, [user, firestore]);

  const { data: unreadChats } = useCollection(unreadQuery);
  const totalUnread = useMemo(() => {
      if (!unreadChats) return 0;
      return unreadChats.length; 
  }, [unreadChats]);

  // Hide on deep routes (e.g. chat threads, specific listings)
  const isDeepRoute = pathname.split('/').length > 2;
  const hidePaths = ['/onboarding', '/login', '/signup', '/messages/'];
  const shouldHide = (isDeepRoute && !pathname.includes('/gaming/')) || hidePaths.some(p => pathname.startsWith(p));

  if (shouldHide) return null;

  return (
    <footer 
      id="bottom-nav-bar" 
      className="fixed bottom-0 z-[100] w-full border-t bg-background/95 backdrop-blur-md shadow-[0_-5px_15px_rgba(0,0,0,0.05)] border-border pb-safe"
    >
      <div className="container flex h-16 items-center justify-around px-1">
        {navItems.map((item) => {
          const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
          
          if (item.isCenter) {
            return (
              <Link id="publish-button" href={item.href} key={item.href} className="-mt-10 relative z-[110]">
                <div className={cn(
                  'flex h-16 w-16 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-2xl transition-transform hover:scale-110 active:scale-95 border-4 border-background',
                  isActive && 'ring-4 ring-primary/20 scale-105'
                )}>
                  <item.icon className="h-8 w-8" />
                  <span className="sr-only">{item.label}</span>
                </div>
              </Link>
            );
          }

          return (
            <Link href={item.href} key={item.href} className="relative flex-1 flex flex-col items-center justify-center min-h-[44px]">
              <div className={cn(
                'flex flex-col items-center justify-center gap-0.5 transition-all duration-300',
                isActive ? 'text-primary' : 'text-muted-foreground hover:text-primary/70'
              )}>
                <item.icon className={cn("transition-transform", isActive ? "h-6 w-6 scale-110" : "h-5 w-5")} />
                <span className={cn("text-[8px] font-black uppercase tracking-tighter whitespace-nowrap", isActive ? "opacity-100" : "opacity-60")}>
                  {item.label}
                </span>
              </div>
              {item.badge && totalUnread > 0 && (
                  <div className="absolute top-1 right-1/4 h-3.5 w-3.5 rounded-full bg-primary flex items-center justify-center border-2 border-background animate-in zoom-in">
                      <span className="text-[7px] font-black text-white">{totalUnread}</span>
                  </div>
              )}
            </Link>
          );
        })}
      </div>
    </footer>
  );
}
