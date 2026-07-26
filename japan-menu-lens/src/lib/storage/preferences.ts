'use client';

import type { UserPreferences } from '@/types/menu';

const STORAGE_KEY = 'japan-menu-lens-preferences';

const DEFAULT_PREFERENCES: UserPreferences = {
  locale: 'en',
  dietaryPreferences: [],
  allergies: [],
};

export function getPreferences(): UserPreferences {
  if (typeof window === 'undefined') return DEFAULT_PREFERENCES;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PREFERENCES;
    return { ...DEFAULT_PREFERENCES, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

export function savePreferences(prefs: Partial<UserPreferences>): void {
  if (typeof window === 'undefined') return;
  try {
    const current = getPreferences();
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...current, ...prefs }));
  } catch {
    // Storage may be full or blocked
  }
}

export function clearPreferences(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(STORAGE_KEY);
}

export function getLocalePreference(): string {
  if (typeof window === 'undefined') return 'en';
  try {
    const stored = localStorage.getItem('japan-menu-lens-locale');
    if (stored) return stored;
    const prefs = getPreferences();
    if (prefs.locale) return prefs.locale;
    const browserLang = navigator.language.split('-')[0];
    const supported = ['ja', 'en', 'es', 'zh', 'ko'];
    return supported.includes(browserLang) ? browserLang : 'en';
  } catch {
    return 'en';
  }
}

export function saveLocalePreference(locale: string): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem('japan-menu-lens-locale', locale);
    savePreferences({ locale });
  } catch {
    // ignore
  }
}
