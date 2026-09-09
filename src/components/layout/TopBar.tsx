'use client';

import React, { useMemo, useEffect, useState } from 'react';
import { Link } from '@/navigation';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useScrollDirection } from '@/hooks/use-scroll-direction';
import { NotificationBell } from '../notification-bell';
import { LifestyleWidget } from '../lifestyle-widget';
import { MainNav } from '../main-nav';
import { UserNav } from '../user-nav';
import { Search, PlusCircle } from 'lucide-react';
import { Button } from '../ui/button';

/**
 * @fileOverview High-Fidelity Contextual TopBar for Jefis Ecosystem.
 * Synchronized with path-based routing to ensure correct layout inheritance.
 * LOGO: Widened to 1.5x original size (Standard: 54px | Immersive: 66px).
 * HARDENED: Locked in safe-area top padding and path matching.
 */

export function TopBar() {
  const pathname = usePathname();
  const router = useRouter();
  const isHidden = useScrollDirection(20, 80);
  
  // Normalize pathname to strip locale (e.g. /en/socialize -> /socialize)
  const segments = pathname.split('/').filter(Boolean);
  const isLocalePrefixed = ['en', 'sw', 'fr'].includes(segments[0]);
  const activePath = isLocalePrefixed ? `/${segments.slice(1).join('/')}` : pathname;

  const isReels = activePath === '/reels' || activePath.startsWith('/reels/');
  const isMessages = activePath === '/messages' || activePath.startsWith('/messages/');
  const isGaming = activePath.startsWith('/gaming');
  const isCall = activePath.startsWith('/call');

  // 1. IMMERSIVE VIEWPORT OVERRIDE: Floating widened logo only for media/canvas hubs
  if (isReels || isGaming || isCall) {
    return (
      <header className="fixed top-0 left-0 right-0 z-[120] p-6 pointer-events-none animate-in fade-in duration-700" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
        <Link 
          href="/" 
          className="pointer-events-auto inline-block group"
        >
          <div className="relative h-[66px] w-[66px] rounded-[21px] overflow-hidden shadow-2xl border-2 border-white/20 bg-black/40 backdrop-blur-md transition-all group-hover:scale-110 active:scale-90 flex items-center justify-center">
            <Image 
              src="/logo.png" 
              alt="Jefis" 
              width={48} 
              height={48} 
              priority 
              unoptimized 
              className="object-cover" 
            />
          </div>
        </Link>
      </header>
    );
  }

  return (
    <header 
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-500 h-20 bg-background/80 backdrop-blur-xl shadow-sm border-b",
        isHidden ? "-translate-y-full opacity-0" : "translate-y-0 opacity-100"
      )} 
      style={{ paddingTop: 'env(safe-area-inset-top)' }}
    >
      <div className="container h-full flex items-center justify-between px-4">
        
        {/* LEFT SECTION: [Logo 1.5x] [User Identity Avatar] [Jefis Ecosystem Text] */}
        <div className="flex items-center gap-3 shrink-0">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="relative h-[54px] w-[54px] rounded-[18px] overflow-hidden border-2 border-primary/20 bg-background shadow-md">
              <Image src="/logo.png" alt="Jefis" width={54} height={54} priority unoptimized className="object-cover" />
            </div>
          </Link>
          
          <UserNav />
          
          <span className="font-black italic uppercase tracking-tighter text-primary leading-none text-base hidden sm:block">
            Jefis Ecosystem
          </span>
        </div>

        {/* CENTER SECTION: Contextual Heading */}
        <div className="flex-1 flex justify-center min-w-0">
            <AnimatePresence mode="wait">
                {isMessages && (
                    <m.h2 
                        key="msg-head"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="text-xl font-black italic uppercase tracking-tighter text-primary truncate px-4"
                    >
                        Signals
                    </m.h2>
                )}
            </AnimatePresence>
        </div>

        {/* RIGHT SECTION: Global Utilities */}
        <div className="flex items-center shrink-0 gap-1">
            {!isMessages && (
                <Button variant="ghost" size="icon" className="rounded-full h-10 w-10 text-primary" onClick={() => router.push('/search')}>
                    <Search className="h-5 w-5" />
                </Button>
            )}
            <Button variant="ghost" size="icon" className="rounded-full h-10 w-10 text-primary" onClick={() => router.push('/publish')}>
                <PlusCircle className="h-5 w-5" />
            </Button>
            <NotificationBell />
            <LifestyleWidget />
            <MainNav />
        </div>
      </div>
    </header>
  );
}

import { AnimatePresence, m } from 'framer-motion';
