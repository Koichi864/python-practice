'use client';

import { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { Trash2, AlertTriangle } from 'lucide-react';
import type { HistoryItem } from '@/types/menu';
import { getHistory, deleteHistoryItem, clearHistory } from '@/lib/storage/history';

interface Props {
  onSelectItem?: (item: HistoryItem) => void;
}

export default function HistoryList({ onSelectItem }: Props) {
  const t = useTranslations('history');
  const params = useParams();
  const locale = params.locale as string;
  const [items, setItems] = useState<HistoryItem[]>([]);
  const [confirmClear, setConfirmClear] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setItems(getHistory());
  }, []);

  function handleDelete(id: string) {
    deleteHistoryItem(id);
    setItems(getHistory());
  }

  function handleClearAll() {
    if (!confirmClear) {
      setConfirmClear(true);
      return;
    }
    clearHistory();
    setItems([]);
    setConfirmClear(false);
  }

  if (items.length === 0) {
    return (
      <div className="text-center py-16 text-gray-400 dark:text-gray-500">
        <p className="text-base">{t('empty')}</p>
        <Link
          href={`/${locale}/analyze`}
          className="mt-4 inline-block text-sm text-blue-600 dark:text-blue-400 hover:underline"
        >
          Analyze your first menu →
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex justify-between items-center">
        <p className="text-xs text-gray-500 dark:text-gray-400">{t('storageNotice')}</p>
        <button
          onClick={handleClearAll}
          className="text-xs text-red-600 dark:text-red-400 hover:underline flex items-center gap-1 min-h-[44px] px-2 focus:outline-none focus:ring-2 focus:ring-red-500 rounded"
        >
          {confirmClear ? (
            <span className="font-medium">{t('confirmDeleteAll')}</span>
          ) : (
            <>
              <Trash2 size={12} aria-hidden="true" /> {t('deleteAll')}
            </>
          )}
        </button>
      </div>

      {items.map((item) => {
        const date = new Date(item.createdAt).toLocaleDateString(locale, {
          month: 'short',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        });

        return (
          <div
            key={item.id}
            className="flex items-center gap-3 p-3 rounded-2xl bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700"
          >
            {item.thumbnailUrl && (
              <div className="w-14 h-14 rounded-xl overflow-hidden bg-gray-100 dark:bg-slate-700 shrink-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.thumbnailUrl}
                  alt="Menu thumbnail"
                  className="w-full h-full object-cover"
                />
              </div>
            )}
            <button
              className="flex-1 text-left min-w-0 focus:outline-none focus:ring-2 focus:ring-blue-500 rounded"
              onClick={() => onSelectItem?.(item)}
              aria-label={`View analysis from ${date}`}
            >
              <p className="font-medium text-sm text-gray-900 dark:text-white truncate">
                {item.menuItems.map((m) => m.translatedName).join(', ')}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{date}</p>
              <p className="text-xs text-gray-400 dark:text-gray-500">
                {item.menuItems.length} {item.menuItems.length === 1 ? 'dish' : 'dishes'}
              </p>
            </button>
            <button
              onClick={() => handleDelete(item.id)}
              className="p-2 rounded-lg text-gray-400 dark:text-gray-500 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/20 min-w-[44px] min-h-[44px] flex items-center justify-center transition-colors focus:outline-none focus:ring-2 focus:ring-red-500"
              aria-label={`${t('delete')} this item`}
            >
              <Trash2 size={16} aria-hidden="true" />
            </button>
          </div>
        );
      })}

      <p className="text-xs text-gray-400 dark:text-gray-500 text-center pb-2">
        <AlertTriangle size={11} className="inline mr-1" aria-hidden="true" />
        {t('retentionNotice')}
      </p>
    </div>
  );
}
