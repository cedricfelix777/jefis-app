'use client';

import React from 'react';
import { PT_Sans, Noto_Serif, Courier_Prime } from 'next/font/google';
import './globals.css';
import { cn } from '@/lib/utils';
import { FirebaseClientProvider } from '@/firebase';
import { ThemeProvider } from '@/components/theme-provider';
import { GlobalErrorBoundary } from '@/components/error-boundary';
import { Toaster } from '@/components/ui/toaster';
import { TopBar } from '@/components/layout/TopBar';
import { BottomNav } from '@/components/layout/BottomNav';
import { Suspense } from 'react';
import { AuthLoadingBarrier } from '@/components/auth-loading-barrier';
import { HydratedStateGuard } from '@/components/guards/HydratedStateGuard';
import DeferredBackgroundServices from '@/components/layout/DeferredBackgroundServices';
import { LazyMotion, domMax } from 'framer-motion';

/**
 * @fileOverview Absolute Root Layout & Definitive Technical Registry for Jefis.
 * Optimized for Static Navigation: The shell loads instantly while content segments 
 * are deferred to the Auth and Hydration barriers.
 * 
 * CORE FEATURE NODES & MECHANISMS:
 * 
 * 1. MARKET HUB (Home): 
 *    - Virtualized 60FPS grid with Real-time Spatial Map (RTDB).
 *    - Components: MarketplaceFeed (react-window), LiveMapPulse (RTDB).
 *    - Logic: Geohash Bounding (50km), Vector-Search Intent Redirection.
 *    - Navigation: Intent-based prefetching (prepares nodes on hover/touch).
 * 
 * 2. REELS NODE: 
 *    - Adaptive HLS Vertical Stream with Hardware Recovery (0.6 Threshold).
 *    - Components: ReelCard (HLS.js), LazyVideo (Unmounting).
 *    - Support: Cloud Transcoding (FFmpeg), RTDB Atomic Counters.
 *    - Gating: 200ms stabilization gate to prevent HLS thrashing during rapid scrolling.
 * 
 * 3. SOCIALIZE HUB: 
 *    - Ephemeral Moments & Community Identity Discovery Node.
 *    - Features: 24h Stories (TTL filter via expiresAt), 72h Chatrooms (Topic Pulse), AI-Moderated Feeds.
 *    - Components: StoriesBar (Staggered Loader), SocialPostCard (Hybrid Sync), Live Talk (SFU stages).
 *    - Logic: Atomic Follow Handshake, Gemini Safety Engine (Flash-Lite), requestIdleCallback background synchronization.
 * 
 * 4. MESSAGES NODE: 
 *    - End-to-End Encrypted P2P Transmissions.
 *    - Features: Real-time Chat, Group Nodes, WebRTC P2P Calling.
 * 
 * 5. LIFESTYLE SUITE: 
 *    - Private Deterministic Productivity Tools.
 *    - Nodes: Budget Ledger (Multi-Currency), Precision Scheduler (Lead-Time Alarms), Strategic Plans (Audit Flow).
 *    - Integration: Life-Sync bridges between tasks, notes, and budgets.
 * 
 * 6. GAMING ARENA:
 *    - Tactical Solo and Multiplayer Combat Node.
 *    - Games: Checkers (Mandatory Jumps), Last Card (Stacked Penalties), Circuit Connect (Engineering), Recall Race (Neural).
 *    - Mechanisms: Deterministic Local Compute (0ms Solo lag), RTDB Multi-seat Sync (<20ms feedback).
 */

const ptSans = PT_Sans({ subsets: ['latin'], weight: ['400', '700'], variable: '--font-sans' });
const notoSerif = Noto_Serif({ subsets: ['latin'], weight: ['400', '700'], variable: '--font-serif' });
const courierPrime = Courier_Prime({ subsets: ['latin'], weight: ['400', '700'], variable: '--font-mono' });

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className="scrollbar-hide">
      <body className={cn(
        'min-h-screen bg-background font-sans antialiased',
        ptSans.variable,
        notoSerif.variable,
        courierPrime.variable
      )}>
        <FirebaseClientProvider>
          <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
            <GlobalErrorBoundary>
              {/* LazyMotion: Defer animation logic to background chunks */}
              <LazyMotion features={domMax} strict>
                <HydratedStateGuard>
                  <DeferredBackgroundServices />
                  
                  <div className="relative flex min-h-screen flex-col overflow-hidden">
                    {/* TopBar is static - renders in <50ms */}
                    <Suspense fallback={<div className="h-16 w-full bg-background/50 border-b animate-pulse" />}>
                      <TopBar />
                    </Suspense>
                    
                    {/* Content Slot: Contains the Auth and Data barriers */}
                    <main className="flex-1 pb-24 pt-16 h-full overflow-y-auto">
                      <AuthLoadingBarrier>
                        {children}
                      </AuthLoadingBarrier>
                    </main>
                    
                    {/* BottomNav is static - renders in <50ms */}
                    <Suspense fallback={<div className="h-16 w-full bg-background/50 border-t animate-pulse fixed bottom-0" />}>
                      <BottomNav />
                    </Suspense>
                  </div>
                  <Toaster />
                </HydratedStateGuard>
              </LazyMotion>
            </GlobalErrorBoundary>
          </ThemeProvider>
        </FirebaseClientProvider>
      </body>
    </html>
  );
}
