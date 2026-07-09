'use client';

import React, { useMemo } from 'react';
import { Link } from '@/navigation';
import { usePathname, useRouter } from 'next/navigation';
import { Home, Video, Users, MessagesSquare } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useFirebase, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import { m } from 'framer-motion';
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip";

/**
 * @fileOverview High-Fidelity Bottom Navigation.
 * Optimized with Intent-Based Prefetching: prepares the next node on hover/touch.
 * Working Mechanism: Decoupled UI thread for 60 FPS transitions using static shell primitives.
 */

const navItems = [
  { 
    href: '/', 
    icon: Home, 
    label: 'Market',
    description: 'Virtualized High-Speed Trading Hub & Real-time Spatial Pulse. Primary: MarketplaceFeed (react-window). Subnodes: ProductCard (Isolation). Layout: 3-Column Responsive Grid. Logic: Geohash Bounding (50km). Navigation: Intent Prefetch. Keys: H. Icons: Home, MapPin, Zap.'
  },
  { 
    href: '/reels', 
    icon: Video, 
    label: 'Reels',
    description: 'Adaptive HLS Vertical Streaming Node. Primary: ReelCard (Gate control), CommentsPanel (Inquiry). Subnodes: LazyVideo (GPU recovery), RTDBCounters (Live sync). Layout: 9:16 Snap-Mandatory Grid. Supporting: Cloud Transcoding (MP4->HLS), Predictive Observer. Navigation: Vertical Swipe. Keys: R. Icons: Video, Heart, Message, Share.'
  },
  { 
    href: '/socialize', 
    icon: Users, 
    label: 'Socialize',
    description: 'Community Hub & Identity Discovery Node. FEATURES: 24h Moments (Ephemeral TTL), Global/Circle Feeds (Hybrid Sync), Live Talk Rooms (SFU Audio), Topic Chatrooms (72h Pulse). COMPONENTS: StoriesBar (Staggered), SocialPostCard (AI Moderated), UserCard (Atomic Follow). LAYOUT: Tabbed Feed with Horizontal Discovery. MECHANISMS: Gemini Safety Engine, useSWRInfinite Pagination, Intent Prefetch. KEYS: S. ICONS: Users, Sparkles, Radio, MessageSquare.'
  },
  { 
    href: '/messages', 
    icon: MessagesSquare, 
    label: 'Messages', 
    badge: true,
    description: 'Encrypted P2P Communication & Professional Toolbox. Direct/Group Nodes, WebRTC Calling, Strategic Ledger bridge. Keys: M. Icons: MessagesSquare, Shield, Briefcase.'
  },
];

export function BottomNav() {
  const pathname = usePathname();
  const router = useRouter();
  const firebase = useFirebase();
  const user = firebase?.user;
  const firestore = firebase?.firestore;

  const unreadQuery = useMemoFirebase(() => {
      if (!user || !firestore) return null;
      return query(
          collection(firestore, 'chats'),
          where('participants', 'array-contains', user.uid),
          where('unreadCount', '>', 0)
      );
  }, [user?.uid, firestore]);

  const { data: unreadChats } = useCollection(unreadQuery);

  const hidePaths = ['/onboarding', '/login', '/signup', '/talkrooms/'];
  const shouldHide = hidePaths.some(p => pathname.includes(p));

  if (shouldHide) return null;

  return (
    <footer id="bottom-nav-bar" className="fixed bottom-0 z-[100] w-full border-t bg-background/95 backdrop-blur-md pb-safe">
      <div className="container flex h-16 items-center justify-around px-1">
        <TooltipProvider>
            {navItems.map((item) => {
            const isActive = item.href === '/' 
                ? (pathname === '/' || pathname === '/en' || pathname === '/sw')
                : pathname.includes(item.href);
            
            return (
                <Tooltip key={item.href} delayDuration={300}>
                    <TooltipTrigger asChild>
                        <Link 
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
                    </TooltipTrigger>
                    <TooltipContent side="top" sideOffset={10} className="rounded-xl font-bold text-[9px] uppercase bg-indigo-950 text-white border-none shadow-2xl px-4 py-2 italic max-w-[240px] text-center">
                        {item.description}
                    </TooltipContent>
                </Tooltip>
            );
            })}
        </TooltipProvider>
      </div>
    </footer>
  );
}
