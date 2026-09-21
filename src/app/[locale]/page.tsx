import { unstable_setRequestLocale } from 'next-intl/server';
import LocalePageView from './LocalePageView';
import { routing } from '@/i18n/routing';

/**
 * @fileOverview Localized Hub Entry Node.
 * Strictly configured for Static Rendering in Next.js 15.
 */

export async function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function Page(props: { params: Promise<{ locale: string }> }) {
  const { locale } = await props.params;
  unstable_setRequestLocale(locale);

  return <LocalePageView />;
}
