'use client';

import { useTranslations } from 'next-intl';
import Header from '@/components/layout/Header';
import FavoriteList from '@/components/favorites/FavoriteList';

export default function FavoritesPage() {
  const t = useTranslations('favorites');

  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-1 max-w-2xl mx-auto w-full px-4 py-6 space-y-4">
        <h1 className="text-xl font-bold text-gray-900 dark:text-white">{t('title')}</h1>
        <FavoriteList />
      </main>
    </div>
  );
}
