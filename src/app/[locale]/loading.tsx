import { SkeletonLoader } from "@/components/SkeletonLoader";

/**
 * @fileOverview Route-level Loading Skeleton for the Marketplace Segment.
 * Matches the updated high-density grid layout to eliminate Cumulative Layout Shift (CLS).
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
          
          {/* High-Density Feed Grid Skeleton */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-2 sm:gap-4">
              {[...Array(10)].map((_, i) => (
                  <div key={i} className="aspect-[4/3] w-full rounded-[1.2rem] sm:rounded-[2.5rem] bg-muted/10 animate-pulse border-2 border-muted/5" />
              ))}
          </div>
      </section>
    </div>
  );
}