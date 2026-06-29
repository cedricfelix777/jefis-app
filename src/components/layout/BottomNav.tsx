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
 * @fileOverview High-Fidelity Bottom Navigation Controller.
 * Optimized with LazyMotion m.div nodes and prefetch deferral.
 * Uses initial={false} to prevent layout-shift calculations during hydration.
 */

const navItems = [
  { href: '/', icon: Home, label: 'Market' },
  { href: '/reels', icon: Video, label: 'Reels' },
  { href: '/socialize', icon: Users, label: 'Socialize' },
  { href: '/messages', icon: MessagesSquare, label: 'Messages', badge: true },
];

export function BottomNav() {
  const pathname = usePathname();
  const { user, firestore } = useFirebase() || {};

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
          
          return (
            <Link 
              href={item.href} 
              key={item.href} 
              prefetch={false}
              className="relative flex-1 flex flex-col items-center justify-center min-h-[44px] group"
            >
              {/* Active Tab Indicator: Uses initial={false} to bypass Hydraulic Lock */}
              {isActive && (
                <m.div
                    layoutId="active-nav-indicator"
                    className="absolute inset-0 bg-primary/5 rounded-2xl"
                    initial={false}
                    transition={{ type: "spring", stiffness: 350, damping: 30 }}
                />
              )}

              <div className={cn(
                'flex flex-col items-center justify-center gap-0.5 transition-all duration-300 relative z-10',
                isActive ? 'text-primary' : 'text-muted-foreground group-hover:text-primary/70'
              )}>
                <item.icon className={cn("transition-transform", isActive ? "h-6 w-6 scale-110" : "h-5 w-5")} />
                <span className={cn("text-[8px] font-black uppercase tracking-tighter whitespace-nowrap", isActive ? "opacity-100" : "opacity-60")}>
                  {item.label}
                </span>
              </div>

              {item.badge && totalUnread > 0 && (
                  <div className="absolute top-1 right-1/4 h-3.5 w-3.5 rounded-full bg-primary flex items-center justify-center border-2 border-background animate-in zoom-in z-20">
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
