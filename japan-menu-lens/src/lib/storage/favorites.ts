'use client';

import type { FavoriteItem } from '@/types/menu';

const STORAGE_KEY = 'japan-menu-lens-favorites';

function readFavorites(): FavoriteItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as FavoriteItem[]) : [];
  } catch {
    return [];
  }
}

function writeFavorites(items: FavoriteItem[]): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

export function getFavorites(): FavoriteItem[] {
  return readFavorites().sort(
    (a, b) => new Date(b.savedAt).getTime() - new Date(a.savedAt).getTime()
  );
}

export function addFavorite(item: FavoriteItem): void {
  const existing = readFavorites();
  const alreadyExists = existing.some((f) => f.menuItem.id === item.menuItem.id);
  if (alreadyExists) return;
  writeFavorites([item, ...existing]);
}

export function removeFavorite(id: string): void {
  writeFavorites(readFavorites().filter((f) => f.id !== id));
}

export function isFavorite(menuItemId: string): boolean {
  return readFavorites().some((f) => f.menuItem.id === menuItemId);
}

export function clearFavorites(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(STORAGE_KEY);
}
