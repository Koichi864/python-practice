export type DietaryStatus =
  | 'likely-compatible'
  | 'likely-incompatible'
  | 'uncertain'
  | 'unknown';

export type AllergenLikelihood = 'high' | 'medium' | 'low' | 'unknown';

export type SpiceLevel =
  | 'none'
  | 'mild'
  | 'medium'
  | 'hot'
  | 'very-hot'
  | 'unknown';

export type ServingTemperature = 'hot' | 'cold' | 'room' | 'unknown';

export type ConfidenceLevel = 'high' | 'medium' | 'low';

export type ImageType =
  | 'paper-menu'
  | 'wall-menu'
  | 'ticket-machine'
  | 'signboard'
  | 'dish-photo'
  | 'receipt'
  | 'package'
  | 'unknown';

export interface DietaryRestrictionResult {
  status: DietaryStatus;
  reason: string;
  needsConfirmation: boolean;
}

export interface DietaryAssessment {
  vegetarian: DietaryRestrictionResult;
  vegan: DietaryRestrictionResult;
  halal: DietaryRestrictionResult;
  noPork: DietaryRestrictionResult;
  noBeef: DietaryRestrictionResult;
  pescatarian: DietaryRestrictionResult;
  glutenFree: DietaryRestrictionResult;
}

export type AllergenType =
  | 'egg'
  | 'milk'
  | 'wheat'
  | 'buckwheat'
  | 'peanut'
  | 'shrimp'
  | 'crab'
  | 'walnut'
  | 'fish'
  | 'shellfish'
  | 'soy'
  | 'sesame'
  | 'tree-nuts'
  | 'alcohol'
  | 'gelatin'
  | 'other';

export interface AllergenAssessment {
  allergen: AllergenType;
  likelihood: AllergenLikelihood;
  evidence: string;
  needsConfirmation: boolean;
}

export interface IngredientAssessment {
  name: string;
  normalizedIngredient: string;
  likelihood: AllergenLikelihood;
  evidence: string;
  confidence: ConfidenceLevel;
}

export interface VerificationQuestion {
  japanese: string;
  translation: string;
  category: 'allergen' | 'dietary' | 'preparation' | 'general';
}

export interface MenuItem {
  id: string;
  originalName: string;
  pronunciation: string;
  translatedName: string;
  description: string;
  category: string;
  detectedPrice: string | null;
  currency: string;
  ingredients: IngredientAssessment[];
  preparationMethods: string[];
  flavorProfile: string;
  spiceLevel: SpiceLevel;
  servingTemperature: ServingTemperature;
  mayContainRawIngredients: boolean;
  dietaryAssessment: DietaryAssessment;
  allergenAssessment: AllergenAssessment[];
  confidence: ConfidenceLevel;
  sourceText: string;
  boundingBox: { x: number; y: number; width: number; height: number } | null;
  verificationQuestions: VerificationQuestion[];
}

export interface MenuAnalysis {
  id: string;
  sourceImageUrl: string;
  detectedLanguage: string;
  imageType: ImageType;
  extractedText: string;
  menuItems: MenuItem[];
  warnings: string[];
  overallConfidence: ConfidenceLevel;
  createdAt: string;
}

export interface AnalysisRequest {
  locale: string;
  dietaryPreferences: string[];
  allergies: string[];
  correctedOcrText?: string;
  analysisMode: 'full' | 'ocr-only' | 'reanalyze';
}

export interface HistoryItem {
  id: string;
  createdAt: string;
  thumbnailUrl: string;
  menuItems: Pick<MenuItem, 'originalName' | 'translatedName'>[];
  locale: string;
  dietaryPreferences: string[];
  analysis: MenuAnalysis;
}

export interface FavoriteItem {
  id: string;
  savedAt: string;
  menuItem: MenuItem;
  thumbnailUrl: string;
  verificationQuestions: VerificationQuestion[];
}

export interface UserPreferences {
  locale: string;
  dietaryPreferences: string[];
  allergies: string[];
}
