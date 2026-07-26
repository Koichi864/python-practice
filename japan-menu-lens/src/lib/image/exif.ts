'use client';

/**
 * Strips EXIF metadata (including GPS location) from a JPEG image
 * by re-drawing it through a canvas element.
 */
export function stripExifData(dataUrl: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        // If canvas is not available, return original (best effort)
        resolve(dataUrl);
        return;
      }

      ctx.drawImage(img, 0, 0);
      resolve(canvas.toDataURL('image/jpeg', 0.92));
    };
    img.onerror = () => reject(new Error('Failed to load image for EXIF stripping'));
    img.src = dataUrl;
  });
}

export async function prepareImageForUpload(file: File): Promise<string> {
  const { fileToDataURL } = await import('./compress');
  const dataUrl = await fileToDataURL(file);
  return stripExifData(dataUrl);
}
