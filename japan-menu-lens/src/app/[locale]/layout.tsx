import type { Metadata, Viewport } from 'next';
import { Geist } from 'next/font/google';
import { NextIntlClientProvider } from 'next-intl';
import { routing } from '@/i18n/routing';
import '@/app/globals.css';

import en from '../../../messages/en.json';
import ja from '../../../messages/ja.json';
import es from '../../../messages/es.json';
import zhCN from '../../../messages/zh-CN.json';
import ko from '../../../messages/ko.json';

type Messages = typeof en;
const messageMap: Record<string, Messages> = { en, ja, es, 'zh-CN': zhCN, ko };

const geist = Geist({ subsets: ['latin'], variable: '--font-geist' });

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const msgs = messageMap[locale] ?? messageMap.en;
  return {
    title: msgs.app.name,
    description: msgs.app.description,
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const messages = messageMap[locale] ?? messageMap.en;

  return (
    <html lang={locale} className={geist.variable}>
      <body className="min-h-screen bg-gray-50 dark:bg-slate-900 text-gray-900 dark:text-slate-100 antialiased">
        <NextIntlClientProvider
          locale={locale}
          messages={messages}
          now={new Date()}
          timeZone={Intl.DateTimeFormat().resolvedOptions().timeZone}
          formats={{}}
        >
          {children}
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
