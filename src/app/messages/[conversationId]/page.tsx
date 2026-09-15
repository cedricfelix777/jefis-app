import React, { Suspense } from 'react';
import { ConversationView } from './ConversationView';
import { Loader2 } from 'lucide-react';

/**
 * @fileOverview High-Fidelity Signal Page (Server Node for Static Export).
 * COMPLIANCE: Next.js 15 requires generateStaticParams for output: 'export'.
 * Refactored to Server Component to handle static parameter generation.
 */

export async function generateStaticParams() {
  // Mobile Deployment Protocol: Define fallback coordinate for static export
  return [{ conversationId: 'lobby' }];
}

export default async function Page({ params }: { params: Promise<{ conversationId: string }> }) {
    const { conversationId } = await params;

    return (
        <Suspense fallback={
            <div className="fixed inset-0 flex flex-col items-center justify-center bg-background">
                <Loader2 className="h-10 w-10 animate-spin text-primary opacity-20" />
                <p className="text-[10px] font-black uppercase tracking-[0.4em] mt-4 opacity-40">Syncing Signal Hub</p>
            </div>
        }>
            <ConversationView conversationId={conversationId} />
        </Suspense>
    );
}
