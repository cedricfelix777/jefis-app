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
  '/publish/phone': { label: 'Hub', href: '/publish' },
  '/publish/car': { label: 'Hub', href: '/publish' },
  '/publish/pc': { label: 'Hub', href: '/publish' },
  '/publish/gadget': { label: 'Hub', href: '/publish' },
  '/publish/clothes': { label: 'Hub', href: '/publish' },
  '/publish/shoes': { label: 'Hub', href: '/publish' },
  '/publish/appliance': { label: 'Hub', href: '/publish' },
  '/publish/furniture': { label: 'Hub', href: '/publish' },
  '/publish/hardware': { label: 'Hub', href: '/publish' },
  '/publish/service': { label: 'Hub', href: '/publish' },
  '/publish/construction': { label: 'Hub', href: '/publish' },
  '/publish/consulting': { label: 'Hub', href: '/publish' },
  '/publish/decorative': { label: 'Hub', href: '/publish' },
  '/publish/stays-eats': { label: 'Hub', href: '/publish' },
  '/publish/event': { label: 'Hub', href: '/publish' },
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

  const config = matchKey ? BACK_BUTTON_CONFIG[matchKey] : { label: 'Hub', href: '' };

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
        "flex items-center gap-1 transition-all text-muted-foreground hover:text-primary group",
        className
      )}
    >
      <div className="h-8 w-8 rounded-full bg-muted/20 flex items-center justify-center transition-colors group-hover:bg-primary/10 group-hover:text-primary">
        <ChevronLeft className="h-5 w-5" />
      </div>
      <span className="text-[12px] font-black uppercase italic tracking-tighter">
        {config.label}
      </span>
    </button>
  );
}
