import { describe, it, expect } from 'vitest';
import {
  MenuAnalysisSchema,
  MenuItemSchema,
  DietaryAssessmentSchema,
  AllergenAssessmentSchema,
  ConfidenceLevelSchema,
  DietaryStatusSchema,
} from '@/lib/schemas/menu';

const validDietaryResult = {
  status: 'uncertain' as const,
  reason: 'Cannot confirm from image',
  needsConfirmation: true,
};

const validDietaryAssessment = {
  vegetarian: validDietaryResult,
  vegan: validDietaryResult,
  halal: validDietaryResult,
  noPork: validDietaryResult,
  noBeef: validDietaryResult,
  pescatarian: validDietaryResult,
  glutenFree: validDietaryResult,
};

const validMenuItem = {
  id: 'test-1',
  originalName: 'ラーメン',
  pronunciation: 'Ramen',
  translatedName: 'Ramen',
  description: 'A noodle soup dish.',
  category: 'noodle',
  detectedPrice: '¥850',
  currency: 'JPY',
  ingredients: [],
  preparationMethods: ['boiled'],
  flavorProfile: 'Savory',
  spiceLevel: 'none' as const,
  servingTemperature: 'hot' as const,
  mayContainRawIngredients: false,
  dietaryAssessment: validDietaryAssessment,
  allergenAssessment: [],
  confidence: 'medium' as const,
  sourceText: 'ラーメン ¥850',
  boundingBox: null,
  verificationQuestions: [],
};

const validAnalysis = {
  id: 'test-analysis-1',
  sourceImageUrl: '',
  detectedLanguage: 'ja',
  imageType: 'paper-menu' as const,
  extractedText: 'ラーメン ¥850',
  menuItems: [validMenuItem],
  warnings: ['AI estimate only'],
  overallConfidence: 'medium' as const,
  createdAt: new Date().toISOString(),
};

describe('MenuAnalysis Zod Schema', () => {
  it('validates a well-formed MenuAnalysis', () => {
    const result = MenuAnalysisSchema.safeParse(validAnalysis);
    expect(result.success).toBe(true);
  });

  it('rejects MenuAnalysis with missing required fields', () => {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { id: _id, ...noId } = validAnalysis;
    const result = MenuAnalysisSchema.safeParse(noId);
    expect(result.success).toBe(false);
  });

  it('rejects invalid imageType', () => {
    const result = MenuAnalysisSchema.safeParse({ ...validAnalysis, imageType: 'selfie' });
    expect(result.success).toBe(false);
  });

  it('rejects invalid overallConfidence', () => {
    const result = MenuAnalysisSchema.safeParse({ ...validAnalysis, overallConfidence: 'very-high' });
    expect(result.success).toBe(false);
  });
});

describe('MenuItem Zod Schema', () => {
  it('validates a well-formed MenuItem', () => {
    const result = MenuItemSchema.safeParse(validMenuItem);
    expect(result.success).toBe(true);
  });

  it('accepts null detectedPrice', () => {
    const result = MenuItemSchema.safeParse({ ...validMenuItem, detectedPrice: null });
    expect(result.success).toBe(true);
  });

  it('rejects invalid spiceLevel', () => {
    const result = MenuItemSchema.safeParse({ ...validMenuItem, spiceLevel: 'nuclear' });
    expect(result.success).toBe(false);
  });

  it('rejects invalid confidence level', () => {
    expect(ConfidenceLevelSchema.safeParse('very-high').success).toBe(false);
    expect(ConfidenceLevelSchema.safeParse('high').success).toBe(true);
  });
});

describe('DietaryAssessment Zod Schema', () => {
  it('validates all dietary statuses', () => {
    const statuses = ['likely-compatible', 'likely-incompatible', 'uncertain', 'unknown'];
    for (const status of statuses) {
      expect(DietaryStatusSchema.safeParse(status).success).toBe(true);
    }
  });

  it('rejects unknown dietary status', () => {
    expect(DietaryStatusSchema.safeParse('maybe').success).toBe(false);
  });

  it('requires all dietary fields', () => {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { vegetarian: _v, ...missingVeg } = validDietaryAssessment;
    const result = DietaryAssessmentSchema.safeParse(missingVeg);
    expect(result.success).toBe(false);
  });
});

describe('AllergenAssessment Zod Schema', () => {
  it('validates a valid allergen entry', () => {
    const allergen = {
      allergen: 'wheat',
      likelihood: 'high',
      evidence: 'Wheat flour in batter',
      needsConfirmation: false,
    };
    expect(AllergenAssessmentSchema.safeParse(allergen).success).toBe(true);
  });

  it('rejects unknown allergen type', () => {
    const allergen = {
      allergen: 'glitter',
      likelihood: 'high',
      evidence: 'Unknown',
      needsConfirmation: true,
    };
    expect(AllergenAssessmentSchema.safeParse(allergen).success).toBe(false);
  });
});
