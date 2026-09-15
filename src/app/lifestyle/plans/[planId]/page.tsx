'use client';

import React, { use } from 'react';
import { PlanView } from './PlanView';
import { Suspense } from 'react';
import { Loader2 } from 'lucide-react';

/**
 * @fileOverview High-Fidelity Strategic Plan Node (Server Entry).
 */

export async function generateStaticParams() {
  return [{ planId: 'default' }];
}

interface PlanDetailPageProps {
    params: Promise<{ planId: string }>;
}

export default function Page({ params }: PlanDetailPageProps) {
    const { planId } = use(params);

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
