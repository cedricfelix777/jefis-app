'use client';

import React, { useMemo } from 'react';
import { Link } from '@/navigation';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { MainNav } from '@/components/main-nav';
import { BackButton } from './BackButton';
import { useScrollDirection } from '@/hooks/use-scroll-direction';

/**
 * @fileOverview High-Fidelity Minimalist Top Bar.
 * Optimized for immersive viewing (Reels) and high-velocity navigation.
 * Only maintains the Logo node and the Main Navigation button.
 */

export function TopBar() {
  const pathname = usePathname();
  const isHidden = useScrollDirection(10, 50);

  const isConversation = pathname.startsWith('/messages/') && pathname !== '/messages/' && pathname !== '/messages';
  const isOnboarding = pathname.startsWith('/onboarding');
  
  if (isConversation || isOnboarding) return null;

  const isReels = pathname === '/reels' || pathname.includes('/reels/');

  const isBackArrowMode = useMemo(() => {
    const mainRoots = ['/', '/en/', '/sw/', '/fr/', '/en', '/sw', '/fr', '/socialize', '/reels', '/messages', '/messages/'];
    return !mainRoots.some(r => pathname === r);
  }, [pathname]);

  return (
    <header className={cn(
        "fixed top-0 left-0 right-0 z-50 h-16 border-b transition-transform duration-300",
        isReels ? "bg-transparent border-transparent" : "bg-background/95 backdrop-blur-sm shadow-sm",
        isHidden ? "-translate-y-full" : "translate-y-0"
    )}>
      <div className="container flex h-16 items-center px-4 justify-between">
        
        {/* LEFT NODE: BRAND IDENTITY (OG IMAGE) */}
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

        {/* RIGHT NODE: NAVIGATION BUTTON */}
        <div className="flex items-center shrink-0">
          <nav className="flex items-center">
            <MainNav />
          </nav>
        </div>
      </div>
    </header>
  );
}
