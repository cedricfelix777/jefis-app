'use client';

import React, { useMemo, useEffect, useState, useCallback } from 'react';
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
import { AnimatePresence, m } from 'framer-motion';

/**
 * @fileOverview High-Fidelity Contextual TopBar for Jefis Ecosystem.
 * Optimized with prefetch suppression and async layout safety.
 */

export function TopBar() {
  const pathname = usePathname();
  const router = useRouter();
  const isHidden = useScrollDirection(20, 80);
  
  const segments = pathname.split('/').filter(Boolean);
  const isLocalePrefixed = ['en', 'sw', 'fr'].includes(segments[0]);
  const activePath = isLocalePrefixed ? `/${segments.slice(1).join('/')}` : pathname;

  const isReels = activePath === '/reels' || activePath.startsWith('/reels/');
  const isMessages = activePath === '/messages' || activePath.startsWith('/messages/');
  const isGaming = activePath.startsWith('/gaming');
  const isCall = activePath.startsWith('/call');

  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);

  const handleSearchClick = useCallback(() => router.push('/search/'), [router]);
  const handlePublishClick = useCallback(() => router.push('/publish/'), [router]);

  if (!mounted) return <div className="h-20 border-b bg-background/50 animate-pulse" />;

  if (isReels || isGaming || isCall) {
    return (
      <header className="fixed top-0 left-0 right-0 z-[120] p-6 pointer-events-none animate-in fade-in duration-700" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
        <Link 
          href="/" 
          prefetch={false}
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
        
        <div className="flex items-center gap-3 shrink-0">
          <Link href="/" prefetch={false} className="flex items-center gap-2 group">
            <div className="relative h-[54px] w-[54px] rounded-[18px] overflow-hidden border-2 border-primary/20 bg-background shadow-md">
              <Image src="/logo.png" alt="Jefis" width={54} height={54} priority unoptimized className="object-cover" />
            </div>
          </Link>
          
          <UserNav />
          
          <span className="font-black italic uppercase tracking-tighter text-primary leading-none text-base hidden sm:block">
            Jefis Ecosystem
          </span>
        </div>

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

        <div className="flex items-center shrink-0 gap-1">
            {!isMessages && (
                <Button variant="ghost" size="icon" className="rounded-full h-10 w-10 text-primary" onClick={handleSearchClick}>
                    <Search className="h-5 w-5" />
                </Button>
            )}
            <Button variant="ghost" size="icon" className="rounded-full h-10 w-10 text-primary" onClick={handlePublishClick}>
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
