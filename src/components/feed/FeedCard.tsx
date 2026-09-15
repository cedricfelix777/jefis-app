'use client';

import React, { useCallback } from 'react';
import Image from 'next/image';
import { Link } from '@/navigation';
import { Heart, Share2 } from 'lucide-react';
import { safeCopyToClipboard } from '@/lib/utils/clipboard';
import { cn } from '@/lib/utils';
import { audioManager } from '@/lib/audio-manager';

export interface FeedItem {
  id: string;
  authorId: string;
  authorName: string;
  avatarUrl: string;
  content: string;
  imageUrl?: string;
  likesCount: number;
}

interface FeedCardProps {
  item: FeedItem;
  onLike: (id: string) => void;
}

/**
 * @fileOverview Memoized Feed Card Node.
 * Hardened with useCallback and explicit aspect ratios to achieve CLS = 0.
 */
function FeedCardComponent({ item, onLike }: FeedCardProps) {
  const handleShare = useCallback(
    async (e: React.MouseEvent) => {
      e.stopPropagation();
      audioManager.vibrate(20);
      if (typeof window !== 'undefined') {
        const shareUrl = `${window.location.origin}/post/${item.id}`;
        const success = await safeCopyToClipboard(shareUrl);
        if (success) {
            audioManager.playSFX('pop');
        }
      }
    },
    [item.id]
  );

  const handleLikeClick = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      audioManager.vibrate(40);
      onLike(item.id);
    },
    [item.id, onLike]
  );

  return (
    <div className="bg-card rounded-[2.5rem] p-6 shadow-xl border border-muted/20 group animate-in fade-in duration-500">
      <div className="flex items-center gap-4">
        <Link
          href={`/profile/${item.authorId}`}
          prefetch={false}
          onClick={(e) => e.stopPropagation()}
          className="relative h-12 w-12 overflow-hidden rounded-[1.5rem] ring-2 ring-primary/20 group-hover:ring-primary transition-all"
        >
          <Image 
            src={item.avatarUrl} 
            alt={item.authorName} 
            fill 
            className="object-cover" 
            unoptimized 
          />
        </Link>
        <Link
          href={`/profile/${item.authorId}`}
          prefetch={false}
          onClick={(e) => e.stopPropagation()}
          className="font-black italic uppercase tracking-tighter text-base hover:text-primary transition-colors"
        >
          {item.authorName}
        </Link>
      </div>

      <p className="mt-4 text-sm font-medium italic text-muted-foreground leading-relaxed">
        "{item.content}"
      </p>
      
      {item.imageUrl && (
        <div className="relative mt-4 aspect-video w-full overflow-hidden rounded-[1.8rem] bg-muted/10 border-2 border-primary/5">
          <Image
            src={item.imageUrl}
            alt="Feed attachment"
            fill
            sizes="(max-width: 768px) 100vw, 600px"
            className="object-cover transition-transform duration-1000 group-hover:scale-105"
            unoptimized
          />
        </div>
      )}

      <div className="mt-6 flex items-center justify-between border-t border-muted/30 pt-4">
        <button
          onClick={handleLikeClick}
          className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground hover:text-primary transition-all active:scale-90"
        >
          <Heart className={cn("h-4 w-4 transition-colors", item.likesCount > 0 && "fill-primary text-primary")} />
          <span>{item.likesCount.toLocaleString()} Pulse</span>
        </button>
        <button
          onClick={handleShare}
          className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground hover:text-green-600 transition-all active:scale-90"
        >
          <Share2 className="h-4 w-4" />
          <span>Sync Node</span>
        </button>
      </div>
    </div>
  );
}

export const FeedCard = React.memo(FeedCardComponent, (prevProps, nextProps) => {
  return (
    prevProps.item.id === nextProps.item.id &&
    prevProps.item.likesCount === nextProps.item.likesCount
  );
});
