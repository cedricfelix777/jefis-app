'use client';

import React from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { ChevronLeft } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * @fileOverview Contextual Back Button System.
 * Manages return labels and safety transitions for the Jefis Ecosystem.
 * Hardened: Locale-aware path matching ensures absolute navigation works on all nodes.
 */

const BACK_BUTTON_CONFIG: Record<string, { label: string; href: string; confirmMessage?: string }> = {
  '/publish/item': { label: 'Publish Hub', href: '/publish' },
  '/publish/reel': { label: 'Cancel', href: '/publish' },
  '/publish/post': { label: 'Discard', href: '/publish' },
  '/publish/phone': { label: 'Back', href: '/publish' },
  '/publish/car': { label: 'Back', href: '/publish' },
  '/publish/pc': { label: 'Back', href: '/publish' },
  '/publish/gadget': { label: 'Back', href: '/publish' },
  '/publish/clothes': { label: 'Back', href: '/publish' },
  '/publish/shoes': { label: 'Back', href: '/publish' },
  '/publish/appliance': { label: 'Back', href: '/publish' },
  '/publish/furniture': { label: 'Back', href: '/publish' },
  '/publish/hardware': { label: 'Back', href: '/publish' },
  '/publish/service': { label: 'Back', href: '/publish' },
  '/publish/construction': { label: 'Back', href: '/publish' },
  '/publish/consulting': { label: 'Back', href: '/publish' },
  '/publish/decorative': { label: 'Back', href: '/publish' },
  '/publish/stays-eats': { label: 'Back', href: '/publish' },
  '/publish/event': { label: 'Back', href: '/publish' },
  '/publish/story': { label: 'Cancel', href: '/publish' },
  '/gaming/checkers': { label: 'Gaming Hub', href: '/gaming' },
  '/gaming/last-card': { label: 'Gaming Hub', href: '/gaming' },
  '/gaming/circuit': { label: 'Gaming Hub', href: '/gaming' },
  '/gaming/memory': { label: 'Gaming Hub', href: '/gaming' },
  '/gaming/swap-puzzle': { label: 'Gaming Hub', href: '/gaming' },
  '/gaming/tictactoe': { label: 'Gaming Hub', href: '/gaming' },
  '/gaming': { label: 'Hub', href: '/' },
  '/profile': { label: 'Back', href: '' },
  '/messages': { label: 'Messages', href: '' },
  '/rental': { label: 'Market', href: '/' },
  '/phones': { label: 'Market', href: '/' },
  '/lifestyle': { label: 'Back', href: '' },
};

export function BackButton({ className }: { className?: string }) {
  const router = useRouter();
  const pathname = usePathname();

  // Strip locale prefix for robust path matching (e.g. /en/gaming -> /gaming)
  const segments = pathname.split('/');
  const isLocalePrefixed = ['en', 'sw', 'fr'].includes(segments[1]);
  const normalizedPath = isLocalePrefixed 
    ? '/' + segments.slice(2).join('/')
    : pathname;

  // Find matching config using "starts with" logic, prioritized by specificity
  const matchKey = Object.keys(BACK_BUTTON_CONFIG)
    .sort((a, b) => b.length - a.length)
    .find(key => normalizedPath.startsWith(key) && normalizedPath !== '/');

  const config = matchKey ? BACK_BUTTON_CONFIG[matchKey] : { label: 'Back', href: '' };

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
        "flex items-center gap-1.5 transition-all text-muted-foreground hover:text-primary group",
        className
      )}
    >
      <div className="h-8 w-8 rounded-full bg-muted/20 flex items-center justify-center transition-colors group-hover:bg-primary/10 group-hover:text-primary">
        <ChevronLeft className="h-5 w-5" />
      </div>
      <span className="text-[13px] font-black uppercase italic tracking-tighter">
        {config.label}
      </span>
    </button>
  );
}
