'use client';

import React from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { ChevronLeft } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * @fileOverview Contextual Back Button System.
 * Manages return labels and safety confirmations for focus-intensive pages.
 * HARDENED: Uses absolute paths for gaming sub-routes to ensure reliable navigation.
 */

const BACK_BUTTON_CONFIG: Record<string, { label: string; href: string; confirmMessage?: string }> = {
  '/publish/item': { label: 'Publish Hub', href: '/publish' },
  '/publish/reel': { label: 'Cancel Recording', href: '/publish' },
  '/publish/post': { label: 'Discard Post', href: '/publish' },
  '/publish/phone': { label: 'Publish', href: '/publish' },
  '/publish/car': { label: 'Publish', href: '/publish' },
  '/publish/pc': { label: 'Publish', href: '/publish' },
  '/publish/gadget': { label: 'Publish', href: '/publish' },
  '/publish/clothes': { label: 'Publish', href: '/publish' },
  '/publish/shoes': { label: 'Publish', href: '/publish' },
  '/publish/appliance': { label: 'Publish', href: '/publish' },
  '/publish/furniture': { label: 'Publish', href: '/publish' },
  '/publish/hardware': { label: 'Publish', href: '/publish' },
  '/publish/service': { label: 'Publish', href: '/publish' },
  '/publish/construction': { label: 'Publish', href: '/publish' },
  '/publish/consulting': { label: 'Publish', href: '/publish' },
  '/publish/decorative': { label: 'Publish', href: '/publish' },
  '/publish/stays-eats': { label: 'Publish', href: '/publish' },
  '/publish/event': { label: 'Publish', href: '/publish' },
  '/publish/story': { label: 'Cancel', href: '/publish' },
  '/gaming/checkers': { label: 'Back', href: '/gaming/checkers' },
  '/gaming/last-card': { label: 'Back', href: '/gaming/last-card' },
  '/gaming/circuit': { label: 'Back', href: '/gaming/circuit' },
  '/gaming/memory': { label: 'Back', href: '/gaming/memory' },
  '/gaming/swap-puzzle': { label: 'Back', href: '/gaming/swap-puzzle' },
  '/gaming/tictactoe': { label: 'Back', href: '/gaming/tictactoe' },
  '/gaming': { label: 'Hub', href: '/', confirmMessage: 'Return to the Marketplace?' },
  '/profile/': { label: 'Back', href: '' },
  '/messages/': { label: 'Messages', href: '' },
  '/rental/': { label: 'Market', href: '' },
  '/phones/': { label: 'Market', href: '' },
  '/lifestyle/': { label: 'Lifestyle', href: '' },
};

export function BackButton({ className }: { className?: string }) {
  const router = useRouter();
  const pathname = usePathname();

  // Find matching config using "starts with" logic
  // Specifically ordered to find more specific sub-routes first
  const matchKey = Object.keys(BACK_BUTTON_CONFIG).sort((a, b) => b.length - a.length).find(key => 
    pathname.startsWith(key) && pathname !== '/'
  );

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