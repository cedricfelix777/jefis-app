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
 * @fileOverview High-Fidelity Contextual TopBar.
 * REELS: Minimalist floating logo.
 * MESSAGES: No search, specific right-stack spacing.
 * MARKET/SOCIAL: Full utility stack with Logo + Text + Avatar on Left.
 */

export function TopBar() {
  const pathname = usePathname();
  const router = useRouter();
  const isHidden = useScrollDirection(20, 80);
  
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
  }, [pathname]);

  const isReels = cleanPath.startsWith('/reels') || activeTab === 'reels';
  const isMessages = cleanPath.startsWith('/messages') || activeTab === 'messages';
  const isSocialize = cleanPath.startsWith('/socialize') || activeTab === 'socialize';
  const isMarket = cleanPath === '/' || activeTab === 'market';

  // 1. REELS IMMERSIVE HEADER: Pure navigation logo, unmount all other component nodes
  if (isReels) {
    return (
      <header className="fixed top-0 left-0 right-0 z-[120] p-6 pointer-events-none animate-in fade-in duration-700" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
        <Link 
          href="/?tab=market" 
          className="pointer-events-auto inline-block group"
        >
          <div className="relative h-11 w-11 rounded-[14px] overflow-hidden shadow-2xl border-2 border-white/20 bg-black/40 backdrop-blur-md transition-all group-hover:scale-110 active:scale-90 flex items-center justify-center">
            <Image 
              src="/logo.png" 
              alt="Jefis" 
              width={32} 
              height={32} 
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
    <header className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-500 h-20 bg-background/80 backdrop-blur-xl shadow-sm border-b",
        isHidden ? "-translate-y-full opacity-0" : "translate-y-0 opacity-100"
    )} style={{ paddingTop: 'env(safe-area-inset-top)' }}>
      <div className="container h-full flex items-center justify-between px-4 gap-4">
        
        {/* LEFT SECTION: Logo + Text + Avatar (Common for all non-reel hubs) */}
        <div className="flex items-center gap-3 shrink-0">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="relative h-9 w-9 rounded-xl overflow-hidden border-2 border-primary/20 bg-background shadow-md">
              <Image src="/logo.png" alt="Jefis" width={36} height={36} priority unoptimized className="object-cover" />
            </div>
            <span className="font-black italic uppercase tracking-tighter text-primary leading-none text-base hidden xs:block">
              Jefis Ecosystem
            </span>
          </Link>
          <div className="ml-1 mr-3">
             <UserNav />
          </div>
        </div>

        {/* RIGHT SECTION: Contextual actions */}
        <div className="flex items-center gap-1 shrink-0">
          {/* Global Search Glass: Only on Market and Socialize */}
          {!isMessages && (
            <Button variant="ghost" size="icon" className="rounded-full h-10 w-10 text-primary" onClick={() => router.push('/search')}>
                <Search className="h-5 w-5" />
            </Button>
          )}

          {/* Spacing Spacers for Messages specifically */}
          {isMessages && <div className="w-2" />}

          <Button variant="ghost" size="icon" className="rounded-full h-10 w-10 text-primary" onClick={() => router.push('/publish')}>
              <PlusCircle className="h-5 w-5" />
          </Button>

          {isMessages && <div className="w-2" />}

          <NotificationBell />
          <LifestyleWidget />
          <MainNav />
        </div>
      </div>
    </header>
  );
}