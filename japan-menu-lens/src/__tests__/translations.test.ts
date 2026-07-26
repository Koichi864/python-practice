import { describe, it, expect } from 'vitest';
import en from '../../messages/en.json';
import ja from '../../messages/ja.json';
import es from '../../messages/es.json';
import zhCN from '../../messages/zh-CN.json';
import ko from '../../messages/ko.json';

type NestedObject = { [key: string]: string | NestedObject };

function getAllKeys(obj: NestedObject, prefix = ''): string[] {
  return Object.entries(obj).flatMap(([key, value]) => {
    const fullKey = prefix ? `${prefix}.${key}` : key;
    if (typeof value === 'object' && value !== null) {
      return getAllKeys(value as NestedObject, fullKey);
    }
    return [fullKey];
  });
}

const locales = { en, ja, es, 'zh-CN': zhCN, ko };
const enKeys = getAllKeys(en as unknown as NestedObject).sort();

describe('Translations', () => {
  it('all locale files have the same key structure as en.json', () => {
    for (const [locale, messages] of Object.entries(locales)) {
      const keys = getAllKeys(messages as unknown as NestedObject).sort();
      expect(keys, `Locale "${locale}" has different keys than en.json`).toEqual(enKeys);
    }
  });

  it('no locale has empty string values', () => {
    for (const [locale, messages] of Object.entries(locales)) {
      const keys = getAllKeys(messages as unknown as NestedObject);
      for (const key of keys) {
        const parts = key.split('.');
        let value: unknown = messages;
        for (const part of parts) {
          value = (value as Record<string, unknown>)[part];
        }
        expect(value, `Locale "${locale}" key "${key}" should not be empty`).not.toBe('');
      }
    }
  });

  it('es.json has Spanish content (not English placeholders) for key strings', () => {
    type L = Record<string, Record<string, string>>;
    expect((es as unknown as L).app.tagline).toContain('Comprenda');
    expect((es as unknown as L).home.cameraButton).toContain('Fotografiar');
    expect((es as unknown as L).upload.analyze).toContain('Analizar');
    expect((es as unknown as L).disclaimer.text).toContain('inteligencia artificial');
  });

  it('ja.json has Japanese content', () => {
    type L = Record<string, Record<string, string>>;
    expect((ja as unknown as L).app.tagline).toMatch(/[぀-ヿ一-鿿]/);
    expect((ja as unknown as L).home.cameraButton).toMatch(/[぀-ヿ一-鿿]/);
  });

  it('zh-CN.json has Chinese content', () => {
    type L = Record<string, Record<string, string>>;
    expect((zhCN as unknown as L).app.tagline).toMatch(/[一-鿿]/);
  });

  it('ko.json has Korean content', () => {
    type L = Record<string, Record<string, string>>;
    expect((ko as unknown as L).app.tagline).toMatch(/[가-힯]/);
  });
});
