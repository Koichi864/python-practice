'use client';

import { useTranslations } from 'next-intl';
import Header from '@/components/layout/Header';

export default function PrivacyPage() {
  const t = useTranslations('privacy');
  const tDisclaimer = useTranslations('disclaimer');

  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-1 max-w-2xl mx-auto w-full px-4 py-6 space-y-6">
        <h1 className="text-xl font-bold text-gray-900 dark:text-white">{t('title')}</h1>

        <div className="space-y-4">
          {[
            { title: t('imageHandling'), body: t('imageHandlingText') },
            { title: 'EXIF / Location Data', body: t('exifRemoval') },
            { title: 'Local Storage', body: t('localData') },
            { title: 'Personal Data', body: t('noPersonalData') },
            { title: 'Photography', body: t('photographyWarning') },
            { title: tDisclaimer('title'), body: tDisclaimer('text') },
          ].map(({ title, body }) => (
            <section
              key={title}
              className="rounded-xl border border-gray-200 dark:border-slate-700 p-4 space-y-2"
            >
              <h2 className="text-sm font-semibold text-gray-900 dark:text-white">{title}</h2>
              <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">{body}</p>
            </section>
          ))}
        </div>
      </main>
    </div>
  );
}
