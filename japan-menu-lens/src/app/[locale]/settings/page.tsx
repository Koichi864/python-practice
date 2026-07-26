'use client';

import { useTranslations } from 'next-intl';
import Link from 'next/link';
import Header from '@/components/layout/Header';
import DietarySettings from '@/components/settings/DietarySettings';

export default function SettingsPage() {
  const t = useTranslations('settings');
  const tPrivacy = useTranslations('privacy');

  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-1 max-w-2xl mx-auto w-full px-4 py-6 space-y-6">
        <h1 className="text-xl font-bold text-gray-900 dark:text-white">{t('title')}</h1>

        <section>
          <h2 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-3">
            {t('dietary')} / {t('allergens')}
          </h2>
          <DietarySettings />
        </section>

        <section className="rounded-xl border border-gray-200 dark:border-slate-700 overflow-hidden">
          <Link
            href="./privacy"
            className="flex items-center justify-between px-4 py-3 hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors min-h-[44px] focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-inset"
          >
            <span className="text-sm text-gray-700 dark:text-gray-300">{tPrivacy('title')}</span>
            <span className="text-gray-400" aria-hidden="true">›</span>
          </Link>
        </section>

        <section className="rounded-xl border border-gray-200 dark:border-slate-700 p-4 space-y-2">
          <h2 className="text-sm font-semibold text-gray-500 dark:text-gray-400">{t('about')}</h2>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Japan Menu Lens — AI-assisted Japanese menu translator for travelers.
          </p>
          <p className="text-xs text-gray-400 dark:text-gray-500">
            Results are AI estimates only. Always confirm with restaurant staff.
          </p>
        </section>
      </main>
    </div>
  );
}
