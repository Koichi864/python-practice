'use client';

import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { RefreshCw, RotateCw, Loader2 } from 'lucide-react';

interface Props {
  src: string;
  onRetake: () => void;
  onRotate: () => void;
  onAnalyze: () => void;
  analyzing: boolean;
}

export default function ImagePreview({ src, onRetake, onRotate, onAnalyze, analyzing }: Props) {
  const t = useTranslations('upload');

  return (
    <div className="space-y-4">
      <div className="relative rounded-2xl overflow-hidden bg-gray-100 dark:bg-slate-800 aspect-[4/3]">
        <Image
          src={src}
          alt={t('preview')}
          fill
          className="object-contain"
          sizes="(max-width: 640px) 100vw, 600px"
        />
      </div>

      <div className="flex gap-2">
        <button
          onClick={onRetake}
          disabled={analyzing}
          className="flex items-center gap-2 px-4 py-3 rounded-xl border border-gray-300 dark:border-slate-600 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-800 disabled:opacity-50 min-h-[44px] transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <RefreshCw size={15} aria-hidden="true" />
          {t('retake')}
        </button>
        <button
          onClick={onRotate}
          disabled={analyzing}
          className="flex items-center gap-2 px-4 py-3 rounded-xl border border-gray-300 dark:border-slate-600 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-800 disabled:opacity-50 min-h-[44px] transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <RotateCw size={15} aria-hidden="true" />
          {t('rotate')}
        </button>
        <button
          onClick={onAnalyze}
          disabled={analyzing}
          className="flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 active:bg-blue-800 disabled:bg-blue-400 text-white text-sm font-semibold min-h-[44px] transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
        >
          {analyzing ? (
            <>
              <Loader2 size={16} className="animate-spin" aria-hidden="true" />
              {t('analyze')}
            </>
          ) : (
            t('analyze')
          )}
        </button>
      </div>
    </div>
  );
}
