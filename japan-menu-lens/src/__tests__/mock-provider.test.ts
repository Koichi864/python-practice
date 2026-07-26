import { describe, it, expect } from 'vitest';
import { MockMenuVisionProvider, SAMPLE_DISHES } from '@/lib/ai/providers/mock';
import { MenuAnalysisSchema } from '@/lib/schemas/menu';
import { addSafetyWarnings } from '@/lib/safety/disclaimers';

const mockRequest = {
  locale: 'en',
  dietaryPreferences: [] as string[],
  allergies: [] as string[],
  analysisMode: 'full' as const,
};

describe('MockMenuVisionProvider', () => {
  it('returns a valid MenuAnalysis matching the schema', async () => {
    const provider = new MockMenuVisionProvider();
    const result = await provider.analyzeImage('fake-base64', mockRequest);
    const validation = MenuAnalysisSchema.safeParse(result);
    expect(validation.success, JSON.stringify(validation)).toBe(true);
  });

  it('healthCheck returns true', async () => {
    const provider = new MockMenuVisionProvider();
    expect(await provider.healthCheck()).toBe(true);
  });

  it('returns multiple menu items', async () => {
    const provider = new MockMenuVisionProvider();
    const result = await provider.analyzeImage('fake-base64', mockRequest);
    expect(result.menuItems.length).toBeGreaterThanOrEqual(1);
  });

  it('includes safety warnings in the result', async () => {
    const provider = new MockMenuVisionProvider();
    const result = await provider.analyzeImage('fake-base64', mockRequest);
    expect(result.warnings.length).toBeGreaterThan(0);
  });

  it('all returned menuItems have required fields', async () => {
    const provider = new MockMenuVisionProvider();
    const result = await provider.analyzeImage('fake-base64', mockRequest);
    for (const item of result.menuItems) {
      expect(item.id).toBeTruthy();
      expect(item.originalName).toBeTruthy();
      expect(item.translatedName).toBeTruthy();
      expect(item.dietaryAssessment).toBeDefined();
      expect(item.allergenAssessment).toBeInstanceOf(Array);
    }
  });

  it('addSafetyWarnings applied to mock result keeps schema valid', async () => {
    const provider = new MockMenuVisionProvider();
    const result = await provider.analyzeImage('fake-base64', mockRequest);
    const withWarnings = addSafetyWarnings(result);
    const validation = MenuAnalysisSchema.safeParse(withWarnings);
    expect(validation.success).toBe(true);
  });
});

describe('SAMPLE_DISHES data quality', () => {
  it('all sample dishes have a non-empty originalName in Japanese', () => {
    for (const dish of SAMPLE_DISHES) {
      expect(dish.originalName).toMatch(/[一-鿿ぁ-んァ-ン]/);
    }
  });

  it('all sample dishes have dietary assessment for all required fields', () => {
    const requiredFields = ['vegetarian', 'vegan', 'halal', 'noPork', 'noBeef', 'pescatarian', 'glutenFree'] as const;
    for (const dish of SAMPLE_DISHES) {
      for (const field of requiredFields) {
        expect(dish.dietaryAssessment[field]).toBeDefined();
        expect(['likely-compatible', 'likely-incompatible', 'uncertain', 'unknown']).toContain(
          dish.dietaryAssessment[field].status
        );
      }
    }
  });

  it('no dish with 豚 in name is marked as noPork likely-compatible', () => {
    const porkDishes = SAMPLE_DISHES.filter((d) => d.originalName.includes('豚'));
    for (const dish of porkDishes) {
      expect(dish.dietaryAssessment.noPork.status).not.toBe('likely-compatible');
    }
  });

  it('allergen assessments have non-empty evidence strings', () => {
    for (const dish of SAMPLE_DISHES) {
      for (const allergen of dish.allergenAssessment) {
        expect(allergen.evidence.length, `Dish "${dish.originalName}" allergen "${allergen.allergen}" missing evidence`).toBeGreaterThan(0);
      }
    }
  });
});
