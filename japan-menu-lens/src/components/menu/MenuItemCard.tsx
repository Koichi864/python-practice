'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import type { MenuItem } from '@/types/menu';
import {
  ChevronDown, ChevronUp, Heart, MessageSquare, Thermometer,
  Utensils, Flame, AlertTriangle, Info
} from 'lucide-react';
import ConfidenceIndicator from './ConfidenceIndicator';
import DietaryBadge from './DietaryBadge';
import AllergenWarning from './AllergenWarning';

interface Props {
  item: MenuItem;
  onAskStaff: (item: MenuItem) => void;
  onAddFavorite: (item: MenuItem) => void;
  isFavorited?: boolean;
}

export default function MenuItemCard({ item, onAskStaff, onAddFavorite, isFavorited = false }: Props) {
  const [expanded, setExpanded] = useState(false);
  const t = useTranslations('result');
  const tDietary = useTranslations('dietary');
  const tSpice = useTranslations('result.spiceLevels');
  const tTemp = useTranslations('result.temperatures');

  const dietaryEntries = [
    { key: 'vegetarian', label: tDietary('vegetarian'), value: item.dietaryAssessment.vegetarian },
    { key: 'vegan', label: tDietary('vegan'), value: item.dietaryAssessment.vegan },
    { key: 'halal', label: tDietary('halal'), value: item.dietaryAssessment.halal },
    { key: 'noPork', label: tDietary('noPork'), value: item.dietaryAssessment.noPork },
    { key: 'noBeef', label: tDietary('noBeef'), value: item.dietaryAssessment.noBeef },
    { key: 'glutenFree', label: tDietary('noGluten'), value: item.dietaryAssessment.glutenFree },
  ] as const;

  const isLowConfidence = item.confidence === 'low';

  return (
    <article
      className={`rounded-2xl border bg-white dark:bg-slate-800 shadow-sm overflow-hidden ${
        isLowConfidence ? 'border-orange-300 dark:border-orange-700' : 'border-gray-200 dark:border-slate-700'
      }`}
      aria-label={item.translatedName}
    >
      {/* Card header */}
      <button
        className="w-full text-left p-4 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-inset"
        onClick={() => setExpanded(!expanded)}
        aria-expanded={expanded}
        aria-controls={`item-details-${item.id}`}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <ConfidenceIndicator level={item.confidence} />
              {item.mayContainRawIngredients && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 border border-blue-300 dark:border-blue-700">
                  <Info size={10} aria-hidden="true" /> Raw
                </span>
              )}
            </div>
            <h3 className="font-bold text-gray-900 dark:text-white text-base leading-tight">
              {item.translatedName}
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
              {item.originalName}
              {item.pronunciation && (
                <span className="ml-1 text-xs opacity-75">({item.pronunciation})</span>
              )}
            </p>
            {item.detectedPrice && (
              <p className="mt-1 text-base font-semibold text-blue-600 dark:text-blue-400">
                {item.detectedPrice}
              </p>
            )}
          </div>
          <span className="text-gray-400 dark:text-gray-500 shrink-0 mt-1" aria-hidden="true">
            {expanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
          </span>
        </div>

        {/* Quick info row */}
        <div className="flex gap-3 mt-3 text-xs text-gray-600 dark:text-gray-400 flex-wrap">
          {item.spiceLevel !== 'unknown' && item.spiceLevel !== 'none' && (
            <span className="flex items-center gap-1">
              <Flame size={12} aria-hidden="true" className="text-orange-500" />
              {tSpice(item.spiceLevel)}
            </span>
          )}
          {item.servingTemperature !== 'unknown' && (
            <span className="flex items-center gap-1">
              <Thermometer size={12} aria-hidden="true" />
              {tTemp(item.servingTemperature)}
            </span>
          )}
          {item.category && (
            <span className="flex items-center gap-1">
              <Utensils size={12} aria-hidden="true" />
              {item.category}
            </span>
          )}
        </div>
      </button>

      {/* Expandable details */}
      {expanded && (
        <div id={`item-details-${item.id}`} className="px-4 pb-4 space-y-4 border-t border-gray-100 dark:border-slate-700 pt-4">

          {/* Description */}
          {item.description && (
            <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
              {item.description}
            </p>
          )}

          {/* Ingredients */}
          {item.ingredients.length > 0 && (
            <section aria-label={t('ingredients')}>
              <h4 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">
                {t('ingredients')}
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {item.ingredients.map((ing, i) => (
                  <span
                    key={i}
                    className="px-2 py-0.5 rounded-full text-xs bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-gray-300"
                  >
                    {ing.normalizedIngredient}
                  </span>
                ))}
              </div>
              <p className="text-xs text-gray-400 dark:text-gray-500 mt-1 italic">
                * {t('aiEstimate')}
              </p>
            </section>
          )}

          {/* Dietary assessment */}
          <section aria-label={t('dietary')}>
            <h4 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">
              {t('dietary')}
            </h4>
            <div className="flex flex-wrap gap-2">
              {dietaryEntries.map(({ key, label, value }) => (
                <DietaryBadge key={key} label={label} status={value.status} />
              ))}
            </div>
            {dietaryEntries.some(({ value }) => value.needsConfirmation) && (
              <p className="text-xs text-amber-600 dark:text-amber-400 mt-2 flex items-center gap-1">
                <AlertTriangle size={11} aria-hidden="true" />
                {t('verifyWithStaff')}
              </p>
            )}
          </section>

          {/* Allergens */}
          {item.allergenAssessment.length > 0 && (
            <section aria-label={t('allergens')}>
              <h4 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">
                {t('allergens')}
              </h4>
              <AllergenWarning allergens={item.allergenAssessment} />
            </section>
          )}

          {/* Action buttons */}
          <div className="flex gap-2 pt-2">
            <button
              onClick={() => onAskStaff(item)}
              className="flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 min-h-[44px]"
              aria-label={`${t('staffVerify')}: ${item.translatedName}`}
            >
              <MessageSquare size={16} aria-hidden="true" />
              {t('staffVerify')}
            </button>
            <button
              onClick={() => onAddFavorite(item)}
              className={`flex items-center justify-center p-3 rounded-xl border transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 min-h-[44px] min-w-[44px] ${
                isFavorited
                  ? 'bg-pink-50 dark:bg-pink-900/30 border-pink-300 dark:border-pink-700 text-pink-600 dark:text-pink-400'
                  : 'border-gray-200 dark:border-slate-600 text-gray-500 dark:text-gray-400 hover:border-pink-300 hover:text-pink-500'
              }`}
              aria-label={t('addFavorite')}
              aria-pressed={isFavorited}
            >
              <Heart size={18} fill={isFavorited ? 'currentColor' : 'none'} aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </article>
  );
}
