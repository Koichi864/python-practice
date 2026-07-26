'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Loader2 } from 'lucide-react';

const STEPS_ORDER = ['validating', 'reading', 'analyzing', 'checkingDietary', 'translating'] as const;
type Step = (typeof STEPS_ORDER)[number];

interface Props {
  onCancel?: () => void;
}

export default function AnalysisProgress({ onCancel }: Props) {
  const t = useTranslations('analysis');
  const params = useParams();
  const locale = params.locale as string;

  const [currentStep, setCurrentStep] = useState(0);

  useEffect(() => {
    const timings = [400, 1200, 2200, 3200, 4000];
    const timers = timings.map((delay, idx) =>
      window.setTimeout(() => setCurrentStep(idx), delay)
    );
    return () => timers.forEach(clearTimeout);
  }, []);

  const stepKey = STEPS_ORDER[Math.min(currentStep, STEPS_ORDER.length - 1)] as Step;

  return (
    <div
      className="flex flex-col items-center justify-center min-h-[60vh] gap-8 p-8"
      role="status"
      aria-live="polite"
      aria-label="Analyzing menu"
    >
      {/* Spinner */}
      <div className="relative">
        <div className="w-20 h-20 rounded-full bg-blue-100 dark:bg-blue-900/40 flex items-center justify-center">
          <Loader2 size={36} className="text-blue-600 dark:text-blue-400 animate-spin" aria-hidden="true" />
        </div>
      </div>

      {/* Step indicator */}
      <div className="text-center space-y-2">
        <p className="text-lg font-semibold text-gray-900 dark:text-white">
          {t(`steps.${stepKey}`)}
        </p>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          {t('steps.translating')}
        </p>
      </div>

      {/* Progress dots */}
      <div className="flex gap-2" aria-hidden="true">
        {STEPS_ORDER.map((_, idx) => (
          <div
            key={idx}
            className={`w-2 h-2 rounded-full transition-all duration-500 ${
              idx <= currentStep
                ? 'bg-blue-600 dark:bg-blue-400 scale-110'
                : 'bg-gray-300 dark:bg-slate-600'
            }`}
          />
        ))}
      </div>

      {/* Skeleton cards */}
      <div className="w-full max-w-sm space-y-3">
        {[1, 2].map((n) => (
          <div key={n} className="rounded-2xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-4 space-y-3 animate-pulse">
            <div className="h-4 bg-gray-200 dark:bg-slate-700 rounded w-2/3" />
            <div className="h-3 bg-gray-100 dark:bg-slate-700 rounded w-1/2" />
            <div className="h-3 bg-gray-100 dark:bg-slate-700 rounded w-3/4" />
          </div>
        ))}
      </div>

      {/* Cancel */}
      <div className="flex gap-4">
        {onCancel && (
          <button
            onClick={onCancel}
            className="px-4 py-2 rounded-xl text-sm text-gray-600 dark:text-gray-400 border border-gray-300 dark:border-slate-600 hover:bg-gray-100 dark:hover:bg-slate-800 min-h-[44px] focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {t('cancel')}
          </button>
        )}
        <Link
          href={`/${locale}`}
          className="px-4 py-2 rounded-xl text-sm text-gray-600 dark:text-gray-400 border border-gray-300 dark:border-slate-600 hover:bg-gray-100 dark:hover:bg-slate-800 min-h-[44px] flex items-center focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {t('backHome')}
        </Link>
      </div>
    </div>
  );
}
