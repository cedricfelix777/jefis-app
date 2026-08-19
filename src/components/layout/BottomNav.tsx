'use client';

import React from 'react';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { Home, Video, Users, MessagesSquare } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useFirebase, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import { m, AnimatePresence } from 'framer-motion';
import { useInteractionStore } from '@/lib/store';
import { audioManager } from '@/lib/audio-manager';

/**
 * @fileOverview High-Velocity Intent-Based Bottom Navigation.
 * HARDENED: All hooks are hoisted to top-level to satisfy Next.js 15 / React 19 standards.
 * UNMOUNTING PROTOCOL: Strictly unmounts during /reels, /gaming, and /call viewports.
 */

const navItems = [
  { id: 'market', icon: Home, label: 'Market', href: '/' },
  { id: 'reels', icon: Video, label: 'Reels', href: '/reels' },
  { id: 'socialize', icon: Users, label: 'Socialize', href: '/socialize' },
  { id: 'messages', icon: MessagesSquare, label: 'Messages', href: '/messages', badge: true },
];

export function BottomNav() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { user, firestore } = useFirebase() || {};

  // 1. HOOK HOISTING: Always execute hooks regardless of early returns
  const unreadQuery = useMemoFirebase(() => {
      if (!user || !firestore) return null;
      return query(
          collection(firestore, 'chats'),
          where('participants', 'array-contains', user.uid),
          where('unreadCount', '>', 0)
      );
  }, [user?.uid, firestore]);

  const { data: unreadChats } = useCollection(unreadQuery);

  const activeTab = searchParams.get('tab') || 'market';
  const isMenuOpen = useInteractionStore(state => state.isMenuOpen);
  const isLifestyleOpen = useInteractionStore(state => state.isLifestyleOpen);

  // Path Check for Unmounting Protocol
  const isImmersive = pathname.includes('/reels') || 
                      pathname.includes('/gaming') || 
                      pathname.includes('/call') || 
                      activeTab === 'reels';

  // 2. UNMOUNTING GATE: Early return for immersive states
  if (isImmersive || isMenuOpen || isLifestyleOpen) return null;

  const handleTabTap = (id: string) => {
    audioManager.vibrate(15);
    const params = new URLSearchParams(searchParams.toString());
    params.set('tab', id);
    router.replace(`?${params.toString()}`, { scroll: false });
  };

  return (
    <footer 
      id="bottom-nav-bar" 
      className="fixed bottom-0 left-0 right-0 z-[100] w-full border-t bg-background/95 backdrop-blur-md pb-safe shadow-[0_-10px_40px_rgba(0,0,0,0.05)]"
    >
      <div className="container flex h-16 items-center justify-around px-1 relative">
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          
          return (
            <button 
                key={item.id}
                onClick={() => handleTabTap(item.id)}
                className="relative flex-1 flex flex-col items-center justify-center group h-full transition-all active:scale-90"
            >
                <AnimatePresence>
                    {isActive && (
                        <m.div 
                            layoutId="active-nav-glow" 
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.8 }}
                            className="absolute inset-x-2 inset-y-1 bg-primary/10 rounded-2xl" 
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
            </button>
          );
        })}
      </div>
    </footer>
  );
}
