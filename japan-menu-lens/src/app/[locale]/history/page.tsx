'use client';

import { useTranslations } from 'next-intl';
import Header from '@/components/layout/Header';
import HistoryList from '@/components/history/HistoryList';

export default function HistoryPage() {
  const t = useTranslations('history');

  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-1 max-w-2xl mx-auto w-full px-4 py-6 space-y-4">
        <h1 className="text-xl font-bold text-gray-900 dark:text-white">{t('title')}</h1>
        <HistoryList />
      </main>
    </div>
  );
}
