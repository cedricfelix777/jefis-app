'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { ShieldCheck, Search, Bell, EllipsisVertical, Zap, Briefcase, PlusCircle, CirclePlus } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { SearchForm } from '@/components/search-form';
import { NotificationBell } from '@/components/notification-bell';
import { MainNav } from '@/components/main-nav';
import { BackButton } from './BackButton';

/**
 * @fileOverview High-Fidelity Top Bar Controller.
 * Relocated Publish button next to NotificationBell for streamlined UX.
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
    '/settings': 'App Settings',
    '/security': 'Security Vault',
};

export function TopBar() {
  const pathname = usePathname();
  const router = useRouter();

  // 1. Strict Onboarding Hide
  if (pathname.startsWith('/onboarding')) {
    return null;
  }

  // 2. Base Route Logic for Dynamic Paths
  const segments = pathname.split('/');
  const baseRoute = '/' + segments[1];
  const isDynamicRoute = segments.length > 2;
  const isDynamicMessages = baseRoute === '/messages' && isDynamicRoute;
  const isDynamicGaming = baseRoute === '/gaming' && isDynamicRoute && !pathname.includes('multiplayer');
  const isDynamicProfile = baseRoute === '/profile' && isDynamicRoute;
  const isDynamicListing = (baseRoute === '/phones' || baseRoute === '/rental') && isDynamicRoute;

  // 3. Resolve Visibility Configuration
  const config = useMemo(() => {
    let cfg = TOP_BAR_CONFIG[pathname] || TOP_BAR_CONFIG[baseRoute] || { search: true, notifications: true, menu: true, publish: true };
    
    if (isDynamicMessages || isDynamicGaming || isDynamicProfile || isDynamicListing) {
        cfg = { ...cfg, search: false, notifications: false, menu: true, publish: false };
    }

    return cfg;
  }, [pathname, baseRoute, isDynamicMessages, isDynamicGaming, isDynamicProfile, isDynamicListing]);

  // 4. Back Arrow Detection
  const visibleCount = [config.search, config.notifications, config.menu].filter(Boolean).length;
  const isBackArrowMode = visibleCount < 2 || isDynamicMessages || isDynamicGaming || isDynamicProfile || isDynamicListing;

  const pageTitle = useMemo(() => {
      if (ROUTE_TITLES[pathname]) return ROUTE_TITLES[pathname];
      if (isDynamicMessages) return "Conversation";
      if (isDynamicProfile) return "Member Identity";
      if (isDynamicListing) return "Listing Details";
      if (isDynamicGaming) {
          const gameName = segments[segments.length - 1];
          return gameName ? gameName.charAt(0).toUpperCase() + gameName.slice(1) : "Gaming";
      }
      return "Jefis";
  }, [pathname, segments, isDynamicMessages, isDynamicGaming, isDynamicProfile, isDynamicListing]);

  if (isBackArrowMode) {
      return (
        <header className="fixed top-0 z-[120] w-full border-b bg-background/95 backdrop-blur-sm shadow-sm animate-in fade-in duration-300">
            <div className="container flex h-16 items-center justify-between px-4">
                <BackButton className="shrink-0" />
                <h1 className="font-black italic uppercase tracking-tighter text-primary text-lg truncate px-4 flex-1 text-center">
                    {pageTitle}
                </h1>
                <div className="flex items-center gap-1 shrink-0">
                    {config.menu && <MainNav gameMode={isDynamicGaming} />}
                    {!config.menu && <div className="w-10" />}
                </div>
            </div>
        </header>
      );
  }

  return (
    <header className="fixed top-0 z-[120] w-full border-b bg-background/95 backdrop-blur-sm shadow-sm transition-all duration-500">
      <div className="container flex h-16 items-center px-4">
        <div className="flex flex-1 items-center justify-start min-w-0 gap-4">
           <Link href="/" className="flex items-center gap-2 shrink-0 group">
              <div className="relative h-12 w-12 rounded-[10px] overflow-hidden shadow-lg transition-transform group-hover:scale-110 border-2 border-primary/20 bg-background">
                <Image 
                  src="/logo.png" 
                  alt="Jefis" 
                  width={48}
                  height={48}
                  priority={true}
                  className="object-cover" 
                />
              </div>
              <div className="hidden lg:flex flex-col">
                <span className="font-black italic uppercase tracking-tighter text-primary leading-none">Jefis</span>
                <span className="text-[8px] font-bold uppercase tracking-widest opacity-40">Digital Ecosystem</span>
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
            <Button variant="ghost" size="icon" className="rounded-full text-primary/60 hover:text-primary hidden sm:inline-flex" asChild title="Security Protocol">
                <Link href="/security">
                    <ShieldCheck className="h-5 w-5" />
                </Link>
            </Button>

            <div className={cn(
                "transition-all duration-500 overflow-hidden flex items-center gap-1",
                config.publish ? "opacity-100 w-auto" : "opacity-0 w-0 pointer-events-none"
            )}>
                <Button variant="ghost" size="icon" className="rounded-full text-primary hover:bg-primary/5 h-10 w-10" asChild title="Publish Node">
                    <Link href="/publish">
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
      </div>
    </header>
  );
}