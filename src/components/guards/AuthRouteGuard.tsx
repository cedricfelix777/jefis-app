"use client";

import { useUser } from '@/firebase';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect } from 'react';

/**
 * @fileOverview High-Fidelity Client-Side Route Protection.
 * Standardized for Next.js 15 Static Export.
 * Effectively replaces middleware.ts for mobile/static environments.
 */

const PROTECTED_ROUTES = ['/publish', '/messages', '/profile/edit', '/lifestyle', '/onboarding', '/admin'];

export function AuthRouteGuard({ children }: { children: React.ReactNode }) {
    const { user, isUserLoading } = useUser();
    const pathname = usePathname();
    const router = useRouter();

    useEffect(() => {
        if (isUserLoading) return;

        // 1. Normalize path to strip locale or trailing slashes
        const segments = pathname.split('/').filter(Boolean);
        const hasLocale = ['en', 'sw', 'fr'].includes(segments[0]);
        const cleanPath = hasLocale ? '/' + segments.slice(1).join('/') : '/' + segments.join('/');
        
        // Remove trailing slash for comparison
        const normalizedPath = cleanPath.endsWith('/') && cleanPath !== '/' 
            ? cleanPath.slice(0, -1) 
            : cleanPath;

        const isProtected = PROTECTED_ROUTES.some(route => 
            normalizedPath === route || normalizedPath.startsWith(`${route}/`)
        );

        // 2. Client-Side Redirection Pulse
        if (isProtected && !user) {
            console.warn(`[Jefis Security] Unauthorized access to ${normalizedPath}. Redirecting to Login.`);
            const loginUrl = new URL('/login', window.location.origin);
            loginUrl.searchParams.set('from', pathname);
            router.replace(loginUrl.pathname + loginUrl.search);
        }
    }, [user, isUserLoading, pathname, router]);

    return <>{children}</>;
}
