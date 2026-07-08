import { SkeletonLoader } from "@/components/SkeletonLoader";

/**
 * @fileOverview Route-level Loading Skeleton for the Marketplace Segment.
 * Matches the layout of MarketHub to eliminate Cumulative Layout Shift (CLS).
 */
export default function Loading() {
  return (
    <div className="container py-8 space-y-12 animate-in fade-in duration-500">
      {/* Ticker Skeleton */}
      <div className="h-10 -mx-4 w-[calc(100%+2rem)] bg-muted/10 animate-pulse border-y" />

      {/* Hero Widgets Skeleton */}
      <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
        <div className="h-48 rounded-[3rem] bg-muted/20 animate-pulse border-4 border-muted/5" />
        <div className="h-48 rounded-[3rem] bg-muted/20 animate-pulse border-4 border-muted/5" />
      </div>

      {/* Main Feed Header Skeleton */}
      <section className="space-y-8">
          <div className="h-8 w-64 bg-muted/20 rounded-xl animate-pulse ml-2" />
          
          {/* Feed Grid Skeleton */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {[...Array(6)].map((_, i) => (
                  <div key={i} className="aspect-square w-full rounded-[2.5rem] bg-muted/10 animate-pulse border-2 border-muted/5" />
              ))}
          </div>
      </section>
    </div>
  );
}
