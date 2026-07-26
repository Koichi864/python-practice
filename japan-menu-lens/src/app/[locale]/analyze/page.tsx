'use client';

import { useState, useCallback, useEffect, Suspense } from 'react';
import { useTranslations } from 'next-intl';
import { useSearchParams, useRouter, useParams } from 'next/navigation';
import Header from '@/components/layout/Header';
import ImageUploader from '@/components/upload/ImageUploader';
import ImagePreview from '@/components/upload/ImagePreview';
import CameraCapture from '@/components/camera/CameraCapture';
import AnalysisProgress from '@/components/analysis/AnalysisProgress';
import DisclaimerBanner from '@/components/safety/DisclaimerBanner';
import { validateImageFile } from '@/lib/image/validate';
import { compressImage, fileToDataURL, rotateImage } from '@/lib/image/compress';
import { stripExifData } from '@/lib/image/exif';
import { getPreferences } from '@/lib/storage/preferences';
import type { MenuAnalysis } from '@/types/menu';

type Stage = 'upload' | 'preview' | 'analyzing';

function AnalyzeContent() {
  const t = useTranslations('upload');
  const tErrors = useTranslations('errors');
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const locale = params.locale as string;

  const [stage, setStage] = useState<Stage>('upload');
  const [imageDataUrl, setImageDataUrl] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [showCamera, setShowCamera] = useState(() => searchParams.get('mode') === 'camera');

  const handleFileSelected = useCallback(async (file: File) => {
    setValidationError(null);
    const validation = validateImageFile(file);
    if (!validation.valid) {
      const errorMap: Record<string, string> = {
        'no-file': t('errors.noFile'),
        'invalid-format': t('errors.invalidFormat'),
        'too-large': t('errors.tooLarge'),
      };
      setValidationError(errorMap[validation.error ?? 'no-file'] ?? tErrors('retry'));
      return;
    }

    try {
      const compressed = await compressImage(file, { maxSizeMB: 2, maxWidthOrHeight: 1920 });
      const dataUrl = await fileToDataURL(compressed);
      const strippedUrl = await stripExifData(dataUrl);
      setImageDataUrl(strippedUrl);
      setImageFile(compressed);
      setStage('preview');
    } catch {
      setValidationError(tErrors('invalidResponse'));
    }
  }, [t, tErrors]);

  const handleRotate = useCallback(async () => {
    if (!imageDataUrl) return;
    const rotated = await rotateImage(imageDataUrl, 90);
    setImageDataUrl(rotated);
  }, [imageDataUrl]);

  const handleSampleAnalysis = useCallback(async () => {
    setStage('analyzing');
    try {
      const placeholderBlob = new Blob(
        [new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01])],
        { type: 'image/jpeg' }
      );
      const placeholderFile = new File([placeholderBlob], 'sample.jpg', { type: 'image/jpeg' });
      setImageFile(placeholderFile);
      setImageDataUrl('');

      const prefs = getPreferences();
      const formData = new FormData();
      formData.append('image', placeholderFile);
      formData.append('locale', locale);
      formData.append('dietaryPreferences', JSON.stringify(prefs.dietaryPreferences));
      formData.append('allergies', JSON.stringify(prefs.allergies));
      formData.append('analysisMode', 'full');

      const res = await fetch('/api/analyze-menu', { method: 'POST', body: formData });
      if (!res.ok) throw new Error();

      const analysis: MenuAnalysis = await res.json();
      sessionStorage.setItem('japan-menu-lens-result', JSON.stringify(analysis));
      router.push(`/${locale}/result`);
    } catch {
      setStage('upload');
    }
  }, [locale, router]);

  const handleAnalyze = useCallback(async () => {
    if (!imageFile) return;
    setStage('analyzing');

    try {
      const prefs = getPreferences();
      const formData = new FormData();
      formData.append('image', imageFile);
      formData.append('locale', locale);
      formData.append('dietaryPreferences', JSON.stringify(prefs.dietaryPreferences));
      formData.append('allergies', JSON.stringify(prefs.allergies));
      formData.append('analysisMode', 'full');

      const res = await fetch('/api/analyze-menu', { method: 'POST', body: formData });
      if (!res.ok) throw new Error('Analysis failed');

      const analysis: MenuAnalysis = await res.json();

      const { addHistoryItem } = await import('@/lib/storage/history');
      addHistoryItem({
        id: analysis.id,
        createdAt: analysis.createdAt,
        thumbnailUrl: imageDataUrl ?? '',
        menuItems: analysis.menuItems.map((m) => ({
          originalName: m.originalName,
          translatedName: m.translatedName,
        })),
        locale,
        dietaryPreferences: prefs.dietaryPreferences,
        analysis,
      });

      sessionStorage.setItem('japan-menu-lens-result', JSON.stringify(analysis));
      router.push(`/${locale}/result`);
    } catch {
      setStage('preview');
      setValidationError(tErrors('apiUnavailable'));
    }
  }, [imageFile, imageDataUrl, locale, router, tErrors]);

  // Auto-trigger sample analysis if ?mode=sample
  useEffect(() => {
    if (searchParams.get('mode') === 'sample') {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      handleSampleAnalysis();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="flex flex-col min-h-screen">
      <Header />

      {showCamera && (
        <CameraCapture
          onCapture={(file) => {
            setShowCamera(false);
            handleFileSelected(file);
          }}
          onClose={() => setShowCamera(false)}
        />
      )}

      <main className="flex-1 max-w-2xl mx-auto w-full px-4 py-6">
        {stage === 'upload' && (
          <div className="space-y-6">
            <h1 className="text-xl font-bold text-gray-900 dark:text-white">{t('title')}</h1>

            <div className="flex gap-3">
              <button
                onClick={() => setShowCamera(true)}
                className="flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold min-h-[44px] transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
              >
                📷 Camera
              </button>
              <span className="flex items-center text-gray-400 dark:text-gray-500 text-xs">or</span>
            </div>

            <ImageUploader onFileSelected={handleFileSelected} error={validationError ?? undefined} />

            <DisclaimerBanner />
          </div>
        )}

        {stage === 'preview' && imageDataUrl && (
          <div className="space-y-4">
            <h1 className="text-xl font-bold text-gray-900 dark:text-white">{t('preview')}</h1>
            <ImagePreview
              src={imageDataUrl}
              onRetake={() => { setStage('upload'); setImageDataUrl(null); }}
              onRotate={handleRotate}
              onAnalyze={handleAnalyze}
              analyzing={false}
            />
            {validationError && (
              <p role="alert" className="text-sm text-red-600 dark:text-red-400">{validationError}</p>
            )}
            <DisclaimerBanner />
          </div>
        )}

        {stage === 'analyzing' && (
          <AnalysisProgress onCancel={() => setStage(imageDataUrl ? 'preview' : 'upload')} />
        )}
      </main>
    </div>
  );
}

export default function AnalyzePage() {
  return (
    <Suspense>
      <AnalyzeContent />
    </Suspense>
  );
}
