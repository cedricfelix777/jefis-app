import React, { Suspense } from 'react';
import InfoClient from "./InfoClient";
import { Loader2 } from 'lucide-react';

/**
 * @fileOverview Conversation Info Entry Node (Server).
 * Optimized for Next.js 15 Static Export.
 */

export const dynamic = "force-static";

export async function generateStaticParams() {
  // Mobile Deployment Protocol: Define fallback coordinate for build engine
  return [{ conversationId: "default" }];
}

export default async function InfoPage() {
  return (
    <Suspense fallback={
        <div className="h-screen flex items-center justify-center bg-background">
            <Loader2 className="h-10 w-10 animate-spin text-primary opacity-20" />
        </div>
    }>
        <InfoClient />
    </Suspense>
  );
}
