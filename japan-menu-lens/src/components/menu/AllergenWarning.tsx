import { useTranslations } from 'next-intl';
import type { AllergenAssessment } from '@/types/menu';
import { AlertTriangle, AlertCircle, Info } from 'lucide-react';

interface Props {
  allergens: AllergenAssessment[];
}

export default function AllergenWarning({ allergens }: Props) {
  const t = useTranslations('result.allergenLikelihood');
  const tAllergens = useTranslations('allergens');

  const relevant = allergens.filter((a) => a.likelihood !== 'unknown');
  if (relevant.length === 0) return null;

  const highRisk = relevant.filter((a) => a.likelihood === 'high');
  const mediumRisk = relevant.filter((a) => a.likelihood === 'medium');
  const lowRisk = relevant.filter((a) => a.likelihood === 'low');

  function getAllergenLabel(allergen: string): string {
    const key = allergen === 'tree-nuts' ? 'treeNuts' : allergen;
    try {
      return tAllergens(key as Parameters<typeof tAllergens>[0]);
    } catch {
      return allergen;
    }
  }

  return (
    <div className="space-y-2" aria-label="Allergen warnings">
      {highRisk.map((a) => (
        <div
          key={a.allergen}
          className="flex gap-2 p-2.5 rounded-lg bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800"
          role="alert"
        >
          <AlertTriangle size={16} className="text-red-600 dark:text-red-400 shrink-0 mt-0.5" aria-hidden="true" />
          <div className="min-w-0">
            <span className="text-xs font-semibold text-red-800 dark:text-red-200">
              {t('high')}: {getAllergenLabel(a.allergen)}
            </span>
            {a.evidence && (
              <p className="text-xs text-red-700 dark:text-red-300 mt-0.5">{a.evidence}</p>
            )}
          </div>
        </div>
      ))}

      {mediumRisk.map((a) => (
        <div
          key={a.allergen}
          className="flex gap-2 p-2.5 rounded-lg bg-orange-50 dark:bg-orange-950 border border-orange-200 dark:border-orange-800"
        >
          <AlertCircle size={16} className="text-orange-600 dark:text-orange-400 shrink-0 mt-0.5" aria-hidden="true" />
          <div className="min-w-0">
            <span className="text-xs font-semibold text-orange-800 dark:text-orange-200">
              {t('medium')}: {getAllergenLabel(a.allergen)}
            </span>
            {a.evidence && (
              <p className="text-xs text-orange-700 dark:text-orange-300 mt-0.5">{a.evidence}</p>
            )}
          </div>
        </div>
      ))}

      {lowRisk.map((a) => (
        <div
          key={a.allergen}
          className="flex gap-2 p-2.5 rounded-lg bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800"
        >
          <Info size={16} className="text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" aria-hidden="true" />
          <div className="min-w-0">
            <span className="text-xs font-semibold text-blue-800 dark:text-blue-200">
              {t('low')}: {getAllergenLabel(a.allergen)}
            </span>
            {a.evidence && (
              <p className="text-xs text-blue-700 dark:text-blue-300 mt-0.5">{a.evidence}</p>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
