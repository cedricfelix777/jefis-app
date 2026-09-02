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

/**
 * @fileOverview High-Fidelity Contextual TopBar.
 * Updated: Search button now navigates to standalone /search route.
 * Minimalist Reels node maintained.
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
  const isMessages = cleanPath.startsWith('/messages') || activeTab === 'messages';
  const isConversation = !!cleanPath.match(/\/messages\/[^/]+/);
  const isOnboarding = cleanPath.startsWith('/onboarding');

  // Minimalist Overrides for Immersive Contexts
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

        {/* Global Search Gate: Hides in Messages, else navigates to /search */}
        {!isMessages && (
          <div className="flex-1 max-w-sm">
            <Button 
                variant="ghost" 
                className="w-full justify-start gap-3 rounded-full bg-muted/50 h-11 px-4 text-muted-foreground hover:bg-muted"
                onClick={() => router.push('/search')}
            >
                <Search className="h-4 w-4" />
                <span className="text-xs font-bold uppercase italic tracking-tighter">Search archives...</span>
            </Button>
          </div>
        )}

        <div className="flex items-center gap-1 shrink-0">
          <StreakDisplay />
          <NotificationBell />
          <LifestyleWidget />
          <Button variant="ghost" size="icon" className="rounded-full h-10 w-10 text-primary" asChild>
            <Link href="/publish"><PlusCircle className="h-5 w-5" /></Link>
          </Button>
          <MainNav />
        </div>
      </div>
    </header>
  );
}