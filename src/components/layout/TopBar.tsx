'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { Gamepad2, ShieldCheck, Search, Bell, EllipsisVertical, Zap, Briefcase, PlusCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { SearchForm } from '@/components/search-form';
import { NotificationBell } from '@/components/notification-bell';
import { ThemeToggle } from '@/components/theme-toggle';
import { MainNav } from '@/components/main-nav';
import { BackButton } from './BackButton';

/**
 * @fileOverview High-Fidelity Top Bar Controller.
 * Manages visibility of utility nodes based on ecosystem coordinates.
 */

const TOP_BAR_CONFIG: Record<string, { search: boolean; gaming: boolean; notifications: boolean; menu: boolean }> = {
  '/': { search: true, gaming: true, notifications: true, menu: true },
  '/reels': { search: false, gaming: true, notifications: true, menu: true },
  '/socialize': { search: true, gaming: true, notifications: true, menu: true },
  '/publish': { search: false, gaming: false, notifications: true, menu: true },
  '/publish/item': { search: false, gaming: false, notifications: false, menu: true },
  '/publish/reel': { search: false, gaming: false, notifications: false, menu: false },
  '/publish/post': { search: false, gaming: false, notifications: false, menu: true },
  '/messages': { search: true, gaming: false, notifications: true, menu: true },
  '/gaming': { search: true, gaming: false, notifications: true, menu: true },
  '/profile': { search: true, gaming: false, notifications: true, menu: true },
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
    let cfg = TOP_BAR_CONFIG[pathname] || TOP_BAR_CONFIG[baseRoute] || { search: true, gaming: true, notifications: true, menu: true };
    
    // Table Overrides for Dynamic Contexts
    if (isDynamicMessages || isDynamicGaming || isDynamicProfile || isDynamicListing) {
        cfg = { search: false, gaming: false, notifications: false, menu: true };
    }

    return cfg;
  }, [pathname, baseRoute, isDynamicMessages, isDynamicGaming, isDynamicProfile, isDynamicListing]);

  // 4. Back Arrow Detection (< 2 Visible Utilities)
  const visibleCount = [config.search, config.gaming, config.notifications, config.menu].filter(Boolean).length;
  const isBackArrowMode = visibleCount < 2 || isDynamicMessages || isDynamicGaming || isDynamicProfile || isDynamicListing;

  // 5. Title Mapping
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
            <div className="container flex h-16 items-center justify-between">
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
      <div className="container flex h-16 items-center space-x-4">
        <div className="flex flex-1 items-center justify-start min-w-0 gap-4">
           <Link href="/" className="flex items-center gap-2 shrink-0 group">
              <div className="relative h-12 w-12 rounded-[10px] overflow-hidden shadow-lg transition-transform group-hover:scale-110 border-2 border-primary/20 bg-background">
                <Image 
                  src="/logo.png" 
                  alt="Jefis" 
                  width={48}
                  height={48}
                  priority={true}
                  style={{ borderRadius: '10px' }}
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
          <nav className="flex items-center gap-0.5 md:gap-1">
            <div className={cn(
                "transition-all duration-500 overflow-hidden flex items-center gap-1",
                config.gaming ? "opacity-100 w-auto" : "opacity-0 w-0 pointer-events-none"
            )}>
                <Button variant="ghost" size="icon" className="relative hidden xs:inline-flex rounded-full text-primary/60 hover:text-primary" asChild title="Security Protocol">
                    <Link href="/security">
                        <ShieldCheck className="h-5 w-5" />
                    </Link>
                </Button>
                <Button id="gaming-zone-link" variant="ghost" size="icon" className="hidden sm:inline-flex rounded-full text-primary/60 hover:text-primary" asChild title="Gaming Zone">
                    <Link href="/gaming">
                        <Gamepad2 className="h-5 w-5" />
                        <span className="sr-only">Gaming Zone</span>
                    </Link>
                </Button>
            </div>

            <div className={cn(
                "transition-all duration-500 overflow-hidden",
                config.notifications ? "opacity-100 w-auto" : "opacity-0 w-0 pointer-events-none"
            )}>
                <NotificationBell />
            </div>

            <ThemeToggle />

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
