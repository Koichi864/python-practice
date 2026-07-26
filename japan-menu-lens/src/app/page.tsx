import { redirect } from 'next/navigation';
import { headers } from 'next/headers';

export const dynamic = 'force-dynamic';

const locales = ['en', 'ja', 'es', 'zh-CN', 'ko'];

export default async function RootPage() {
  const headersList = await headers();
  const acceptLanguage = headersList.get('accept-language') || '';

  let locale = 'en';
  for (const part of acceptLanguage.split(',')) {
    const lang = part.split(';')[0].trim().split('-')[0].toLowerCase();
    const match = locales.find((l) => l.toLowerCase() === lang);
    if (match) {
      locale = match;
      break;
    }
  }

  redirect(`/${locale}`);
}
