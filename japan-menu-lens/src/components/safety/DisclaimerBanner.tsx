'use client';

import { useTranslations } from 'next-intl';
import { AlertTriangle, Info } from 'lucide-react';

interface DisclaimerBannerProps {
  variant?: 'default' | 'severe';
  className?: string;
}

export default function DisclaimerBanner({ variant = 'default', className = '' }: DisclaimerBannerProps) {
  const t = useTranslations('disclaimer');

  const isSevere = variant === 'severe';

  return (
    <div
      role="alert"
      aria-live="polite"
      className={`rounded-xl border p-4 ${
        isSevere
          ? 'bg-red-50 dark:bg-red-950 border-red-300 dark:border-red-700'
          : 'bg-amber-50 dark:bg-amber-950 border-amber-300 dark:border-amber-700'
      } ${className}`}
    >
      <div className="flex gap-3">
        {isSevere ? (
          <AlertTriangle
            size={20}
            className="text-red-600 dark:text-red-400 shrink-0 mt-0.5"
            aria-hidden="true"
          />
        ) : (
          <Info
            size={20}
            className="text-amber-600 dark:text-amber-400 shrink-0 mt-0.5"
            aria-hidden="true"
          />
        )}
        <div className="space-y-1.5 min-w-0">
          <p className={`font-semibold text-sm ${isSevere ? 'text-red-800 dark:text-red-200' : 'text-amber-800 dark:text-amber-200'}`}>
            {t('title')}
          </p>
          <p className={`text-xs leading-relaxed ${isSevere ? 'text-red-700 dark:text-red-300' : 'text-amber-700 dark:text-amber-300'}`}>
            {t('text')}
          </p>
          {isSevere && (
            <p className="text-xs font-medium text-red-800 dark:text-red-200">
              ⚠ {t('allergyWarning')}
            </p>
          )}
          <p className={`text-xs italic ${isSevere ? 'text-red-600 dark:text-red-400' : 'text-amber-600 dark:text-amber-400'}`}>
            {t('imagePrivacy')}
          </p>
        </div>
      </div>
    </div>
  );
}
