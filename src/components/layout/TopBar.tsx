'use client';

import React, { useMemo } from 'react';
import { Link } from '@/navigation';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { 
    ShieldCheck, 
    Zap, 
    CirclePlus, 
    LayoutGrid, 
    Gamepad2, 
    CalendarCheck2, 
    Wallet, 
    TrendingUp,
    FileText,
    LayoutList,
    ShoppingBag
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { SearchForm } from '@/components/search-form';
import { NotificationBell } from '@/components/notification-bell';
import { MainNav } from '@/components/main-nav';
import { BackButton } from './BackButton';
import { LifestyleWidget } from '@/components/lifestyle-widget';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
    DropdownMenuSeparator,
    DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip";
import { useScrollDirection } from '@/hooks/use-scroll-direction';

/**
 * @fileOverview High-Fidelity Top Bar Controller.
 * Optimized with Intent-based prefetching and integrated Ecosystem Menu.
 * Now features a hide-on-scroll node via the useScrollDirection hook.
 */

const TOP_BAR_CONFIG: Record<string, { search: boolean; notifications: boolean; menu: boolean; publish: boolean }> = {
  '/': { search: true, notifications: true, menu: true, publish: true },
  '/reels': { search: false, notifications: true, menu: true, publish: true },
  '/socialize': { search: true, notifications: true, menu: true, publish: true },
  '/publish': { search: false, notifications: true, menu: true, publish: false },
  '/messages': { search: true, notifications: true, menu: true, publish: true },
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
    '/settings': 'Settings',
    '/security': 'Security Vault',
    '/gaming': 'Gaming Hub'
};

export function TopBar() {
  const pathname = usePathname();
  const router = useRouter();
  const isHidden = useScrollDirection(10, 50);

  if (pathname.startsWith('/onboarding')) {
    return null;
  }

  const isReels = pathname === '/reels';
  
  const data = useMemo(() => {
    const segments = pathname.split('/');
    const baseRoute = '/' + (segments[1] === 'en' || segments[1] === 'sw' || segments[1] === 'fr' ? segments[2] || '' : segments[1]);
    const isDynamicRoute = segments.length > 2;
    
    const isLifestyleRoute = pathname.includes('/lifestyle/');
    const isDynamicMessages = baseRoute === '/messages' && isDynamicRoute;
    const isDynamicGaming = baseRoute === '/gaming' && isDynamicRoute && !pathname.includes('multiplayer');
    const isDynamicProfile = baseRoute === '/profile' && isDynamicRoute;
    const isDynamicListing = (baseRoute === '/phones' || baseRoute === '/rental') && isDynamicRoute;

    let cfg = TOP_BAR_CONFIG[pathname] || TOP_BAR_CONFIG[baseRoute] || { search: true, notifications: true, menu: true, publish: true };
    
    if (isDynamicMessages || isDynamicGaming || isDynamicProfile || isDynamicListing || isLifestyleRoute) {
        cfg = { ...cfg, search: false, notifications: false, menu: true, publish: false };
    }

    const isBackArrowMode = isLifestyleRoute || [cfg.search, cfg.notifications, cfg.menu].filter(Boolean).length < 2 || isDynamicMessages || isDynamicGaming || isDynamicProfile || isDynamicListing;

    let title = "Jefis";
    if (ROUTE_TITLES[pathname]) title = ROUTE_TITLES[pathname];
    else if (isDynamicMessages) title = "Conversation";
    else if (isDynamicProfile) title = "Member Identity";
    else if (isDynamicListing) title = "Listing Details";
    else if (isDynamicGaming) {
        const gameSegment = segments.find(s => ['checkers', 'last-card', 'circuit', 'memory', 'swap-puzzle', 'tictactoe'].includes(s));
        title = gameSegment ? gameSegment.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ') : "Gaming";
    }

    return { config: cfg, pageTitle: title, isBackArrowMode, isDynamicGaming };
  }, [pathname]);

  const { config, pageTitle, isBackArrowMode, isDynamicGaming } = data;

  return (
    <header className={cn(
        "fixed top-0 z-[120] w-full border-b transition-transform duration-500",
        isReels ? "bg-transparent border-transparent" : "bg-background/95 backdrop-blur-sm shadow-sm",
        isHidden ? "-translate-y-full" : "translate-y-0"
    )}>
      <div className="container flex h-16 items-center px-4">
        {isBackArrowMode ? (
            <div className="flex w-full items-center justify-between">
                <BackButton className="shrink-0" />
                <h1 className={cn(
                    "font-black italic uppercase tracking-tighter text-lg truncate px-4 flex-1 text-center",
                    isReels ? "text-white drop-shadow-md" : "text-primary"
                )}>
                    {pageTitle}
                </h1>
                <div className="flex items-center gap-1 shrink-0">
                    {config.menu && <MainNav gameMode={isDynamicGaming} />}
                </div>
            </div>
        ) : (
            <>
                <div className="flex flex-1 items-center justify-start min-w-0 gap-4">
                   <Link 
                     href="/" 
                     prefetch={false} 
                     className="flex items-center gap-2 shrink-0 group"
                   >
                      <div className="relative h-12 w-12 rounded-[12px] overflow-hidden shadow-lg transition-transform group-hover:scale-110 border-2 border-primary/20 bg-background">
                        <Image 
                          src="/logo.png" 
                          alt="Jefis" 
                          width={48}
                          height={48}
                          priority
                          unoptimized
                          style={{ borderRadius: '10px', objectFit: 'cover' }}
                        />
                      </div>
                      <div className="hidden lg:flex flex-col">
                        <span className={cn(
                            "font-black italic uppercase tracking-tighter leading-none",
                            isReels ? "text-white" : "text-primary"
                        )}>Jefis</span>
                      </div>
                   </Link>
                   
                   <div className={cn(
                       "relative flex-1 max-w-md w-full transition-all duration-500 overflow-hidden",
                       config.search ? "opacity-100 max-w-md" : "opacity-0 max-w-0 pointer-events-none"
                   )}>
                     <SearchForm />
                   </div>
                </div>

                <div className="flex flex-none items-center justify-end gap-1 md:gap-2">
                  <nav className="flex items-center gap-1 md:gap-2">
                    <LifestyleWidget />

                    <div className={cn(
                        "transition-all duration-500 overflow-hidden flex items-center gap-1",
                        config.publish ? "opacity-100 w-auto" : "opacity-0 w-0 pointer-events-none"
                    )}>
                        <Button variant="ghost" size="icon" className={cn("rounded-full h-10 w-10", isReels ? "text-white hover:bg-white/10" : "text-primary hover:bg-primary/5")} asChild>
                            <Link href="/publish" prefetch={false}>
                                <CirclePlus className="h-6 w-6" />
                            </Link>
                        </Button>
                    </div>

                    <div className={cn(
                        "transition-all duration-500 overflow-hidden",
                        config.notifications ? "opacity-100 w-auto" : "opacity-0 w-0 pointer-events-none"
                    )}>
                        <NotificationBell />
                    </div>

                    <div className={cn(
                        "transition-all duration-500 overflow-hidden",
                        config.menu ? "opacity-100 w-auto" : "opacity-0 w-0 pointer-events-none"
                    )}>
                        <MainNav gameMode={isDynamicGaming} />
                    </div>
                  </nav>
                </div>
            </>
        )}
      </div>
    </header>
  );
}
