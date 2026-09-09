'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { Home, Video, Users, MessagesSquare } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useFirebase, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import { m, AnimatePresence } from 'framer-motion';
import { useInteractionStore } from '@/lib/store';
import { audioManager } from '@/lib/audio-manager';
import { useScrollDirection } from '@/hooks/use-scroll-direction';

/**
 * @fileOverview High-Velocity Path-Based Bottom Navigation.
 * Standardized with usePathname() for Next.js 15 route isolation.
 * Optimized with Scroll Transition Logic (Directive #2): Hides on scroll down.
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
  const { user, firestore } = useFirebase() || {};
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // ARCHITECTURAL DIRECTIVE #2: Hide on scroll down
  const isScrollingDown = useScrollDirection(20, 80);

  const unreadQuery = useMemoFirebase(() => {
      if (!user || !firestore) return null;
      return query(
          collection(firestore, 'chats'),
          where('participants', 'array-contains', user.uid),
          where('unreadCount', '>', 0)
      );
  }, [user?.uid, firestore]);

  const { data: unreadChats } = useCollection(unreadQuery);

  // Normalize pathname to determine active state
  const segments = pathname.split('/').filter(Boolean);
  const isLocalePrefixed = ['en', 'sw', 'fr'].includes(segments[0]);
  const activePath = isLocalePrefixed ? `/${segments.slice(1).join('/')}` : pathname;

  const isMenuOpen = useInteractionStore(state => state.isMenuOpen);
  const isLifestyleOpen = useInteractionStore(state => state.isLifestyleOpen);
  const isImmersive = activePath === '/reels' || activePath.startsWith('/gaming') || activePath.startsWith('/call');
  
  if (!mounted || isImmersive || isMenuOpen || isLifestyleOpen) return null;

  const handleNavTap = (href: string) => {
    audioManager.vibrate(15);
    router.push(href);
  };

  return (
    <footer 
      id="bottom-nav-bar" 
      className={cn(
        "fixed bottom-0 left-0 right-0 z-[100] w-full border-t bg-background/95 backdrop-blur-md pb-safe shadow-[0_-10px_40px_rgba(0,0,0,0.05)] transition-transform duration-500",
        isScrollingDown ? "translate-y-full" : "translate-y-0"
      )}
    >
      <div className="container flex h-16 items-center justify-around px-1 relative">
        {navItems.map((item) => {
          const isActive = (item.href === '/' && (activePath === '/' || activePath === '')) || 
                           (item.href !== '/' && activePath.startsWith(item.href));
          
          return (
            <button 
                key={item.id}
                onClick={() => handleNavTap(item.href)}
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
