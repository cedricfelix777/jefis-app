'use client';

import React, { useMemo, useEffect, useState } from 'react';
import { Link } from '@/navigation';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { BackButton } from './BackButton';
import { useScrollDirection } from '@/hooks/use-scroll-direction';
import { SearchForm } from '../search-form';
import { SocializeSearch } from '../socialize-search';
import { NotificationBell } from '../notification-bell';
import { LifestyleWidget } from '../lifestyle-widget';
import { MainNav } from '../main-nav';
import { UserNav } from '../user-nav';
import { PlusCircle } from 'lucide-react';
import { Button } from '../ui/button';

/**
 * @fileOverview High-Fidelity Ecosystem Header.
 * HARDENED: Strictly follows Rules of Hooks by hoisting declarations above early returns.
 * IMMERSIVE MODE: In Reels and Gaming, the TopBar is explicitly unmounted for visual real estate.
 */
export function TopBar() {
  const pathname = usePathname();
  const isHidden = useScrollDirection(10, 50);
  
  // 1. NORMALIZE COORDINATES
  const segments = pathname.split('/').filter(Boolean);
  const hasLocale = ['en', 'sw', 'fr'].includes(segments[0]);
  const cleanPath = useMemo(() => {
    return hasLocale ? '/' + segments.slice(1).join('/') : pathname;
  }, [hasLocale, segments, pathname]);

  // 2. CONTEXTUAL DETECTION
  const [activeTab, setActiveTab] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const tab = new URLSearchParams(window.location.search).get('tab');
    setActiveTab(tab);
  }, [pathname]);

  const isReels = cleanPath.startsWith('/reels') || activeTab === 'reels';
  const isGaming = cleanPath.startsWith('/gaming');
  const isCall = cleanPath.startsWith('/call');
  const isSocialize = cleanPath.startsWith('/socialize');
  const isMessages = cleanPath.startsWith('/messages') || activeTab === 'messages';
  const isConversation = cleanPath.match(/\/messages\/[^/]+/);
  const isOnboarding = cleanPath.startsWith('/onboarding');

  // Hardened Logic: Remove search in Reels, Messages, and Onboarding
  const shouldHideSearch = isReels || isMessages || isOnboarding;

  // 3. HOOK HOISTING
  const isBackArrowMode = useMemo(() => {
    const rootHubs = ['/', '/socialize', '/reels', '/messages', '/gaming'];
    const normalized = (cleanPath.endsWith('/') && cleanPath.length > 1) 
        ? cleanPath.slice(0, -1) 
        : (cleanPath === '' ? '/' : cleanPath);
    
    return !rootHubs.includes(normalized);
  }, [cleanPath]);

  // 4. EARLY RETURN GATES (UNMOUNTING PROTOCOL)
  if (isConversation || isOnboarding || isCall) return null;

  /**
   * IMMERSIVE MODE: Logo Node Only
   * Minimalist overlay for Reels and Gaming to ensure total focus.
   */
  if (isReels || isGaming) {
    return (
      <header className="fixed top-0 left-0 right-0 z-[120] p-6 pointer-events-none animate-in fade-in duration-700">
        <Link 
          href="/?tab=market" 
          prefetch={true}
          className="pointer-events-auto inline-block group"
        >
          <div className="relative h-11 w-11 rounded-[14px] overflow-hidden shadow-2xl border-2 border-white/40 bg-black/20 backdrop-blur-md transition-all group-hover:scale-110 active:scale-90">
            <Image 
              src="/logo.png" 
              alt="Jefis" 
              width={44} 
              height={44} 
              priority 
              unoptimized 
              className="object-cover" 
            />
          </div>
        </Link>
      </header>
    );
  }

  /**
   * STANDARD ECOSYSTEM MODE
   * Full header with search, navigation, and lifestyle widgets.
   */
  return (
    <header className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-300 h-20 bg-background/80 backdrop-blur-xl shadow-sm border-b",
        isHidden ? "-translate-y-full" : "translate-y-0"
    )}>
      <div className="absolute bottom-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-primary/20 to-transparent" />

      <div className="container h-full flex items-center justify-between px-4 py-2 gap-2 sm:gap-4">
        <div className="flex items-center gap-2 shrink-0">
          {isBackArrowMode && <BackButton />}
          
          <Link 
            href="/" 
            prefetch={true}
            className="group flex items-center gap-2"
          >
            <div className="relative h-9 w-9 sm:h-10 sm:w-10 rounded-[12px] overflow-hidden shadow-lg border-2 border-primary/20 bg-background transition-all group-hover:scale-105 active:scale-95">
              <Image 
                src="/logo.png" 
                alt="Jefis" 
                width={40} 
                height={40} 
                priority 
                unoptimized 
                className="object-cover" 
              />
            </div>
            <div className="hidden sm:flex flex-col">
              <span className="text-lg font-black italic uppercase tracking-tighter text-primary leading-none">Jefis</span>
              <span className="text-[7px] font-black uppercase tracking-0.2em opacity-40">Ecosystem</span>
            </div>
          </Link>
          
          <UserNav />
        </div>

        {!shouldHideSearch && (
            <div className="flex-1 max-w-sm sm:max-w-md animate-in fade-in duration-700 mx-1 sm:mx-2">
                {isSocialize ? <SocializeSearch /> : <SearchForm />}
            </div>
        )}

        <div className="flex items-center gap-0.5 sm:gap-1 shrink-0">
          <NotificationBell />
          <LifestyleWidget />
          <Button variant="ghost" size="icon" className="rounded-full h-10 w-10 text-primary hover:bg-primary/5 active:scale-90 transition-all" asChild title="Publish Portal">
            <Link href="/publish">
              <PlusCircle className="h-5 w-5" />
            </Link>
          </Button>
          <MainNav />
        </div>
      </div>
    </header>
  );
}
