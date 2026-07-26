'use client';

import { useState, useCallback } from 'react';
import { useTranslations } from 'next-intl';
import type { VerificationQuestion } from '@/types/menu';
import { X, Copy, Check, Volume2, Maximize2 } from 'lucide-react';

interface Props {
  questions: VerificationQuestion[];
  dishName: string;
  onClose: () => void;
}

export default function StaffCommunicationCard({ questions, dishName, onClose }: Props) {
  const t = useTranslations('staffCard');
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const handleCopy = useCallback(async (text: string, idx: number) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIdx(idx);
      setTimeout(() => setCopiedIdx(null), 2000);
    } catch {
      // Clipboard not available
    }
  }, []);

  const handleSpeak = useCallback((text: string) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'ja-JP';
    utterance.rate = 0.85;
    window.speechSynthesis.speak(utterance);
  }, []);

  const containerCls = isFullscreen
    ? 'fixed inset-0 z-50 bg-white dark:bg-slate-900 overflow-auto'
    : 'fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 p-4';

  return (
    <div className={containerCls} role="dialog" aria-modal="true" aria-label={t('title')}>
      <div className={`bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-2xl w-full sm:max-w-lg max-h-[90vh] overflow-auto ${isFullscreen ? 'rounded-none max-h-full h-full sm:max-w-none' : ''}`}>
        {/* Header */}
        <div className="sticky top-0 bg-white dark:bg-slate-900 border-b border-gray-200 dark:border-slate-700 px-4 py-3 flex items-center justify-between">
          <div>
            <h2 className="font-bold text-gray-900 dark:text-white text-base">{t('title')}</h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">{dishName}</p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setIsFullscreen(!isFullscreen)}
              className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-slate-800 min-w-[44px] min-h-[44px] flex items-center justify-center focus:outline-none focus:ring-2 focus:ring-blue-500"
              aria-label={t('fullscreenButton')}
            >
              <Maximize2 size={18} aria-hidden="true" />
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-slate-800 min-w-[44px] min-h-[44px] flex items-center justify-center focus:outline-none focus:ring-2 focus:ring-blue-500"
              aria-label="Close"
            >
              <X size={18} aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Instruction banner */}
        <div className="mx-4 mt-4 p-3 bg-blue-50 dark:bg-blue-950 rounded-xl border border-blue-200 dark:border-blue-800">
          <p className="text-sm text-blue-800 dark:text-blue-200 text-center font-medium">
            {t('subtitle')}
          </p>
        </div>

        {/* Questions */}
        <div className="p-4 space-y-4">
          {questions.map((q, i) => (
            <div
              key={i}
              className="rounded-2xl border border-gray-200 dark:border-slate-700 overflow-hidden"
            >
              {/* Japanese text — large for showing to staff */}
              <div className="p-4 bg-gray-50 dark:bg-slate-800">
                <p
                  className="text-2xl font-bold text-gray-900 dark:text-white leading-relaxed"
                  lang="ja"
                  style={{ wordBreak: 'keep-all' }}
                >
                  {q.japanese}
                </p>
              </div>

              {/* Translation */}
              <div className="px-4 py-2 bg-white dark:bg-slate-900 border-t border-gray-100 dark:border-slate-700">
                <p className="text-sm text-gray-600 dark:text-gray-400 italic">{q.translation}</p>
              </div>

              {/* Actions */}
              <div className="px-4 py-2 border-t border-gray-100 dark:border-slate-700 flex gap-2">
                <button
                  onClick={() => handleSpeak(q.japanese)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 hover:bg-blue-200 dark:hover:bg-blue-900/60 min-h-[44px] focus:outline-none focus:ring-2 focus:ring-blue-500"
                  aria-label={`${t('speakButton')}: ${q.japanese}`}
                >
                  <Volume2 size={14} aria-hidden="true" />
                  {t('speakButton')}
                </button>
                <button
                  onClick={() => handleCopy(q.japanese, i)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-slate-700 min-h-[44px] focus:outline-none focus:ring-2 focus:ring-blue-500"
                  aria-label={t('copyButton')}
                >
                  {copiedIdx === i ? (
                    <>
                      <Check size={14} aria-hidden="true" className="text-green-600" />
                      {t('copied')}
                    </>
                  ) : (
                    <>
                      <Copy size={14} aria-hidden="true" />
                      {t('copyButton')}
                    </>
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Backdrop click to close (non-fullscreen only) */}
      {!isFullscreen && (
        <div className="absolute inset-0 -z-10" onClick={onClose} aria-hidden="true" />
      )}
    </div>
  );
}
