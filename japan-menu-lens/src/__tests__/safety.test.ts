import { describe, it, expect } from 'vitest';
import { addSafetyWarnings } from '@/lib/safety/disclaimers';
import { MockMenuVisionProvider, MOCK_TONKATSU, MOCK_RAMEN, MOCK_SOBA, MOCK_TEMPURA } from '@/lib/ai/providers/mock';
import type { MenuAnalysis } from '@/types/menu';

function makeMinimalAnalysis(overrides: Partial<MenuAnalysis> = {}): MenuAnalysis {
  return {
    id: 'test',
    sourceImageUrl: '',
    detectedLanguage: 'ja',
    imageType: 'paper-menu',
    extractedText: '',
    menuItems: [],
    warnings: [],
    overallConfidence: 'medium',
    createdAt: new Date().toISOString(),
    ...overrides,
  };
}

describe('Safety: addSafetyWarnings', () => {
  it('always adds base safety warnings to any analysis', () => {
    const analysis = makeMinimalAnalysis();
    const result = addSafetyWarnings(analysis);
    expect(result.warnings.length).toBeGreaterThan(0);
    const allText = result.warnings.join(' ');
    expect(allText).toMatch(/AI-generated|confirm with restaurant/i);
  });

  it('adds severe allergen warning when high-risk allergens present', () => {
    const analysis = makeMinimalAnalysis({
      menuItems: [
        {
          ...MOCK_SOBA,
          allergenAssessment: [
            { allergen: 'buckwheat', likelihood: 'high', evidence: 'soba noodles', needsConfirmation: false },
          ],
        },
      ],
    });
    const result = addSafetyWarnings(analysis);
    const severe = result.warnings.find((w) => /severe|serious|highly allergenic/i.test(w));
    expect(severe).toBeDefined();
  });

  it('does not add duplicate warnings', () => {
    const baseWarning = 'This analysis is AI-generated and does not guarantee ingredient accuracy, food safety, or allergen absence.';
    const analysis = makeMinimalAnalysis({ warnings: [baseWarning] });
    const result = addSafetyWarnings(analysis);
    const count = result.warnings.filter((w) => w === baseWarning).length;
    expect(count).toBe(1);
  });
});

describe('Safety: MockMenuVisionProvider data invariants', () => {
  it('豚骨ラーメン must be likely-incompatible with noPork', () => {
    expect(MOCK_RAMEN.dietaryAssessment.noPork.status).toBe('likely-incompatible');
  });

  it('豚骨ラーメン must be likely-incompatible with halal', () => {
    expect(MOCK_RAMEN.dietaryAssessment.halal.status).toBe('likely-incompatible');
  });

  it('豚カツ must be likely-incompatible with noPork', () => {
    expect(MOCK_TONKATSU.dietaryAssessment.noPork.status).toBe('likely-incompatible');
  });

  it('豚カツ must not be marked as likely-compatible with halal', () => {
    expect(MOCK_TONKATSU.dietaryAssessment.halal.status).not.toBe('likely-compatible');
  });

  it('そば (soba) must flag buckwheat allergen as high', () => {
    const buckwheat = MOCK_SOBA.allergenAssessment.find((a) => a.allergen === 'buckwheat');
    expect(buckwheat).toBeDefined();
    expect(buckwheat?.likelihood).toBe('high');
  });

  it('そば (soba) must flag wheat allergen (most soba contains wheat)', () => {
    const wheat = MOCK_SOBA.allergenAssessment.find((a) => a.allergen === 'wheat');
    expect(wheat).toBeDefined();
    expect(['high', 'medium']).toContain(wheat?.likelihood);
  });

  it('天ぷら must flag wheat allergen (batter)', () => {
    const wheat = MOCK_TEMPURA.allergenAssessment.find((a) => a.allergen === 'wheat');
    expect(wheat).toBeDefined();
    expect(wheat?.likelihood).toBe('high');
  });

  it('天ぷら must flag egg allergen (batter)', () => {
    const egg = MOCK_TEMPURA.allergenAssessment.find((a) => a.allergen === 'egg');
    expect(egg).toBeDefined();
    expect(egg?.likelihood).toBe('high');
  });

  it('天ぷら vegetarian status must be uncertain (dashi)', () => {
    expect(MOCK_TEMPURA.dietaryAssessment.vegetarian.status).toBe('uncertain');
  });

  it('no mock dish is marked as halal likely-compatible without explicit evidence', () => {
    const mockDishes = [MOCK_RAMEN, MOCK_TONKATSU, MOCK_SOBA, MOCK_TEMPURA];
    for (const dish of mockDishes) {
      expect(dish.dietaryAssessment.halal.status).not.toBe('likely-compatible');
    }
  });

  it('unknown allergen absence is never guaranteed — all allergens with high risk have needsConfirmation or high likelihood', () => {
    const allDishes = [MOCK_RAMEN, MOCK_TONKATSU, MOCK_SOBA, MOCK_TEMPURA];
    for (const dish of allDishes) {
      for (const allergen of dish.allergenAssessment) {
        if (allergen.likelihood === 'high') {
          // High likelihood allergens should have evidence
          expect(allergen.evidence.length).toBeGreaterThan(0);
        }
      }
    }
  });
});

describe('Safety: Mock provider analysis', () => {
  it('mock provider always includes safety warnings in result', async () => {
    const provider = new MockMenuVisionProvider();
    const result = await provider.analyzeImage('base64data', {
      locale: 'en',
      dietaryPreferences: [],
      allergies: [],
      analysisMode: 'full',
    });
    expect(result.warnings.length).toBeGreaterThan(0);
  });

  it('mock provider returns valid menu items', async () => {
    const provider = new MockMenuVisionProvider();
    const result = await provider.analyzeImage('base64data', {
      locale: 'en',
      dietaryPreferences: [],
      allergies: [],
      analysisMode: 'full',
    });
    expect(result.menuItems.length).toBeGreaterThan(0);
    for (const item of result.menuItems) {
      expect(item.id).toBeTruthy();
      expect(item.originalName).toBeTruthy();
      expect(item.translatedName).toBeTruthy();
      expect(['high', 'medium', 'low']).toContain(item.confidence);
    }
  });

  it('mock provider healthCheck returns true', async () => {
    const provider = new MockMenuVisionProvider();
    expect(await provider.healthCheck()).toBe(true);
  });
});
