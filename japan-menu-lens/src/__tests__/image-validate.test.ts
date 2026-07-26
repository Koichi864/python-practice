import { describe, it, expect } from 'vitest';
import { validateImageFile, isAllowedMimeType } from '@/lib/image/validate';

function makeFile(name: string, type: string, sizeBytes: number): File {
  const content = new Uint8Array(sizeBytes);
  return new File([content], name, { type });
}

describe('validateImageFile', () => {
  it('accepts a valid JPEG file under 8MB', () => {
    const file = makeFile('menu.jpg', 'image/jpeg', 1024 * 1024);
    const result = validateImageFile(file);
    expect(result.valid).toBe(true);
    expect(result.error).toBeUndefined();
  });

  it('accepts a valid PNG file', () => {
    const file = makeFile('menu.png', 'image/png', 500 * 1024);
    const result = validateImageFile(file);
    expect(result.valid).toBe(true);
  });

  it('accepts a valid WebP file', () => {
    const file = makeFile('menu.webp', 'image/webp', 500 * 1024);
    const result = validateImageFile(file);
    expect(result.valid).toBe(true);
  });

  it('rejects a file over 8MB', () => {
    const file = makeFile('huge.jpg', 'image/jpeg', 9 * 1024 * 1024);
    const result = validateImageFile(file);
    expect(result.valid).toBe(false);
    expect(result.error).toBe('too-large');
  });

  it('rejects an SVG file (security risk)', () => {
    const file = makeFile('menu.svg', 'image/svg+xml', 1024);
    const result = validateImageFile(file);
    expect(result.valid).toBe(false);
    expect(result.error).toBe('invalid-format');
  });

  it('rejects a PDF file', () => {
    const file = makeFile('menu.pdf', 'application/pdf', 1024);
    const result = validateImageFile(file);
    expect(result.valid).toBe(false);
    expect(result.error).toBe('invalid-format');
  });

  it('rejects a GIF file', () => {
    const file = makeFile('menu.gif', 'image/gif', 1024);
    const result = validateImageFile(file);
    expect(result.valid).toBe(false);
    expect(result.error).toBe('invalid-format');
  });

  it('rejects an executable file disguised with an image name', () => {
    const file = makeFile('menu.jpg', 'application/octet-stream', 1024);
    const result = validateImageFile(file);
    expect(result.valid).toBe(false);
    expect(result.error).toBe('invalid-format');
  });
});

describe('isAllowedMimeType', () => {
  it('allows JPEG, PNG, WebP', () => {
    expect(isAllowedMimeType('image/jpeg')).toBe(true);
    expect(isAllowedMimeType('image/png')).toBe(true);
    expect(isAllowedMimeType('image/webp')).toBe(true);
  });

  it('rejects SVG, GIF, HEIC', () => {
    expect(isAllowedMimeType('image/svg+xml')).toBe(false);
    expect(isAllowedMimeType('image/gif')).toBe(false);
    expect(isAllowedMimeType('image/heic')).toBe(false);
  });
});
