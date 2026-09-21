import { unstable_setRequestLocale } from 'next-intl/server';
import LocalePageView from './LocalePageView';

export function generateStaticParams() {
  return [{ locale: 'en' }];
}

export default async function Page({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  unstable_setRequestLocale(locale);

  return <LocalePageView />;
}