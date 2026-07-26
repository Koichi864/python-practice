'use client';

import { useRef } from 'react';
import { useTranslations } from 'next-intl';
import { Upload, ImageIcon } from 'lucide-react';

interface Props {
  onFileSelected: (file: File) => void;
  error?: string;
}

export default function ImageUploader({ onFileSelected, error }: Props) {
  const t = useTranslations('upload');
  const inputRef = useRef<HTMLInputElement>(null);

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) onFileSelected(file);
    e.target.value = '';
  }

  function handleDrop(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) onFileSelected(file);
  }

  return (
    <div className="space-y-3">
      <div
        onDrop={handleDrop}
        onDragOver={(e) => e.preventDefault()}
        onClick={() => inputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && inputRef.current?.click()}
        aria-label={t('title')}
        className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 ${
          error
            ? 'border-red-400 bg-red-50 dark:bg-red-950/20'
            : 'border-gray-300 dark:border-slate-600 hover:border-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/20'
        }`}
      >
        <div className="flex flex-col items-center gap-3">
          <div className="w-14 h-14 rounded-2xl bg-gray-100 dark:bg-slate-800 flex items-center justify-center">
            <ImageIcon size={28} className="text-gray-400 dark:text-gray-500" aria-hidden="true" />
          </div>
          <div>
            <p className="font-semibold text-gray-700 dark:text-gray-300 text-sm">{t('title')}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{t('supportedFormats')}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">{t('maxSize')}</p>
          </div>
          <div className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-medium transition-colors">
            <Upload size={14} aria-hidden="true" />
            {t('title')}
          </div>
        </div>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleChange}
        className="sr-only"
        aria-label={t('title')}
        tabIndex={-1}
      />

      {error && (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400 flex items-center gap-1">
          <span aria-hidden="true">⚠</span> {error}
        </p>
      )}
    </div>
  );
}
