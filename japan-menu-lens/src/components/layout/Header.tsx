'use client';

import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { useParams } from 'next/navigation';
import { Camera, History, Heart, Settings } from 'lucide-react';
import LanguageSwitcher from './LanguageSwitcher';

export default function Header() {
  const t = useTranslations();
  const params = useParams();
  const locale = params.locale as string;

  return (
    <header className="sticky top-0 z-40 bg-white/95 dark:bg-gray-900/95 backdrop-blur border-b border-gray-200 dark:border-gray-700">
      <div className="max-w-2xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
        <Link
          href={`/${locale}`}
          className="flex items-center gap-2 font-bold text-gray-900 dark:text-white text-sm sm:text-base shrink-0"
          aria-label={t('app.name')}
        >
          <span className="text-lg" aria-hidden="true">🍱</span>
          <span className="hidden sm:inline">{t('app.name')}</span>
          <span className="sm:hidden">Menu Lens</span>
        </Link>

        <nav aria-label="Main navigation" className="flex items-center gap-1">
          <Link
            href={`/${locale}/analyze`}
            className="p-2 rounded-lg text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 min-w-[44px] min-h-[44px] flex items-center justify-center"
            aria-label={t('nav.home')}
          >
            <Camera size={20} aria-hidden="true" />
          </Link>
          <Link
            href={`/${locale}/history`}
            className="p-2 rounded-lg text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 min-w-[44px] min-h-[44px] flex items-center justify-center"
            aria-label={t('nav.history')}
          >
            <History size={20} aria-hidden="true" />
          </Link>
          <Link
            href={`/${locale}/favorites`}
            className="p-2 rounded-lg text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 min-w-[44px] min-h-[44px] flex items-center justify-center"
            aria-label={t('nav.favorites')}
          >
            <Heart size={20} aria-hidden="true" />
          </Link>
          <Link
            href={`/${locale}/settings`}
            className="p-2 rounded-lg text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 min-w-[44px] min-h-[44px] flex items-center justify-center"
            aria-label={t('nav.settings')}
          >
            <Settings size={20} aria-hidden="true" />
          </Link>
          <LanguageSwitcher />
        </nav>
      </div>
    </header>
  );
}
