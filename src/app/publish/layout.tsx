import { NextIntlClientProvider } from 'next-intl';
import { getMessages } from 'next-intl/server';

export default async function PublishLayout({ children }: { children: React.ReactNode }) {
  const messages = await getMessages({ locale: 'en' }).catch(() => ({} as any));
  return (
    <NextIntlClientProvider messages={messages} locale="en">
      {children}
    </NextIntlClientProvider>
  );
}
