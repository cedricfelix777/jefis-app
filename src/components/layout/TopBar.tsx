'use client';

import React, { useMemo } from 'react';
import { Link } from '@/navigation';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { BackButton } from './BackButton';
import { useScrollDirection } from '@/hooks/use-scroll-direction';

/**
 * @fileOverview Absolute Minimalist Top Bar.
 * Optimized for immersive viewing (Reels) and high-velocity navigation.
 * Only maintains the Logo node (OG Image) and the Return Arrow.
 */

export function TopBar() {
  const pathname = usePathname();
  const isHidden = useScrollDirection(10, 50);

  const isConversation = pathname.startsWith('/messages/') && pathname !== '/messages/' && pathname !== '/messages';
  const isOnboarding = pathname.startsWith('/onboarding');
  
  if (isConversation || isOnboarding) return null;

  const isReels = pathname === '/reels' || pathname.includes('/reels/');

  // Logic to determine if we should show the back arrow (non-root pages)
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
      <div className="container flex h-16 items-center px-4">
        
        {/* LEFT NODE: BRAND IDENTITY & RETURN PROTOCOL */}
        <div className="flex items-center gap-4 shrink-0">
          {isBackArrowMode && <BackButton />}
          
          <Link href="/" prefetch={false} className="group">
            <div className="relative h-10 w-10 rounded-[12px] overflow-hidden shadow-lg transition-transform group-hover:scale-110 border-2 border-primary/20 bg-background">
              <Image 
                src="/logo.png" 
                alt="Jefis Logo" 
                width={40} 
                height={40} 
                priority 
                unoptimized 
                className="object-cover" 
              />
            </div>
          </Link>
        </div>

        {/* CENTER & RIGHT: PURGED FOR MAX IMMERSION */}
        <div className="flex-1" />
      </div>
    </header>
  );
}
