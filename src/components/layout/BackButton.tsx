"use client";

import React from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { ChevronLeft } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * @fileOverview Icon-Only Contextual Back Button.
 * Removed text labels to satisfy the minimalist ecosystem protocol.
 */

const BACK_BUTTON_CONFIG: Record<string, { href: string; confirmMessage?: string }> = {
  '/publish/item': { href: '/publish' },
  '/publish/reel': { href: '/publish' },
  '/publish/post': { href: '/publish' },
  '/publish/phone': { href: '/publish' },
  '/publish/car': { href: '/publish' },
  '/publish/pc': { href: '/publish' },
  '/publish/gadget': { href: '/publish' },
  '/publish/clothes': { href: '/publish' },
  '/publish/shoes': { href: '/publish' },
  '/publish/appliance': { href: '/publish' },
  '/publish/furniture': { href: '/publish' },
  '/publish/hardware': { href: '/publish' },
  '/publish/service': { href: '/publish' },
  '/publish/construction': { href: '/publish' },
  '/publish/consulting': { href: '/publish' },
  '/publish/decorative': { href: '/publish' },
  '/publish/stays-eats': { href: '/publish' },
  '/publish/event': { href: '/publish' },
  '/publish/story': { href: '/publish' },
  '/gaming/checkers': { href: '/gaming' },
  '/gaming/last-card': { href: '/gaming' },
  '/gaming/circuit': { href: '/gaming' },
  '/gaming/memory': { href: '/gaming' },
  '/gaming/swap-puzzle': { href: '/gaming' },
  '/gaming/tictactoe': { href: '/gaming' },
  '/gaming': { href: '/' },
  '/profile': { href: '' },
  '/messages': { href: '' },
  '/rental': { href: '/' },
  '/phones': { href: '/' },
  '/lifestyle': { href: '' },
};

export function BackButton({ className }: { className?: string }) {
  const router = useRouter();
  const pathname = usePathname();

  const segments = pathname.split('/');
  const isLocalePrefixed = ['en', 'sw', 'fr'].includes(segments[1]);
  const normalizedPath = isLocalePrefixed 
    ? '/' + segments.slice(2).join('/')
    : pathname;

  const matchKey = Object.keys(BACK_BUTTON_CONFIG)
    .sort((a, b) => b.length - a.length)
    .find(key => normalizedPath.startsWith(key) && normalizedPath !== '/');

  const config = matchKey ? BACK_BUTTON_CONFIG[matchKey] : { href: '' };

  const handleBack = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (config.confirmMessage) {
      const confirmed = window.confirm(config.confirmMessage);
      if (!confirmed) return;
    }

    if (config.href) {
      router.push(config.href);
    } else {
      router.back();
    }
  };

  return (
    <button
      type="button"
      onClick={handleBack}
      className={cn(
        "flex items-center justify-center transition-all text-muted-foreground hover:text-primary group",
        className
      )}
    >
      <div className="h-10 w-10 rounded-full bg-muted/20 flex items-center justify-center transition-colors group-hover:bg-primary/10 group-hover:text-primary">
        <ChevronLeft className="h-6 w-6" />
      </div>
    </button>
  );
}
