'use client';

import { useUser } from '@/firebase';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect } from 'react';

/**
 * @fileOverview High-Fidelity Client-Side Route Protection.
 * Essential for Static Export environments where middleware.ts does not run at runtime.
 */

const PROTECTED_ROUTES = ['/publish', '/messages', '/profile/edit', '/lifestyle', '/onboarding', '/admin'];

export function AuthRouteGuard({ children }: { children: React.ReactNode }) {
    const { user, isUserLoading } = useUser();
    const pathname = usePathname();
    const router = useRouter();

    useEffect(() => {
        if (isUserLoading) return;

        // 1. Normalize path to strip locale (e.g. /sw/messages -> /messages)
        const segments = pathname.split('/').filter(Boolean);
        const hasLocale = ['en', 'sw', 'fr'].includes(segments[0]);
        const cleanPath = hasLocale ? '/' + segments.slice(1).join('/') : pathname;

        const isProtected = PROTECTED_ROUTES.some(route => 
            cleanPath === route || cleanPath.startsWith(`${route}/`)
        );

        // 2. Client-Side Redirect Node
        if (isProtected && !user) {
            const loginUrl = new URL('/login', window.location.origin);
            loginUrl.searchParams.set('from', pathname);
            router.replace(loginUrl.pathname + loginUrl.search);
        }
    }, [user, isUserLoading, pathname, router]);

    return <>{children}</>;
}
