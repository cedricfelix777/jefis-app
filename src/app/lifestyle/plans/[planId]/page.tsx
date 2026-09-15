import React, { Suspense } from 'react';
import { PlanView } from './PlanView';
import { Loader2 } from 'lucide-react';

/**
 * @fileOverview High-Fidelity Strategic Plan Node (Server Entry).
 * COMPLIANCE: Next.js 15 requires generateStaticParams for dynamic routes in static export.
 */

export async function generateStaticParams() {
  return [{ planId: 'default' }];
}

interface PlanDetailPageProps {
    params: Promise<{ planId: string }>;
}

export default async function Page({ params }: PlanDetailPageProps) {
    const { planId } = await params;

    return (
        <Suspense fallback={
            <div className="h-screen flex items-center justify-center">
                <Loader2 className="animate-spin text-primary h-12 w-12" />
            </div>
        }>
            <PlanView planId={planId} />
        </Suspense>
    );
}
