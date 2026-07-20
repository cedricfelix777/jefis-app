
'use client';

import React, { useMemo } from 'react';
import { Link } from '@/navigation';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { BackButton } from './BackButton';
import { useScrollDirection } from '@/hooks/use-scroll-direction';
import { SearchForm } from '../search-form';
import { SocializeSearch } from '../socialize-search';
import { NotificationBell } from '../notification-bell';
import { LifestyleWidget } from '../lifestyle-widget';
import { MainNav } from '../main-nav';
import { ThemeToggle } from '../theme-toggle';

export function TopBar() {
  const pathname = usePathname();
  const isHidden = useScrollDirection(10, 50);

  const isReels = pathname.includes('/reels');
  const isSocialize = pathname.includes('/socialize');
  const isConversation = pathname.match(/\/messages\/[^/]+/);
  const isOnboarding = pathname.startsWith('/onboarding');
  
  if (isConversation || isOnboarding) return null;

  const isBackArrowMode = useMemo(() => {
    const mainRoots = ['/', '/en/', '/sw/', '/fr/', '/en', '/sw', '/fr', '/socialize', '/reels', '/messages', '/messages/'];
    return !mainRoots.some(r => pathname === r);
  }, [pathname]);

  return (
    <header className={cn(
        "fixed top-0 left-0 right-0 z-50 h-16 border-b transition-all duration-300",
        isReels ? "bg-transparent border-transparent" : "bg-background/95 backdrop-blur-sm shadow-sm",
        isHidden ? "-translate-y-full" : "translate-y-0"
    )}>
      <div className="container flex h-16 items-center px-4 gap-4">
        
        <div className="flex items-center gap-3 shrink-0">
          {isBackArrowMode && <BackButton />}
          <Link href="/" prefetch={false} className="group">
            <div className="relative h-10 w-10 rounded-[12px] overflow-hidden shadow-lg border-2 border-primary/20 bg-background">
              <Image src="/logo.png" alt="Jefis" width={40} height={40} priority unoptimized className="object-cover" />
            </div>
          </Link>
        </div>

        {!isReels && (
            <div className="flex-1 max-w-md hidden sm:block animate-in fade-in duration-700">
                {isSocialize ? <SocializeSearch /> : <SearchForm />}
            </div>
        )}

        <div className="flex-1" />

        <div className="flex items-center gap-1 shrink-0">
          {!isReels && (
            <>
                <NotificationBell />
                <LifestyleWidget />
                <div className="hidden xs:block">
                    <ThemeToggle />
                </div>
            </>
          )}
          <MainNav />
        </div>
      </div>
    </header>
  );
}
