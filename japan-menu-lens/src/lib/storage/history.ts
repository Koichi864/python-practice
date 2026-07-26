'use client';

import type { HistoryItem } from '@/types/menu';

const STORAGE_KEY = 'japan-menu-lens-history';
const MAX_ITEMS = 50;
const MAX_STORAGE_BYTES = 4 * 1024 * 1024; // 4 MB guard

function readHistory(): HistoryItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as HistoryItem[]) : [];
  } catch {
    return [];
  }
}

function writeHistory(items: HistoryItem[]): void {
  if (typeof window === 'undefined') return;
  const serialized = JSON.stringify(items);
  if (new Blob([serialized]).size > MAX_STORAGE_BYTES) {
    // Drop oldest half to make room
    const trimmed = items.slice(Math.floor(items.length / 2));
    localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
    return;
  }
  localStorage.setItem(STORAGE_KEY, serialized);
}

export function getHistory(): HistoryItem[] {
  return readHistory().sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export function addHistoryItem(item: HistoryItem): void {
  const history = readHistory();
  const updated = [item, ...history].slice(0, MAX_ITEMS);
  writeHistory(updated);
}

export function deleteHistoryItem(id: string): void {
  const history = readHistory().filter((h) => h.id !== id);
  writeHistory(history);
}

export function clearHistory(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(STORAGE_KEY);
}

export function getHistoryItem(id: string): HistoryItem | undefined {
  return readHistory().find((h) => h.id === id);
}
