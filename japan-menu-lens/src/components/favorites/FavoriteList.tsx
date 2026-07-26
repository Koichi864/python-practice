'use client';

import { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { Trash2, MessageSquare } from 'lucide-react';
import type { FavoriteItem } from '@/types/menu';
import { getFavorites, removeFavorite } from '@/lib/storage/favorites';
import StaffCommunicationCard from '@/components/communication/StaffCommunicationCard';

export default function FavoriteList() {
  const t = useTranslations('favorites');
  const [items, setItems] = useState<FavoriteItem[]>([]);
  const [staffCard, setStaffCard] = useState<FavoriteItem | null>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setItems(getFavorites());
  }, []);

  function handleRemove(id: string) {
    removeFavorite(id);
    setItems(getFavorites());
  }

  if (items.length === 0) {
    return (
      <div className="text-center py-16 text-gray-400 dark:text-gray-500">
        <p className="text-base">{t('empty')}</p>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-3">
        {items.map((fav) => {
          const savedDate = new Date(fav.savedAt).toLocaleDateString(undefined, {
            month: 'short',
            day: 'numeric',
          });

          return (
            <div
              key={fav.id}
              className="flex items-start gap-3 p-4 rounded-2xl bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700"
            >
              {fav.thumbnailUrl && (
                <div className="w-14 h-14 rounded-xl overflow-hidden bg-gray-100 dark:bg-slate-700 shrink-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={fav.thumbnailUrl}
                    alt={fav.menuItem.translatedName}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-sm text-gray-900 dark:text-white">
                  {fav.menuItem.translatedName}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {fav.menuItem.originalName} · {fav.menuItem.pronunciation}
                </p>
                <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">
                  {t('savedAt')} {savedDate}
                </p>
                <div className="flex gap-2 mt-2">
                  {fav.verificationQuestions.length > 0 && (
                    <button
                      onClick={() => setStaffCard(fav)}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 text-xs font-medium min-h-[44px] hover:bg-blue-200 dark:hover:bg-blue-900/60 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <MessageSquare size={13} aria-hidden="true" />
                      Ask Staff
                    </button>
                  )}
                </div>
              </div>
              <button
                onClick={() => handleRemove(fav.id)}
                className="p-2 rounded-lg text-gray-400 dark:text-gray-500 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/20 min-w-[44px] min-h-[44px] flex items-center justify-center transition-colors focus:outline-none focus:ring-2 focus:ring-red-500"
                aria-label={`${t('remove')} ${fav.menuItem.translatedName}`}
              >
                <Trash2 size={16} aria-hidden="true" />
              </button>
            </div>
          );
        })}
      </div>

      {staffCard && (
        <StaffCommunicationCard
          questions={staffCard.verificationQuestions}
          dishName={staffCard.menuItem.translatedName}
          onClose={() => setStaffCard(null)}
        />
      )}
    </>
  );
}
