
'use client';

import React, { useMemo, useEffect, useState } from 'react';
import { Link } from '@/navigation';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { BackButton } from './BackButton';
import { useScrollDirection } from '@/hooks/use-scroll-direction';
import { NotificationBell } from '../notification-bell';
import { LifestyleWidget } from '../lifestyle-widget';
import { MainNav } from '../main-nav';
import { UserNav } from '../user-nav';
import { StreakDisplay } from '../gamification/StreakDisplay';
import { PlusCircle, Search } from 'lucide-react';
import { Button } from '../ui/button';
import { useGamificationStore } from '@/lib/gamification-store';
import { SearchForm } from '../search-form';

/**
 * @fileOverview High-Fidelity Contextual TopBar.
 * Updated: Injected "Messages" title for Signal Hub.
 * Restored inline SearchForm for Market. 
 * Minimalist Reels node featuring only the Jefis logo for navigation.
 */

export function TopBar() {
  const pathname = usePathname();
  const router = useRouter();
  const isHidden = useScrollDirection(20, 80);
  const { checkStreak } = useGamificationStore();
  
  const segments = pathname.split('/').filter(Boolean);
  const hasLocale = ['en', 'sw', 'fr'].includes(segments[0]);
  const cleanPath = useMemo(() => {
    return hasLocale ? '/' + segments.slice(1).join('/') : pathname;
  }, [hasLocale, segments, pathname]);

  const [activeTab, setActiveTab] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const tab = new URLSearchParams(window.location.search).get('tab');
    setActiveTab(tab);
    checkStreak();
  }, [pathname, checkStreak]);

  const isReels = cleanPath.startsWith('/reels') || activeTab === 'reels';
  const isGaming = cleanPath.startsWith('/gaming');
  const isCall = cleanPath.startsWith('/call');
  const isSocialize = cleanPath.startsWith('/socialize') || activeTab === 'socialize';
  const isMessages = cleanPath.startsWith('/messages') || activeTab === 'messages';
  const isConversation = !!cleanPath.match(/\/messages\/[^/]+/);
  const isOnboarding = cleanPath.startsWith('/onboarding');

  // IMMERSIVE MINIMALIST OVERRIDE: Reels only shows Jefis logo for navigation
  if (isReels || isGaming || isCall) {
    return (
      <header className="fixed top-0 left-0 right-0 z-[120] p-6 pointer-events-none animate-in fade-in duration-700">
        <Link 
          href="/?tab=market" 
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

  if (isConversation || isOnboarding) return null;

  // Search Visibility Protocol: Only show header search on Marketplace/Root
  const showHeaderSearch = !isMessages && !isSocialize;

  return (
    <header className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-500 h-20 bg-background/80 backdrop-blur-xl shadow-sm border-b",
        isHidden ? "-translate-y-full opacity-0" : "translate-y-0 opacity-100"
    )}>
      <div className="container h-full flex items-center justify-between px-4 py-2 gap-4">
        <div className="flex items-center gap-3 shrink-0">
          {!cleanPath.startsWith('/') || cleanPath !== '/' ? <BackButton /> : null}
          
          <Link href="/" className="group flex items-center gap-2">
            <div className="relative h-10 w-10 rounded-[12px] overflow-hidden shadow-lg border-2 border-primary/20 bg-background">
              <Image src="/logo.png" alt="Jefis" width={40} height={40} priority unoptimized className="object-cover" />
            </div>
          </Link>
        </div>

        <div className="flex-1 max-w-sm flex justify-center items-center">
            {isMessages && (
                <h1 className="text-2xl font-black italic uppercase tracking-tighter text-primary animate-in fade-in slide-in-from-bottom-2 duration-500">
                    Messages
                </h1>
            )}
            {showHeaderSearch && <SearchForm />}
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <StreakDisplay />
          <NotificationBell />
          <LifestyleWidget />
          <Button variant="ghost" size="icon" className="rounded-full h-10 w-10 text-primary" asChild>
            <Link href="/publish"><PlusCircle className="h-5 w-5" /></Link>
          </Button>
          <MainNav />
          <UserNav />
        </div>
      </div>
    </header>
  );
}
