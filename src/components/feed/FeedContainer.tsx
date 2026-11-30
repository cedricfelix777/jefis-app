"use client";

import React, { useState, useCallback } from 'react';
import dynamic from 'next/dynamic';
import { FeedCard, type FeedItem } from './FeedCard';
import { cn } from '@/lib/utils';
import { Loader2, Zap, LayoutGrid } from 'lucide-react';

/**
 * @fileOverview Strategic Feed Container with Dynamic Code-Splitting.
 * Deferring heavy auction nodes to optimize first-paint on mobile hardware.
 */
const LiveAuctionOverlay = dynamic(
  () => import('@/components/auction/LiveAuctionOverlay'),
  {
    ssr: false,
    loading: () => (
      <div className="h-64 w-full animate-pulse rounded-[3rem] bg-muted/10 border-4 border-dashed border-primary/10 flex flex-col items-center justify-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-primary opacity-20" />
          <p className="text-[10px] font-black uppercase tracking-[0.4em] opacity-40 italic">Syncing Auction Node</p>
      </div>
    ),
  }
);

interface FeedContainerProps {
  initialItems: FeedItem[];
}

export default function FeedContainer({ initialItems }: FeedContainerProps) {
  const [activeTab, setActiveTab] = useState<'feed' | 'auctions'>('feed');
  const [items, setItems] = useState<FeedItem[]>(initialItems);

  const handleLike = useCallback((id: string) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, likesCount: item.likesCount + 1 } : item
      )
    );
  }, []);

  return (
    <div className="space-y-10">
      {/* Strategic Toggle Node */}
      <div className="flex gap-2 p-1 bg-muted/40 rounded-[1.8rem] max-w-sm mx-auto shadow-inner">
        <button
          onClick={() => setActiveTab('feed')}
          className={cn(
            "flex-1 h-12 rounded-[1.4rem] text-[10px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2",
            activeTab === 'feed' ? "bg-primary text-white shadow-xl" : "text-muted-foreground hover:bg-muted"
          )}
        >
          <LayoutGrid className="h-3.5 w-3.5" />
          Social Feed
        </button>
        <button
          onClick={() => setActiveTab('auctions')}
          className={cn(
            "flex-1 h-12 rounded-[1.4rem] text-[10px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2",
            activeTab === 'auctions' ? "bg-primary text-white shadow-xl" : "text-muted-foreground hover:bg-muted"
          )}
        >
          <Zap className={cn("h-3.5 w-3.5", activeTab === 'auctions' && "fill-current animate-pulse")} />
          Live Auctions
        </button>
      </div>

      {activeTab === 'feed' ? (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
          {items.map((item) => (
            <FeedCard key={item.id} item={item} onLike={handleLike} />
          ))}
          {items.length === 0 && (
              <div className="py-32 text-center opacity-20 italic">
                  <LayoutGrid className="h-12 w-12 mx-auto mb-4" />
                  <p className="text-[10px] font-black uppercase tracking-widest">No social signals archived.</p>
              </div>
          )}
        </div>
      ) : (
        <div className="animate-in zoom-in-95 duration-500">
            <LiveAuctionOverlay />
        </div>
      )}
    </div>
  );
}
