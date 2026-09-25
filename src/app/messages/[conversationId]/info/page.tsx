import React, { Suspense } from 'react';
import InfoClient from "./InfoClient";
import { Loader2 } from 'lucide-react';

/**
 * @fileOverview Conversation Info Entry Node (Server).
 * Optimized for Next.js 15 Static Export.
 */

export const dynamic = "force-static";
export const dynamicParams = false;

export async function generateStaticParams() {
  // Establish fallback signal coordinates for the build engine
  return [
      { conversationId: "default" },
      { conversationId: "lobby" },
      { conversationId: "dm_chat_001" },
      { conversationId: "group_chat_001" }
  ];
}

export default async function InfoPage() {
  return (
    <Suspense fallback={
        <div className="h-screen flex items-center justify-center bg-background">
            <div className="flex flex-col items-center gap-4">
                <Loader2 className="h-10 w-10 animate-spin text-primary opacity-20" />
                <p className="text-[10px] font-black uppercase tracking-[0.4em] opacity-40">Syncing Signal Hub</p>
            </div>
        </div>
    }>
        <InfoClient />
    </Suspense>
  );
}
