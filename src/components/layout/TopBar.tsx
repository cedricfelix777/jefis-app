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
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
    DropdownMenuSeparator,
    DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";

/**
 * @fileOverview High-Fidelity Top Bar Controller.
 * Optimized with Intent-based prefetching and integrated Ecosystem Menu.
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
    '/publish/item': 'Publish Item',
    '/publish/reel': 'Reel Recording',
    '/publish/post': 'Create Post',
    '/publish/phone': 'List Phone',
    '/publish/car': 'List Vehicle',
    '/publish/pc': 'List PC',
    '/publish/gadget': 'List Gadget',
    '/publish/clothes': 'List Clothes',
    '/publish/shoes': 'List Shoes',
    '/publish/appliance': 'List Appliance',
    '/publish/furniture': 'List Furniture',
    '/publish/hardware': 'List Hardware',
    '/publish/service': 'List Service',
    '/publish/construction': 'List Materials',
    '/publish/consulting': 'List Consulting',
    '/publish/decorative': 'List Decorative',
    '/publish/stays-eats': 'Stays & Eats',
    '/publish/event': 'List Event',
    '/publish/story': 'Share Story',
    '/lifestyle/shopping-list': 'Shopping List',
    '/lifestyle/budgeting': 'Budgeting Hub',
    '/lifestyle/scheduler': 'Precision Scheduler',
    '/lifestyle/investment-appraisal': 'Appraisal Engine',
    '/lifestyle/notes': 'Smart Notes',
    '/lifestyle/plans': 'Strategic Plans',
    '/settings': 'App Settings',
    '/security': 'Security Vault',
};

export function TopBar() {
  const pathname = usePathname();
  const router = useRouter();

  if (pathname.startsWith('/onboarding')) {
    return null;
  }

  const isReels = pathname === '/reels';
  
  const { config, pageTitle, isBackArrowMode, isDynamicGaming } = useMemo(() => {
    const segments = pathname.split('/');
    const baseRoute = '/' + segments[1];
    const isDynamicRoute = segments.length > 2;
    const isDynamicMessages = baseRoute === '/messages' && isDynamicRoute;
    const isDynamicGaming = baseRoute === '/gaming' && isDynamicRoute && !pathname.includes('multiplayer');
    const isDynamicProfile = baseRoute === '/profile' && isDynamicRoute;
    const isDynamicListing = (baseRoute === '/phones' || baseRoute === '/rental') && isDynamicRoute;

    let cfg = TOP_BAR_CONFIG[pathname] || TOP_BAR_CONFIG[baseRoute] || { search: true, notifications: true, menu: true, publish: true };
    
    if (isDynamicMessages || isDynamicGaming || isDynamicProfile || isDynamicListing) {
        cfg = { ...cfg, search: false, notifications: false, menu: true, publish: false };
    }

    const isBackArrowMode = [cfg.search, cfg.notifications, cfg.menu].filter(Boolean).length < 2 || isDynamicMessages || isDynamicGaming || isDynamicProfile || isDynamicListing;

    let title = "Jefis";
    if (ROUTE_TITLES[pathname]) title = ROUTE_TITLES[pathname];
    else if (isDynamicMessages) title = "Conversation";
    else if (isDynamicProfile) title = "Member Identity";
    else if (isDynamicListing) title = "Listing Details";
    else if (isDynamicGaming) {
        const gameName = segments[segments.length - 1];
        title = gameName ? gameName.charAt(0).toUpperCase() + gameName.slice(1) : "Gaming";
    }

    return { config: cfg, pageTitle: title, isBackArrowMode, isDynamicGaming };
  }, [pathname]);

  return (
    <header className={cn(
        "fixed top-0 z-[120] w-full border-b transition-all duration-500",
        isReels ? "bg-transparent border-transparent" : "bg-background/95 backdrop-blur-sm shadow-sm"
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
                     onMouseEnter={() => router.prefetch('/')}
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
                    <Button variant="ghost" size="icon" className={cn("rounded-full hidden sm:inline-flex", isReels ? "text-white/60 hover:text-white" : "text-primary/60 hover:text-primary")} asChild title="Security Protocol">
                        <Link href="/security" prefetch={false} onMouseEnter={() => router.prefetch('/security')}>
                            <ShieldCheck className="h-5 w-5" />
                        </Link>
                    </Button>

                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className={cn("rounded-full h-10 w-10", isReels ? "text-white hover:bg-white/10" : "text-primary hover:bg-primary/5")} title="Ecosystem Suite">
                                <LayoutGrid className="h-5 w-5" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-72 rounded-[1.5rem] p-2 shadow-2xl">
                            <DropdownMenuLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Ecosystem Hub</DropdownMenuLabel>
                            <DropdownMenuItem 
                                className="rounded-xl gap-3 py-4" 
                                onClick={() => router.push('/gaming')}
                                onMouseEnter={() => router.prefetch('/gaming')}
                            >
                                <div className="h-9 w-9 rounded-lg bg-orange-500/10 flex items-center justify-center text-orange-600 shadow-inner"><Gamepad2 className="h-5 w-5"/></div>
                                <span className="font-bold text-sm">Games Arena</span>
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Lifestyle Tools</DropdownMenuLabel>
                            <DropdownMenuItem className="rounded-xl gap-3 py-3" onClick={() => router.push('/lifestyle/scheduler')} onMouseEnter={() => router.prefetch('/lifestyle/scheduler')}>
                                <div className="h-8 w-8 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-600 shadow-inner"><CalendarCheck2 className="h-4 w-4"/></div>
                                <span className="font-bold text-sm">Scheduler</span>
                            </DropdownMenuItem>
                            <DropdownMenuItem className="rounded-xl gap-3 py-3" onClick={() => router.push('/lifestyle/shopping-list')} onMouseEnter={() => router.prefetch('/lifestyle/shopping-list')}>
                                <div className="h-8 w-8 rounded-lg bg-pink-500/10 flex items-center justify-center text-pink-600 shadow-inner"><ShoppingBag className="h-4 w-4"/></div>
                                <span className="font-bold text-sm">Shopping List</span>
                            </DropdownMenuItem>
                            <DropdownMenuItem className="rounded-xl gap-3 py-3" onClick={() => router.push('/lifestyle/budgeting')} onMouseEnter={() => router.prefetch('/lifestyle/budgeting')}>
                                <div className="h-8 w-8 rounded-lg bg-green-500/10 flex items-center justify-center text-green-600 shadow-inner"><Wallet className="h-4 w-4"/></div>
                                <span className="font-bold text-sm">Budgeting</span>
                            </DropdownMenuItem>
                            <DropdownMenuItem className="rounded-xl gap-3 py-3" onClick={() => router.push('/lifestyle/investment-appraisal')} onMouseEnter={() => router.prefetch('/lifestyle/investment-appraisal')}>
                                <div className="h-8 w-8 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-600 shadow-inner"><TrendingUp className="h-4 w-4"/></div>
                                <span className="font-bold text-sm">Appraisal Engine</span>
                            </DropdownMenuItem>
                            <DropdownMenuItem className="rounded-xl gap-3 py-3" onClick={() => router.push('/lifestyle/notes')} onMouseEnter={() => router.prefetch('/lifestyle/notes')}>
                                <div className="h-8 w-8 rounded-lg bg-purple-500/10 flex items-center justify-center text-purple-600 shadow-inner"><FileText className="h-4 w-4"/></div>
                                <span className="font-bold text-sm">Smart Notes</span>
                            </DropdownMenuItem>
                            <DropdownMenuItem className="rounded-xl gap-3 py-3" onClick={() => router.push('/lifestyle/plans')} onMouseEnter={() => router.prefetch('/lifestyle/plans')}>
                                <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary shadow-inner"><LayoutList className="h-4 w-4"/></div>
                                <span className="font-bold text-sm">Strategic Plans</span>
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>

                    <div className={cn(
                        "transition-all duration-500 overflow-hidden flex items-center gap-1",
                        config.publish ? "opacity-100 w-auto" : "opacity-0 w-0 pointer-events-none"
                    )}>
                        <Button variant="ghost" size="icon" className={cn("rounded-full h-10 w-10", isReels ? "text-white hover:bg-white/10" : "text-primary hover:bg-primary/5")} asChild title="Publish Node">
                            <Link href="/publish" prefetch={false} onMouseEnter={() => router.prefetch('/publish')}>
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
