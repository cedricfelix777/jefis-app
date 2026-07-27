'use client';

import React from 'react';
import { Link } from '@/navigation';
import { usePathname } from 'next/navigation';
import { Home, Video, Users, MessagesSquare } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useFirebase, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import { m, AnimatePresence } from 'framer-motion';
import { useInteractionStore } from '@/lib/store';
import { audioManager } from '@/lib/audio-manager';

const navItems = [
  { href: '/', icon: Home, label: 'Market' },
  { href: '/reels', icon: Video, label: 'Reels' },
  { href: '/socialize', icon: Users, label: 'Socialize' },
  { href: '/messages', icon: MessagesSquare, label: 'Messages', badge: true },
];

/**
 * @fileOverview High-Fidelity Hybrid Navigation Shell.
 * Optimized with Tap-Only triggers, Haptic Pulses, and Spring Physics.
 * Uses pb-safe to respect mobile hardware boundaries.
 */
export function BottomNav() {
  const pathname = usePathname();
  const { user, firestore } = useFirebase() || {};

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

  const isReels = pathname.includes('/reels');
  const isGaming = pathname.includes('/gaming');
  const isTalkRooms = pathname.includes('/talkrooms');
  const isChatrooms = pathname.includes('/chatrooms');
  const isConversationRoute = pathname.match(/\/messages\/[^/]+/);
  
  const hidePaths = ['/onboarding', '/login', '/signup', '/profile/edit'];
  const isHidePath = hidePaths.some(p => pathname.includes(p)) || 
                     !!isConversationRoute || 
                     isReels || 
                     isGaming || 
                     isTalkRooms || 
                     isChatrooms;
  
  if (isHidePath || isMenuOpen || isLifestyleOpen) return null;

  const handleTabTap = () => {
    // Principal Directive: Trigger haptic node on tap
    audioManager.vibrate(10);
  };

  return (
    <footer 
      id="bottom-nav-bar" 
      className="fixed bottom-0 left-0 right-0 z-[100] w-full border-t bg-background/95 backdrop-blur-md pb-safe shadow-[0_-10px_40px_rgba(0,0,0,0.05)]"
    >
      <div className="container flex h-16 items-center justify-around px-1 relative">
        {navItems.map((item) => {
          const isActive = item.href === '/' 
              ? (pathname === '/' || /^\/(en|sw|fr)\/?$/.test(pathname))
              : pathname.includes(item.href);
          
          return (
            <Link 
                key={item.href}
                href={item.href} 
                prefetch={true}
                onClick={handleTabTap}
                className="relative flex-1 flex flex-col items-center justify-center group h-full transition-all active:scale-90"
            >
                <AnimatePresence>
                    {isActive && (
                        <m.div 
                            layoutId="active-nav-glow" 
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.8 }}
                            className="absolute inset-x-2 inset-y-1 bg-primary/10 rounded-2xl shadow-[0_0_20px_rgba(var(--primary),0.1)]" 
                            transition={{ type: "spring", stiffness: 400, damping: 30 }} 
                        />
                    )}
                </AnimatePresence>
                
                <div className={cn(
                    'flex flex-col items-center gap-0.5 relative z-10 transition-all duration-300',
                    isActive ? 'text-primary' : 'text-muted-foreground'
                )}>
                    <item.icon className={cn("transition-transform duration-300", isActive ? "h-6 w-6 scale-110" : "h-5 w-5")} />
                    <span className="text-[8px] font-black uppercase tracking-tighter whitespace-nowrap">{item.label}</span>
                </div>
                
                {item.badge && unreadChats && unreadChats.length > 0 && (
                    <m.div 
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="absolute top-2 right-1/4 h-2.5 w-2.5 rounded-full bg-primary border-2 border-background animate-pulse" 
                    />
                )}
            </Link>
          );
        })}
      </div>
    </footer>
  );
}
