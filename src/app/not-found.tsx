'use client';

import React from 'react';
import { Button } from '@/components/ui/button';
import { Compass, Home, ArrowLeft, Zap } from 'lucide-react';
import { Link, useRouter } from '@/navigation';

/**
 * @fileOverview Global Catch-All Not-Found Boundary.
 * Optimized for App Router: No longer defines <html> or <body> as it's wrapped by the root layout.
 * This handles invalid URLs without crashing the primary ecosystem map.
 */
export default function GlobalNotFound() {
  const router = useRouter();

  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center p-6 overflow-hidden">
      {/* Background FX - Neural Glow */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[800px] w-[800px] bg-primary rounded-full blur-[120px]" />
      </div>

      <div className="relative z-10 max-w-lg w-full text-center space-y-12">
        <div className="relative inline-block animate-in zoom-in duration-700">
            <div className="h-40 w-40 rounded-[3.5rem] bg-muted/20 border-4 border-primary/20 flex items-center justify-center shadow-2xl backdrop-blur-md">
                <Compass className="h-20 w-20 text-primary opacity-40 rotate-12 animate-pulse" />
            </div>
            <div className="absolute -top-4 -right-4 h-14 w-14 bg-primary rounded-2xl flex items-center justify-center shadow-xl border-4 border-background">
                <Zap className="h-6 w-6 text-white fill-current" />
            </div>
        </div>

        <div className="space-y-4">
            <h1 className="text-6xl font-black italic uppercase tracking-tighter text-primary leading-none">
                Coordinate <br/> Missing
            </h1>
            <p className="text-muted-foreground text-lg font-medium italic leading-relaxed px-4">
                &quot;Estel scanned the ecosystem archives but this specific node couldn&apos;t be located.&quot;
            </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 pt-4 max-w-sm mx-auto">
            <Button 
                variant="outline" 
                className="flex-1 rounded-2xl h-16 font-black uppercase italic tracking-widest border-primary/10 transition-all active:scale-95"
                onClick={() => router.back()}
            >
                <ArrowLeft className="mr-2 h-5 w-5" /> Previous
            </Button>
            <Button 
                className="flex-1 rounded-2xl h-16 font-black uppercase italic tracking-widest bg-primary text-white shadow-2xl shadow-primary/20 transition-all active:scale-95"
                asChild
            >
                <Link href="/" prefetch={false}>
                    <Home className="mr-2 h-5 w-5" /> Return Hub
                </Link>
            </Button>
        </div>
      </div>
    </div>
  );
}