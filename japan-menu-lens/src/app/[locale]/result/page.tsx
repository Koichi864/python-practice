'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, AlertTriangle, Bot } from 'lucide-react';
import Header from '@/components/layout/Header';
import MenuItemCard from '@/components/menu/MenuItemCard';
import StaffCommunicationCard from '@/components/communication/StaffCommunicationCard';
import DisclaimerBanner from '@/components/safety/DisclaimerBanner';
import type { MenuAnalysis, MenuItem } from '@/types/menu';
import { addFavorite, isFavorite } from '@/lib/storage/favorites';

export default function ResultPage() {
  const t = useTranslations('result');
  const params = useParams();
  const router = useRouter();
  const locale = params.locale as string;

  const [analysis, setAnalysis] = useState<MenuAnalysis | null>(null);
  const [staffItem, setStaffItem] = useState<MenuItem | null>(null);
  const [favoritedIds, setFavoritedIds] = useState<Set<string>>(new Set());
  const [isMock, setIsMock] = useState(false);

  useEffect(() => {
    const raw = sessionStorage.getItem('japan-menu-lens-result');
    if (!raw) {
      router.replace(`/${locale}/analyze`);
      return;
    }
    try {
      const data: MenuAnalysis = JSON.parse(raw);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setAnalysis(data);
      setIsMock(data.id.startsWith('mock-'));
      const ids = new Set(data.menuItems.map((m) => m.id).filter((id) => isFavorite(id)));
      setFavoritedIds(ids);
    } catch {
      router.replace(`/${locale}/analyze`);
    }
  }, [locale, router]);

  function handleAddFavorite(item: MenuItem) {
    const thumbnailUrl = (analysis?.sourceImageUrl) ?? '';
    addFavorite({
      id: `fav-${item.id}-${Date.now()}`,
      savedAt: new Date().toISOString(),
      menuItem: item,
      thumbnailUrl,
      verificationQuestions: item.verificationQuestions,
    });
    setFavoritedIds((prev) => new Set([...prev, item.id]));
  }

  if (!analysis) {
    return (
      <div className="flex flex-col min-h-screen">
        <Header />
        <div className="flex-1 flex items-center justify-center">
          <div className="animate-spin w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full" aria-label="Loading" />
        </div>
      </div>
    );
  }

  const hasSevereAllergen = analysis.menuItems.some((item) =>
    item.allergenAssessment.some(
      (a) => a.likelihood === 'high' && ['buckwheat', 'peanut', 'shrimp', 'crab'].includes(a.allergen)
    )
  );

  return (
    <div className="flex flex-col min-h-screen">
      <Header />

      <main className="max-w-2xl mx-auto w-full px-4 py-6 space-y-4">
        {/* Back + title */}
        <div className="flex items-center gap-3">
          <Link
            href={`/${locale}/analyze`}
            className="p-2 -ml-2 rounded-xl text-gray-500 hover:bg-gray-100 dark:hover:bg-slate-800 min-w-[44px] min-h-[44px] flex items-center justify-center focus:outline-none focus:ring-2 focus:ring-blue-500"
            aria-label="Back"
          >
            <ArrowLeft size={20} aria-hidden="true" />
          </Link>
          <h1 className="text-xl font-bold text-gray-900 dark:text-white">{t('title')}</h1>
        </div>

        {/* Mock mode banner */}
        {isMock && (
          <div className="flex items-center gap-2 p-3 rounded-xl bg-purple-50 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-700 text-purple-700 dark:text-purple-300 text-xs">
            <Bot size={15} aria-hidden="true" />
            <span>Demo mode — showing sample data. Configure AI_API_KEY for real analysis.</span>
          </div>
        )}

        {/* Disclaimer */}
        <DisclaimerBanner variant={hasSevereAllergen ? 'severe' : 'default'} />

        {/* Overall warnings */}
        {analysis.warnings.length > 0 && (
          <div className="space-y-2">
            {analysis.warnings.map((w, i) => (
              <div
                key={i}
                className="flex gap-2 p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-xs text-amber-800 dark:text-amber-200"
                role="note"
              >
                <AlertTriangle size={14} className="shrink-0 mt-0.5" aria-hidden="true" />
                {w}
              </div>
            ))}
          </div>
        )}

        {/* Menu items */}
        {analysis.menuItems.length === 0 ? (
          <div className="text-center py-12 text-gray-500 dark:text-gray-400">
            <p>{t('noItems')}</p>
            <Link
              href={`/${locale}/analyze`}
              className="mt-4 inline-block text-sm text-blue-600 dark:text-blue-400 hover:underline"
            >
              Try again →
            </Link>
          </div>
        ) : (
          <section className="space-y-3" aria-label="Detected menu items">
            {analysis.menuItems.map((item) => (
              <MenuItemCard
                key={item.id}
                item={item}
                onAskStaff={setStaffItem}
                onAddFavorite={handleAddFavorite}
                isFavorited={favoritedIds.has(item.id)}
              />
            ))}
          </section>
        )}

        {/* OCR text */}
        {analysis.extractedText && (
          <details className="rounded-xl border border-gray-200 dark:border-slate-700 overflow-hidden">
            <summary className="px-4 py-3 text-sm font-medium text-gray-700 dark:text-gray-300 cursor-pointer hover:bg-gray-50 dark:hover:bg-slate-800">
              {t('originalText')}
            </summary>
            <div className="px-4 pb-4">
              <pre className="text-xs text-gray-600 dark:text-gray-400 whitespace-pre-wrap font-sans leading-relaxed">
                {analysis.extractedText}
              </pre>
            </div>
          </details>
        )}

        <div className="pb-8" />
      </main>

      {staffItem && (
        <StaffCommunicationCard
          questions={staffItem.verificationQuestions}
          dishName={staffItem.translatedName}
          onClose={() => setStaffItem(null)}
        />
      )}
    </div>
  );
}
