'use client';

import React from 'react';
import { Link } from '@/navigation';
import { usePathname, useRouter } from 'next/navigation';
import { Home, Video, Users, MessagesSquare } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useFirebase, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import { m } from 'framer-motion';
import {
    TooltipProvider,
} from "@/components/ui/tooltip";
import { useInteractionStore } from '@/lib/store';

/**
 * @fileOverview High-Fidelity Bottom Navigation.
 * Stays locked at the bottom (fixed bottom-0) as per user requirement.
 * Hides only in specialized sub-sectors or when hub menus are active.
 * Hardened to completely hide on immersive conversation routes.
 */

const navItems = [
  { href: '/', icon: Home, label: 'Market' },
  { href: '/reels', icon: Video, label: 'Reels' },
  { href: '/socialize', icon: Users, label: 'Socialize' },
  { href: '/messages', icon: MessagesSquare, label: 'Messages', badge: true },
];

export function BottomNav() {
  const pathname = usePathname();
  const router = useRouter();
  const firebase = useFirebase();
  const user = firebase?.user;
  const firestore = firebase?.firestore;

  // Global Visibility States from Unified Store
  const isMenuOpen = useInteractionStore(state => state.isMenuOpen);
  const isLifestyleOpen = useInteractionStore(state => state.isLifestyleOpen);

  const unreadQuery = useMemoFirebase(() => {
      if (!user || !firestore) return null;
      return query(
          collection(firestore, 'chats'),
          where('participants', 'array-contains', user.uid),
          where('unreadCount', '>', 0)
      );
  }, [user?.uid, firestore]);

  const { data: unreadChats } = useCollection(unreadQuery);

  // Aggressive Hiding Protocol: Hide in specialized sub-sectors
  const isGamingRoute = pathname.includes('/gaming');
  const isConversationRoute = pathname.startsWith('/messages/') && pathname !== '/messages/';
  
  const hidePaths = [
    '/onboarding', 
    '/login', 
    '/signup', 
    '/talkrooms/', 
    '/lifestyle/',
    '/profile/edit'
  ];
  
  const isHidePath = hidePaths.some(p => pathname.includes(p)) || isGamingRoute || isConversationRoute;
  
  // CRITICAL: Hide bottom bar if any hub pop-up (Menu or Lifestyle) is active
  if (isHidePath || isMenuOpen || isLifestyleOpen) return null;

  return (
    <footer 
      id="bottom-nav-bar" 
      className="fixed bottom-0 left-0 right-0 z-[100] w-full border-t bg-background/95 backdrop-blur-md pb-safe"
    >
      <div className="container flex h-16 items-center justify-around px-1">
        <TooltipProvider>
            {navItems.map((item) => {
            const isActive = item.href === '/' 
                ? (pathname === '/' || pathname === '/en' || pathname === '/sw' || pathname === '/fr' || pathname === '/en/' || pathname === '/sw/' || pathname === '/fr/')
                : pathname.includes(item.href);
            
            return (
                <Link 
                    key={item.href}
                    href={item.href} 
                    prefetch={false}
                    onMouseEnter={() => router.prefetch(item.href)}
                    onTouchStart={() => router.prefetch(item.href)}
                    className="relative flex-1 flex flex-col items-center justify-center group h-full"
                >
                    {isActive && (
                        <m.div 
                        layoutId="active-nav-node" 
                        initial={false}
                        className="absolute inset-0 bg-primary/5 rounded-2xl" 
                        transition={{ type: "spring", stiffness: 400, damping: 35 }} 
                        />
                    )}
                    <div className={cn(
                        'flex flex-col items-center gap-0.5 relative z-10 transition-colors',
                        isActive ? 'text-primary' : 'text-muted-foreground'
                    )}>
                        <item.icon className={cn("transition-transform duration-300", isActive ? "h-6 w-6 scale-110" : "h-5 w-5")} />
                        <span className="text-[8px] font-black uppercase tracking-tighter whitespace-nowrap">{item.label}</span>
                    </div>
                    {item.badge && unreadChats && unreadChats.length > 0 && (
                        <div className="absolute top-2 right-1/4 h-2.5 w-2.5 rounded-full bg-primary border-2 border-background animate-pulse" />
                    )}
                </Link>
            );
            })}
        </TooltipProvider>
      </div>
    </footer>
  );
}
