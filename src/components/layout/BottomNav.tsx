'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Video, PlusCircle, Users, MessagesSquare } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * @fileOverview High-Fidelity Bottom Navigation Controller.
 * Manages visibility and transparency based on the active ecosystem coordinate.
 */

const BOTTOM_NAV_CONFIG = {
  SHOW: ['/', '/reels', '/socialize', '/publish', '/messages', '/gaming', '/feeds'],
  SEMI_TRANSPARENT: ['/reels'],
  HIDE: [
    '/publish/item', 
    '/publish/reel', 
    '/publish/post', 
    '/publish/phone',
    '/publish/car',
    '/publish/pc',
    '/publish/gadget',
    '/publish/clothes',
    '/publish/shoes',
    '/publish/appliance',
    '/publish/furniture',
    '/publish/hardware',
    '/publish/service',
    '/publish/construction',
    '/publish/consulting',
    '/publish/decorative',
    '/publish/stays-eats',
    '/publish/event',
    '/publish/story',
    '/messages/', 
    '/gaming/', 
    '/profile/', 
    '/onboarding/'
  ],
};

const navItems = [
  { href: '/', icon: Home, label: 'Home' },
  { href: '/reels', icon: Video, label: 'Reels' },
  { href: '/publish', icon: PlusCircle, label: 'Publish', isCenter: true },
  { href: '/socialize', icon: Users, label: 'Socialize' },
  { href: '/messages', icon: MessagesSquare, label: 'Messages' },
];

export function BottomNav() {
  const pathname = usePathname();

  // 1. Check Hide Conditions (Starts With)
  const shouldHide = BOTTOM_NAV_CONFIG.HIDE.some(p => pathname.startsWith(p) && pathname !== p.replace('/', ''));
  // Special check for dynamic subroutes like /messages/[id]
  const isDeepRoute = pathname.split('/').length > 2;
  const forceHide = BOTTOM_NAV_CONFIG.HIDE.some(p => p.endsWith('/') && pathname.startsWith(p));

  if (shouldHide || forceHide) return null;

  // 2. Resolve Transparency
  const isSemiTransparent = BOTTOM_NAV_CONFIG.SEMI_TRANSPARENT.includes(pathname);

  return (
    <footer 
      id="bottom-nav-bar" 
      className={cn(
        "fixed bottom-0 z-[100] w-full border-t transition-all duration-500",
        isSemiTransparent 
          ? "bg-background/70 backdrop-blur-md border-white/5" 
          : "bg-background/95 backdrop-blur-md shadow-[0_-5px_15px_rgba(0,0,0,0.05)] border-border"
      )}
    >
      <div className="container flex h-16 items-center justify-around">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          
          if (item.isCenter) {
            return (
              <Link id="publish-button" href={item.href} key={item.href} className="-mt-10 relative z-[110]">
                <div className={cn(
                  'flex h-16 w-16 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-2xl transition-transform hover:scale-110 active:scale-95 border-4 border-background',
                  isActive && 'ring-4 ring-primary/20 scale-105'
                )}>
                  <item.icon className="h-8 w-8" />
                  <span className="sr-only">{item.label}</span>
                </div>
              </Link>
            );
          }

          return (
            <Link href={item.href} key={item.href} className="min-w-[44px] min-h-[44px] flex items-center justify-center">
              <div className={cn(
                'flex flex-col items-center justify-center gap-0.5 transition-all duration-300',
                isActive ? 'text-primary' : 'text-muted-foreground hover:text-primary/70'
              )}>
                <item.icon className={cn("transition-transform", isActive ? "h-7 w-7 scale-110" : "h-6 w-6")} />
                <span className={cn("text-[9px] font-black uppercase tracking-widest", isActive ? "opacity-100" : "opacity-60")}>
                  {item.label}
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </footer>
  );
}
