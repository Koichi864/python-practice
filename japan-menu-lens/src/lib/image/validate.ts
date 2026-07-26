const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;
const MAX_SIZE_BYTES = 8 * 1024 * 1024; // 8 MB

export type ValidationError =
  | 'no-file'
  | 'invalid-format'
  | 'too-large'
  | 'blurry'
  | 'dark';

export interface ValidationResult {
  valid: boolean;
  error?: ValidationError;
}

export function validateImageFile(file: File): ValidationResult {
  if (!file) return { valid: false, error: 'no-file' };

  const isAllowedType = (ALLOWED_MIME_TYPES as readonly string[]).includes(file.type);
  if (!isAllowedType) return { valid: false, error: 'invalid-format' };

  if (file.size > MAX_SIZE_BYTES) return { valid: false, error: 'too-large' };

  return { valid: true };
}

export async function checkImageQuality(
  imageElement: HTMLImageElement
): Promise<{ blurry: boolean; dark: boolean }> {
  const canvas = document.createElement('canvas');
  const sampleSize = Math.min(100, imageElement.naturalWidth, imageElement.naturalHeight);
  canvas.width = sampleSize;
  canvas.height = sampleSize;

  const ctx = canvas.getContext('2d');
  if (!ctx) return { blurry: false, dark: false };

  ctx.drawImage(imageElement, 0, 0, sampleSize, sampleSize);
  const imageData = ctx.getImageData(0, 0, sampleSize, sampleSize);
  const data = imageData.data;

  let totalBrightness = 0;
  let totalVariance = 0;
  const pixelCount = data.length / 4;

  for (let i = 0; i < data.length; i += 4) {
    const brightness = (data[i] + data[i + 1] + data[i + 2]) / 3;
    totalBrightness += brightness;
  }

  const avgBrightness = totalBrightness / pixelCount;

  for (let i = 0; i < data.length; i += 4) {
    const brightness = (data[i] + data[i + 1] + data[i + 2]) / 3;
    totalVariance += Math.pow(brightness - avgBrightness, 2);
  }

  const variance = totalVariance / pixelCount;

  return {
    dark: avgBrightness < 40,
    blurry: variance < 100,
  };
}

export function getMimeTypeFromBase64(base64: string): string {
  const match = base64.match(/^data:([^;]+);/);
  return match ? match[1] : 'image/jpeg';
}

export function isAllowedMimeType(mimeType: string): boolean {
  return (ALLOWED_MIME_TYPES as readonly string[]).includes(mimeType);
}
