'use client';

import React, { useMemo } from 'react';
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
import { ThemeToggle } from '../theme-toggle';

/**
 * @fileOverview High-Fidelity Ecosystem Header.
 * Optimized for immersive Reels playback and localized utility restoration.
 * Features: Contextual search, identity branding, and zero-latency transition nodes.
 */
export function TopBar() {
  const pathname = usePathname();
  const isHidden = useScrollDirection(10, 50);

  const isReels = pathname.includes('/reels');
  const isSocialize = pathname.includes('/socialize');
  const isMessages = pathname.includes('/messages');
  const isConversation = pathname.match(/\/messages\/[^/]+/);
  const isOnboarding = pathname.startsWith('/onboarding');
  
  // Entirely suppress top bar for individual conversations and onboarding flows
  if (isConversation || isOnboarding) return null;

  const isBackArrowMode = useMemo(() => {
    // 1. Standardize path by stripping locale prefixes (en, sw, fr)
    const segments = pathname.split('/').filter(Boolean);
    const hasLocale = ['en', 'sw', 'fr'].includes(segments[0]);
    const cleanPath = hasLocale ? '/' + segments.slice(1).join('/') : pathname;
    
    // 2. Define standard root hubs where back button is prohibited
    const rootHubs = ['/', '/socialize', '/reels', '/messages'];
    
    // 3. Normalize trailing slashes
    const normalized = (cleanPath.endsWith('/') && cleanPath.length > 1) 
        ? cleanPath.slice(0, -1) 
        : (cleanPath === '' ? '/' : cleanPath);
    
    return !rootHubs.includes(normalized);
  }, [pathname]);

  return (
    <header className={cn(
        "fixed top-0 left-0 right-0 z-50 h-16 transition-all duration-300",
        isReels ? "bg-transparent border-transparent" : "bg-background/80 backdrop-blur-xl shadow-sm border-b",
        isHidden ? "-translate-y-full" : "translate-y-0"
    )}>
      {/* Visual Bottom Glow Accent */}
      {!isReels && (
          <div className="absolute bottom-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-primary/20 to-transparent" />
      )}

      <div className="container flex h-16 items-center px-4 gap-2 sm:gap-4 justify-between">
        
        {/* Left Node: Back Button + Logo/Identity */}
        <div className="flex items-center gap-2 shrink-0">
          {isBackArrowMode && !isReels && <BackButton />}
          <Link href="/" prefetch={false} className="group flex items-center gap-2">
            <div className="relative h-9 w-9 sm:h-10 sm:w-10 rounded-[12px] overflow-hidden shadow-lg border-2 border-primary/20 bg-background transition-transform group-hover:scale-105 active:scale-95">
              <Image src="/logo.png" alt="Jefis" width={40} height={40} priority unoptimized className="object-cover" />
            </div>
            {!isReels && (
              <div className="flex flex-col">
                <span className="text-lg font-black italic uppercase tracking-tighter text-primary leading-none">Jefis</span>
                <span className="text-[7px] font-black uppercase tracking-[0.2em] opacity-40">Ecosystem</span>
              </div>
            )}
          </Link>
        </div>

        {/* Center Node: Search (Suppressed in Reels and Messages) */}
        {!isReels && !isMessages && (
            <div className="flex-1 max-w-sm sm:max-w-md animate-in fade-in duration-700 mx-1 sm:mx-2">
                {isSocialize ? <SocializeSearch /> : <SearchForm />}
            </div>
        )}

        {/* Right Node: Utility Cluster + Navigation Menu */}
        <div className="flex items-center gap-0.5 sm:gap-1 shrink-0">
          {!isReels && (
            <>
                <NotificationBell />
                <LifestyleWidget />
                <div className="hidden sm:block">
                    <ThemeToggle />
                </div>
            </>
          )}
          <MainNav />
        </div>
      </div>
    </header>
  );
}