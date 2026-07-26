import { useTranslations } from 'next-intl';
import type { DietaryStatus } from '@/types/menu';
import { CheckCircle2, XCircle, HelpCircle } from 'lucide-react';

interface Props {
  label: string;
  status: DietaryStatus;
}

export default function DietaryBadge({ label, status }: Props) {
  const t = useTranslations('result.dietaryStatus');

  const config: Record<DietaryStatus, { cls: string; Icon: React.ElementType; symbol: string }> = {
    'likely-compatible': {
      cls: 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300 border-green-300 dark:border-green-700',
      Icon: CheckCircle2,
      symbol: '✓',
    },
    'likely-incompatible': {
      cls: 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300 border-red-300 dark:border-red-700',
      Icon: XCircle,
      symbol: '✗',
    },
    uncertain: {
      cls: 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-300 border-yellow-300 dark:border-yellow-700',
      Icon: HelpCircle,
      symbol: '?',
    },
    unknown: {
      cls: 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-gray-300 dark:border-gray-600',
      Icon: HelpCircle,
      symbol: '?',
    },
  };

  const { cls, Icon, symbol } = config[status];
  const statusLabel = t(status);

  return (
    <div
      className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs ${cls}`}
      aria-label={`${label}: ${statusLabel}`}
    >
      <Icon size={13} aria-hidden="true" />
      <span className="font-medium">{label}</span>
      <span className="opacity-75 text-[10px]">({symbol})</span>
    </div>
  );
}
