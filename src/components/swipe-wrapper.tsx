
'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useState, useRef, type TouchEvent } from 'react';
import { cn } from '@/lib/utils';

interface SwipeWrapperProps {
  children: React.ReactNode;
}

const SWIPE_THRESHOLD = 50; // Minimum pixels for a swipe to be registered

const pageOrder = ['/', '/reels', '/publish', '/messages'];

export function SwipeWrapper({ children }: SwipeWrapperProps) {
  const router = useRouter();
  const pathname = usePathname();
  const touchStart = useRef<number | null>(null);
  const touchEnd = useRef<number | null>(null);
  const [swipeOffset, setSwipeOffset] = useState(0);

  const isSwipeablePage = pageOrder.includes(pathname);

  const handleTouchStart = (e: TouchEvent) => {
    if (!isSwipeablePage) return;
    touchEnd.current = null; // Reset on new touch
    touchStart.current = e.targetTouches[0].clientX;
  };

  const handleTouchMove = (e: TouchEvent) => {
    if (!isSwipeablePage || touchStart.current === null) return;
    const currentTouch = e.targetTouches[0].clientX;
    const diff = touchStart.current - currentTouch;
    setSwipeOffset(-diff);
    touchEnd.current = currentTouch;
  };

  const handleTouchEnd = () => {
    if (!isSwipeablePage || touchStart.current === null || touchEnd.current === null) {
      setSwipeOffset(0);
      return;
    }

    const diff = touchStart.current - touchEnd.current;

    if (Math.abs(diff) > SWIPE_THRESHOLD) {
      const currentIndex = pageOrder.indexOf(pathname);
      
      if (diff > 0) { // Swiped left
        const nextIndex = Math.min(currentIndex + 1, pageOrder.length - 1);
        if (nextIndex !== currentIndex) {
          router.push(pageOrder[nextIndex]);
        }
      } else { // Swiped right
        const prevIndex = Math.max(currentIndex - 1, 0);
        if (prevIndex !== currentIndex) {
            router.push(pageOrder[prevIndex]);
        }
      }
    }

    // Reset after swipe action is determined
    setSwipeOffset(0);
    touchStart.current = null;
    touchEnd.current = null;
  };

  return (
    <div
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      className="h-full w-full"
      style={{
        transform: `translateX(${swipeOffset}px)`,
        transition: touchStart.current !== null ? 'none' : 'transform 0.3s ease-out',
      }}
    >
      {children}
    </div>
  );
}
