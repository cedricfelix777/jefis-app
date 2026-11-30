"use client";

/**
 * @fileOverview High-Fidelity Centralized Navigation Node.
 * Standardized proxy using next-intl utilities to ensure routing stability.
 */
import {Link as IntlLink, redirect as intlRedirect, usePathname as useIntlPathname, useRouter as useIntlRouter} from './i18n/routing';

export const Link = IntlLink;
export const redirect = intlRedirect;
export const usePathname = useIntlPathname;
export const useRouter = useIntlRouter;
