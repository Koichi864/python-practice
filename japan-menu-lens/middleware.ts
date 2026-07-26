import { NextRequest, NextResponse } from 'next/server';

const locales = ['en', 'ja', 'es', 'zh-CN', 'ko'];
const defaultLocale = 'en';

function getLocale(request: NextRequest): string {
  const acceptLanguage = request.headers.get('accept-language');
  if (acceptLanguage) {
    for (const part of acceptLanguage.split(',')) {
      const lang = part.split(';')[0].trim().split('-')[0].toLowerCase();
      if (lang === 'zh') {
        const full = part.split(';')[0].trim();
        if (locales.includes(full)) return full;
      }
      const match = locales.find((l) => l.toLowerCase() === lang);
      if (match) return match;
    }
  }
  return defaultLocale;
}

export function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  const pathnameHasLocale = locales.some(
    (locale) => pathname.startsWith(`/${locale}/`) || pathname === `/${locale}`
  );

  if (pathnameHasLocale) return NextResponse.next();

  const locale = getLocale(request);
  return NextResponse.redirect(new URL(`/${locale}${pathname}`, request.url));
}

export const config = {
  matcher: ['/((?!api|_next|_vercel|.*\\..*).*)'],
};
