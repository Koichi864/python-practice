import { z } from 'zod';

export const DietaryStatusSchema = z.enum([
  'likely-compatible',
  'likely-incompatible',
  'uncertain',
  'unknown',
]);

export const AllergenLikelihoodSchema = z.enum(['high', 'medium', 'low', 'unknown']);

export const SpiceLevelSchema = z.enum(['none', 'mild', 'medium', 'hot', 'very-hot', 'unknown']);

export const ServingTemperatureSchema = z.enum(['hot', 'cold', 'room', 'unknown']);

export const ConfidenceLevelSchema = z.enum(['high', 'medium', 'low']);

export const ImageTypeSchema = z.enum([
  'paper-menu',
  'wall-menu',
  'ticket-machine',
  'signboard',
  'dish-photo',
  'receipt',
  'package',
  'unknown',
]);

export const AllergenTypeSchema = z.enum([
  'egg',
  'milk',
  'wheat',
  'buckwheat',
  'peanut',
  'shrimp',
  'crab',
  'walnut',
  'fish',
  'shellfish',
  'soy',
  'sesame',
  'tree-nuts',
  'alcohol',
  'gelatin',
  'other',
]);

export const DietaryRestrictionResultSchema = z.object({
  status: DietaryStatusSchema,
  reason: z.string(),
  needsConfirmation: z.boolean(),
});

export const DietaryAssessmentSchema = z.object({
  vegetarian: DietaryRestrictionResultSchema,
  vegan: DietaryRestrictionResultSchema,
  halal: DietaryRestrictionResultSchema,
  noPork: DietaryRestrictionResultSchema,
  noBeef: DietaryRestrictionResultSchema,
  pescatarian: DietaryRestrictionResultSchema,
  glutenFree: DietaryRestrictionResultSchema,
});

export const AllergenAssessmentSchema = z.object({
  allergen: AllergenTypeSchema,
  likelihood: AllergenLikelihoodSchema,
  evidence: z.string(),
  needsConfirmation: z.boolean(),
});

export const IngredientAssessmentSchema = z.object({
  name: z.string(),
  normalizedIngredient: z.string(),
  likelihood: AllergenLikelihoodSchema,
  evidence: z.string(),
  confidence: ConfidenceLevelSchema,
});

export const VerificationQuestionSchema = z.object({
  japanese: z.string(),
  translation: z.string(),
  category: z.enum(['allergen', 'dietary', 'preparation', 'general']),
});

export const BoundingBoxSchema = z.object({
  x: z.number(),
  y: z.number(),
  width: z.number(),
  height: z.number(),
});

export const MenuItemSchema = z.object({
  id: z.string(),
  originalName: z.string(),
  pronunciation: z.string(),
  translatedName: z.string(),
  description: z.string(),
  category: z.string(),
  detectedPrice: z.string().nullable(),
  currency: z.string(),
  ingredients: z.array(IngredientAssessmentSchema),
  preparationMethods: z.array(z.string()),
  flavorProfile: z.string(),
  spiceLevel: SpiceLevelSchema,
  servingTemperature: ServingTemperatureSchema,
  mayContainRawIngredients: z.boolean(),
  dietaryAssessment: DietaryAssessmentSchema,
  allergenAssessment: z.array(AllergenAssessmentSchema),
  confidence: ConfidenceLevelSchema,
  sourceText: z.string(),
  boundingBox: BoundingBoxSchema.nullable(),
  verificationQuestions: z.array(VerificationQuestionSchema),
});

export const MenuAnalysisSchema = z.object({
  id: z.string(),
  sourceImageUrl: z.string(),
  detectedLanguage: z.string(),
  imageType: ImageTypeSchema,
  extractedText: z.string(),
  menuItems: z.array(MenuItemSchema),
  warnings: z.array(z.string()),
  overallConfidence: ConfidenceLevelSchema,
  createdAt: z.string(),
});

export const AnalysisRequestSchema = z.object({
  locale: z.string(),
  dietaryPreferences: z.array(z.string()),
  allergies: z.array(z.string()),
  correctedOcrText: z.string().optional(),
  analysisMode: z.enum(['full', 'ocr-only', 'reanalyze']),
});

export type MenuAnalysisFromSchema = z.infer<typeof MenuAnalysisSchema>;
export type MenuItemFromSchema = z.infer<typeof MenuItemSchema>;
export type DietaryAssessmentFromSchema = z.infer<typeof DietaryAssessmentSchema>;
export type AllergenAssessmentFromSchema = z.infer<typeof AllergenAssessmentSchema>;
