'use client';

import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { Camera, Image as ImageIcon, Sparkles, History, AlertTriangle } from 'lucide-react';
import Header from '@/components/layout/Header';
import DisclaimerBanner from '@/components/safety/DisclaimerBanner';

export default function HomePage() {
  const t = useTranslations();

  return (
    <div className="flex flex-col min-h-screen">
      <Header />

      <main className="flex-1 max-w-2xl mx-auto w-full px-4 py-6 space-y-6">
        {/* Hero */}
        <section className="text-center space-y-2 pt-4">
          <div className="text-5xl mb-2" aria-hidden="true">🍱</div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            {t('app.name')}
          </h1>
          <p className="text-gray-500 dark:text-gray-400 text-base leading-relaxed">
            {t('app.tagline')}
          </p>
        </section>

        {/* Safety notice */}
        <div className="bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-xl p-4 flex gap-3">
          <AlertTriangle size={18} className="text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <p className="text-sm font-semibold text-amber-800 dark:text-amber-200">
              {t('home.safetyNotice')}
            </p>
            <p className="text-xs text-amber-700 dark:text-amber-300 mt-1 leading-relaxed">
              {t('home.safetyNoticeText')}
            </p>
          </div>
        </div>

        {/* Main action buttons */}
        <section className="space-y-3" aria-label="Actions">
          <Link
            href="./analyze?mode=camera"
            className="flex items-center gap-4 w-full p-4 rounded-2xl bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 min-h-[64px]"
          >
            <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
              <Camera size={22} aria-hidden="true" />
            </div>
            <div className="text-left">
              <p className="font-bold text-base">{t('home.cameraButton')}</p>
              <p className="text-xs opacity-80 mt-0.5">Open camera</p>
            </div>
          </Link>

          <Link
            href="./analyze"
            className="flex items-center gap-4 w-full p-4 rounded-2xl bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 text-gray-900 dark:text-white hover:border-blue-400 dark:hover:border-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/20 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 min-h-[64px]"
          >
            <div className="w-10 h-10 rounded-xl bg-gray-100 dark:bg-slate-700 flex items-center justify-center shrink-0">
              <ImageIcon size={22} className="text-gray-600 dark:text-gray-300" aria-hidden="true" />
            </div>
            <div className="text-left">
              <p className="font-bold text-base">{t('home.uploadButton')}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">JPEG, PNG, WebP</p>
            </div>
          </Link>

          <Link
            href="./analyze?mode=sample"
            className="flex items-center gap-4 w-full p-4 rounded-2xl bg-purple-50 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800 text-purple-900 dark:text-purple-100 hover:bg-purple-100 dark:hover:bg-purple-950/50 transition-colors focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 min-h-[64px]"
          >
            <div className="w-10 h-10 rounded-xl bg-purple-100 dark:bg-purple-900/40 flex items-center justify-center shrink-0">
              <Sparkles size={22} className="text-purple-600 dark:text-purple-400" aria-hidden="true" />
            </div>
            <div className="text-left">
              <p className="font-bold text-base">{t('home.sampleButton')}</p>
              <p className="text-xs text-purple-600 dark:text-purple-400 mt-0.5">No photo needed</p>
            </div>
          </Link>
        </section>

        {/* Quick links */}
        <section className="flex gap-3">
          <Link
            href="./history"
            className="flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl border border-gray-200 dark:border-slate-700 text-sm text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors min-h-[44px] focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <History size={15} aria-hidden="true" />
            {t('home.historyLink')}
          </Link>
          <Link
            href="./settings"
            className="flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl border border-gray-200 dark:border-slate-700 text-sm text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors min-h-[44px] focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {t('home.dietarySettings')}
          </Link>
        </section>

        <DisclaimerBanner />
      </main>
    </div>
  );
}
