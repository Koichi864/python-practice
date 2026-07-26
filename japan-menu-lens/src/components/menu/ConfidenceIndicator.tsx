import { useTranslations } from 'next-intl';
import type { ConfidenceLevel } from '@/types/menu';
import { CheckCircle, AlertCircle, XCircle } from 'lucide-react';

interface Props {
  level: ConfidenceLevel;
  className?: string;
}

export default function ConfidenceIndicator({ level, className = '' }: Props) {
  const t = useTranslations('result.confidence');

  const config = {
    high: {
      label: t('high'),
      Icon: CheckCircle,
      cls: 'bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-400 border-green-300 dark:border-green-700',
    },
    medium: {
      label: t('medium'),
      Icon: AlertCircle,
      cls: 'bg-yellow-100 dark:bg-yellow-900/40 text-yellow-700 dark:text-yellow-400 border-yellow-300 dark:border-yellow-700',
    },
    low: {
      label: t('low'),
      Icon: XCircle,
      cls: 'bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-400 border-red-300 dark:border-red-700',
    },
  } as const;

  const { label, Icon, cls } = config[level];

  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium border ${cls} ${className}`}
      aria-label={`Confidence: ${label}`}
    >
      <Icon size={12} aria-hidden="true" />
      {label}
    </span>
  );
}
