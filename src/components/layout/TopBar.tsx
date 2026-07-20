'use client';

import React, { useMemo } from 'react';
import { Link } from '@/navigation';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { 
    CirclePlus
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { SearchForm } from '@/components/search-form';
import { SocializeSearch } from '@/components/socialize-search';
import { NotificationBell } from '@/components/notification-bell';
import { MainNav } from '@/components/main-nav';
import { BackButton } from './BackButton';
import { LifestyleWidget } from '@/components/lifestyle-widget';
import { useScrollDirection } from '@/hooks/use-scroll-direction';

/**
 * @fileOverview High-Fidelity Unified Top Bar.
 * Swaps between Marketplace Search (Filtered) and Socialize Search (Costless Fuzzy).
 * Features the restored OG Jefis wordmark next to the identity logo.
 */

const TOP_BAR_CONFIG: Record<string, { search: boolean; notifications: boolean; menu: boolean; publish: boolean }> = {
  '/': { search: true, notifications: true, menu: true, publish: true },
  '/reels': { search: false, notifications: true, menu: true, publish: true },
  '/socialize': { search: true, notifications: true, menu: true, publish: true },
  '/publish': { search: false, notifications: true, menu: true, publish: false },
  '/messages': { search: false, notifications: true, menu: true, publish: true },
  '/gaming': { search: true, notifications: true, menu: true, publish: true },
  '/profile': { search: true, notifications: true, menu: true, publish: true },
};

const ROUTE_TITLES: Record<string, string> = {
    '/lifestyle/shopping-list': 'Shopping List',
    '/lifestyle/budgeting': 'Budgeting Hub',
    '/lifestyle/scheduler': 'Scheduler',
    '/lifestyle/investment-appraisal': 'Appraisal Engine',
    '/lifestyle/notes': 'Smart Notes',
    '/lifestyle/plans': 'Strategic Plans',
    '/lifestyle/business-progress': 'Operations Node',
    '/settings': 'Settings',
    '/settings/maintenance': 'Storage Hub',
    '/security': 'Security Vault',
    '/gaming': 'Gaming Hub',
    '/messages': 'Archives'
};

export function TopBar() {
  const pathname = usePathname();
  const isHidden = useScrollDirection(10, 50);

  const isConversation = pathname.startsWith('/messages/') && pathname !== '/messages/' && pathname !== '/messages';
  const isOnboarding = pathname.startsWith('/onboarding');
  
  if (isConversation || isOnboarding) return null;

  const isReels = pathname === '/reels' || pathname.includes('/reels/');
  const isSocialize = pathname.includes('/socialize');
  
  const data = useMemo(() => {
    const segments = pathname.split('/');
    const isLocale = ['en', 'sw', 'fr'].includes(segments[1]);
    const normalizedPath = isLocale ? '/' + (segments[2] || '') : '/' + (segments[1] || '');
    const fullNormalizedPath = isLocale ? '/' + segments.slice(2).join('/') : pathname;

    const isLifestyleRoute = pathname.includes('/lifestyle/');
    
    let cfg = TOP_BAR_CONFIG[normalizedPath] || { search: true, notifications: true, menu: true, publish: true };
    
    const mainRoots = ['/', '/en/', '/sw/', '/fr/', '/en', '/sw', '/fr', '/socialize', '/reels', '/messages', '/messages/'];
    const isBackArrowMode = !mainRoots.some(r => pathname === r) || isLifestyleRoute;

    let title = "Jefis";
    if (ROUTE_TITLES[fullNormalizedPath]) title = ROUTE_TITLES[fullNormalizedPath];
    else if (pathname.includes('/profile/')) title = "Member Identity";
    else if (pathname.includes('/phones/') || pathname.includes('/rental/')) title = "Listing Details";
    else if (pathname.includes('/gaming/')) {
        const gameSegment = segments.find(s => ['checkers', 'last-card', 'circuit', 'memory', 'swap-puzzle', 'tictactoe'].includes(s));
        title = gameSegment ? gameSegment.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ') : "Gaming";
    }

    return { config: cfg, pageTitle: title, isBackArrowMode };
  }, [pathname]);

  const { config, pageTitle, isBackArrowMode } = data;

  return (
    <header className={cn(
        "fixed top-0 left-0 right-0 z-50 h-16 border-b transition-transform duration-300",
        isReels ? "bg-transparent border-transparent" : "bg-background/95 backdrop-blur-sm shadow-sm",
        isHidden ? "-translate-y-full" : "translate-y-0"
    )}>
      <div className="container flex h-16 items-center px-4 gap-2 md:gap-4">
        
        <div className="flex items-center gap-2 shrink-0">
          {isBackArrowMode && <BackButton className="mr-1" />}
          
          <Link href="/" prefetch={false} className="flex items-center gap-2 group">
            <div className="relative h-10 w-10 rounded-[12px] overflow-hidden shadow-lg transition-transform group-hover:scale-110 border-2 border-primary/20 bg-background">
              <Image src="/logo.png" alt="Jefis Logo" width={40} height={40} priority unoptimized className="object-cover" />
            </div>
            <div className="flex flex-col">
              <span className={cn(
                  "font-black italic uppercase tracking-tighter leading-none text-lg md:text-xl",
                  isReels ? "text-white" : "text-primary"
              )}>
                  JEFIS
              </span>
              <span className={cn(
                  "text-[7px] font-black uppercase tracking-[0.2em] opacity-40",
                  isReels ? "text-white/60" : "text-muted-foreground"
              )}>
                  Ecosystem
              </span>
            </div>
          </Link>
        </div>

        <div className="flex-1 flex justify-center min-w-0">
           {config.search ? (
             isSocialize ? <SocializeSearch /> : <SearchForm />
           ) : (
             <h1 className={cn(
                "font-black italic uppercase tracking-tighter text-lg truncate px-2 text-center",
                isReels ? "text-white drop-shadow-md" : "text-primary"
             )}>
               {pageTitle}
             </h1>
           )}
        </div>

        <div className="flex items-center gap-1 md:gap-2 shrink-0">
          <nav className="flex items-center gap-1 md:gap-2">
            <LifestyleWidget />
            
            <div className={cn(
                "transition-all duration-500 overflow-hidden", 
                config.publish ? "opacity-100 w-auto" : "opacity-0 w-0 pointer-events-none"
            )}>
                <Button variant="ghost" size="icon" className={cn("rounded-full h-10 w-10", isReels ? "text-white hover:bg-white/10" : "text-primary hover:bg-primary/5")} asChild>
                    <Link href="/publish" prefetch={false}><CirclePlus className="h-6 w-6" /></Link>
                </Button>
            </div>

            {config.notifications && <NotificationBell />}
            {config.menu && <MainNav />}
          </nav>
        </div>
      </div>
    </header>
  );
}
