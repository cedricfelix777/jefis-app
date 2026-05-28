'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';

export function ShortcutProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { toast } = useToast();

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // Don't trigger shortcuts if the user is typing in an input or textarea
      const target = event.target as HTMLElement;
      if (
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.isContentEditable
      ) {
        return;
      }

      const key = event.key.toLowerCase();

      const shortcuts: Record<string, { path: string; label: string }> = {
        h: { path: '/', label: 'Market' },
        r: { path: '/reels', label: 'Reels' },
        p: { path: '/publish', label: 'Publish' },
        s: { path: '/socialize', label: 'Socialize' },
        m: { path: '/messages', label: 'Messages' },
        a: { path: '/chatbot', label: 'AI Assistant' },
      };

      if (key === '/') {
        event.preventDefault();
        const searchInput = document.querySelector('input[name="search"]') as HTMLInputElement;
        if (searchInput) {
          searchInput.focus();
        }
      } else if (shortcuts[key]) {
        event.preventDefault();
        router.push(shortcuts[key].path);
        toast({
          title: `Navigation: ${shortcuts[key].label}`,
          description: `Keyboard shortcut "${key.toUpperCase()}" activated.`,
          duration: 2000,
        });
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [router, toast]);

  return <>{children}</>;
}
