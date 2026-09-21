import createMiddleware from 'next-intl/middleware';
import {routing} from './i18n/routing';

/**
 * @fileOverview Localization Middleware Node.
 * Manages locale-based redirection and path normalization.
 */
export default createMiddleware(routing);

export const config = {
  // Matcher protocol: Handle root and prefixed paths
  matcher: [
    '/',
    '/(en|fr|sw)/:path*',
    '/((?!_next|_vercel|.*\\..*).*)'
  ]
};
