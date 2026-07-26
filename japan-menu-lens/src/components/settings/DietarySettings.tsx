'use client';

import { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { Check } from 'lucide-react';
import { getPreferences, savePreferences } from '@/lib/storage/preferences';

const DIETARY_OPTIONS = [
  'none', 'vegetarian', 'vegan', 'halal', 'noPork', 'noBeef',
  'noSeafood', 'noEgg', 'noDairy', 'noGluten', 'noAlcohol', 'other',
] as const;

const ALLERGEN_OPTIONS = [
  'egg', 'milk', 'wheat', 'buckwheat', 'peanut', 'shrimp', 'crab',
  'walnut', 'soy', 'sesame', 'fish', 'shellfish', 'treeNuts', 'alcohol', 'gelatin', 'other',
] as const;

export default function DietarySettings() {
  const tDietary = useTranslations('dietary');
  const tAllergens = useTranslations('allergens');
  const [dietary, setDietary] = useState<string[]>([]);
  const [allergies, setAllergies] = useState<string[]>([]);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const prefs = getPreferences();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDietary(prefs.dietaryPreferences);
    setAllergies(prefs.allergies);
  }, []);

  function toggleDietary(key: string) {
    setDietary((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
    setSaved(false);
  }

  function toggleAllergen(key: string) {
    setAllergies((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
    setSaved(false);
  }

  function handleSave() {
    savePreferences({ dietaryPreferences: dietary, allergies });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  return (
    <div className="space-y-6">
      {/* Dietary preferences */}
      <section>
        <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
          {tDietary('title')}
        </h3>
        <div className="flex flex-wrap gap-2">
          {DIETARY_OPTIONS.map((key) => {
            const isSelected = dietary.includes(key);
            const label = tDietary(key);
            return (
              <button
                key={key}
                onClick={() => toggleDietary(key)}
                aria-pressed={isSelected}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm border transition-colors min-h-[44px] focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  isSelected
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-white dark:bg-slate-800 text-gray-700 dark:text-gray-300 border-gray-300 dark:border-slate-600 hover:border-blue-400'
                }`}
              >
                {isSelected && <Check size={13} aria-hidden="true" />}
                {label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Allergens */}
      <section>
        <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
          {tAllergens('title')}
        </h3>
        <div className="flex flex-wrap gap-2">
          {ALLERGEN_OPTIONS.map((key) => {
            const isSelected = allergies.includes(key);
            const label = tAllergens(key);
            return (
              <button
                key={key}
                onClick={() => toggleAllergen(key)}
                aria-pressed={isSelected}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm border transition-colors min-h-[44px] focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  isSelected
                    ? 'bg-red-600 text-white border-red-600'
                    : 'bg-white dark:bg-slate-800 text-gray-700 dark:text-gray-300 border-gray-300 dark:border-slate-600 hover:border-red-400'
                }`}
              >
                {isSelected && <Check size={13} aria-hidden="true" />}
                {label}
              </button>
            );
          })}
        </div>
      </section>

      <button
        onClick={handleSave}
        className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-semibold text-sm transition-colors min-h-[44px] focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
      >
        {saved ? '✓ Saved!' : tDietary('title') + ' — Save'}
      </button>
    </div>
  );
}
