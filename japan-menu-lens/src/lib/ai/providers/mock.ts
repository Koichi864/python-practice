import type { MenuAnalysis, MenuItem, AnalysisRequest } from '@/types/menu';
import type { MenuVisionProvider } from './base';

const MOCK_RAMEN: MenuItem = {
  id: 'mock-ramen',
  originalName: '豚骨ラーメン',
  pronunciation: 'Tonkotsu Rāmen',
  translatedName: 'Pork Bone Broth Ramen',
  description:
    'Wheat noodles served in a rich, creamy broth made from simmered pork bones. Typically topped with chashu pork, soft-boiled egg, green onion, and nori.',
  category: 'noodle',
  detectedPrice: '¥850',
  currency: 'JPY',
  ingredients: [
    {
      name: '小麦麺',
      normalizedIngredient: 'wheat noodles',
      likelihood: 'high',
      evidence: 'Standard ramen ingredient',
      confidence: 'high',
    },
    {
      name: '豚骨',
      normalizedIngredient: 'pork bone',
      likelihood: 'high',
      evidence: 'Dish name contains 豚骨 (pork bone)',
      confidence: 'high',
    },
    {
      name: 'チャーシュー',
      normalizedIngredient: 'braised pork',
      likelihood: 'high',
      evidence: 'Common tonkotsu ramen topping',
      confidence: 'high',
    },
    {
      name: '醤油・塩',
      normalizedIngredient: 'soy sauce / salt',
      likelihood: 'high',
      evidence: 'Standard ramen seasoning',
      confidence: 'high',
    },
    {
      name: '卵',
      normalizedIngredient: 'egg',
      likelihood: 'medium',
      evidence: 'Soft-boiled egg is a common topping',
      confidence: 'medium',
    },
  ],
  preparationMethods: ['simmered', 'boiled'],
  flavorProfile: 'Rich, creamy, and savory with a deep pork umami flavor.',
  spiceLevel: 'none',
  servingTemperature: 'hot',
  mayContainRawIngredients: false,
  dietaryAssessment: {
    vegetarian: {
      status: 'likely-incompatible',
      reason: 'Contains pork bone broth and chashu pork.',
      needsConfirmation: false,
    },
    vegan: {
      status: 'likely-incompatible',
      reason: 'Contains pork, egg, and animal-derived broth.',
      needsConfirmation: false,
    },
    halal: {
      status: 'likely-incompatible',
      reason: 'Contains pork bone broth. Not compatible with halal requirements.',
      needsConfirmation: false,
    },
    noPork: {
      status: 'likely-incompatible',
      reason: 'Dish name 豚骨ラーメン contains 豚 (pork). Broth is made from pork bones.',
      needsConfirmation: false,
    },
    noBeef: {
      status: 'uncertain',
      reason:
        'Primary ingredient is pork, but shared equipment or supplementary ingredients may contain beef.',
      needsConfirmation: true,
    },
    pescatarian: {
      status: 'likely-incompatible',
      reason: 'Contains pork.',
      needsConfirmation: false,
    },
    glutenFree: {
      status: 'likely-incompatible',
      reason: 'Ramen noodles are made from wheat.',
      needsConfirmation: false,
    },
  },
  allergenAssessment: [
    {
      allergen: 'wheat',
      likelihood: 'high',
      evidence: 'Ramen noodles are made from wheat flour.',
      needsConfirmation: false,
    },
    {
      allergen: 'soy',
      likelihood: 'high',
      evidence: 'Soy sauce (醤油) is a standard ramen seasoning.',
      needsConfirmation: false,
    },
    {
      allergen: 'egg',
      likelihood: 'medium',
      evidence: 'Soft-boiled egg is a common topping.',
      needsConfirmation: true,
    },
    {
      allergen: 'sesame',
      likelihood: 'low',
      evidence: 'Sesame oil is sometimes used as a finishing touch.',
      needsConfirmation: true,
    },
  ],
  confidence: 'high',
  sourceText: '豚骨ラーメン ¥850',
  boundingBox: null,
  verificationQuestions: [
    {
      japanese: 'このラーメンのスープは豚骨で作られていますか？',
      translation: 'Is this ramen broth made from pork bones?',
      category: 'dietary',
    },
    {
      japanese: '卵は入っていますか？',
      translation: 'Does this dish contain egg?',
      category: 'allergen',
    },
    {
      japanese: '醤油は使われていますか？',
      translation: 'Is soy sauce used in this dish?',
      category: 'allergen',
    },
  ],
};

const MOCK_SUSHI: MenuItem = {
  id: 'mock-sushi',
  originalName: '寿司盛り合わせ',
  pronunciation: 'Sushi Moriawase',
  translatedName: 'Assorted Sushi Platter',
  description:
    'A selection of nigiri sushi featuring various fish and seafood over vinegared rice. Contents vary by restaurant and season.',
  category: 'sushi',
  detectedPrice: '¥1,500',
  currency: 'JPY',
  ingredients: [
    {
      name: 'シャリ（酢飯）',
      normalizedIngredient: 'vinegared rice',
      likelihood: 'high',
      evidence: 'Core sushi ingredient',
      confidence: 'high',
    },
    {
      name: '魚介類',
      normalizedIngredient: 'fish and seafood (varies)',
      likelihood: 'high',
      evidence: 'Standard sushi platter content',
      confidence: 'high',
    },
    {
      name: 'わさび',
      normalizedIngredient: 'wasabi',
      likelihood: 'high',
      evidence: 'Typically served with or inside nigiri',
      confidence: 'medium',
    },
    {
      name: '醤油',
      normalizedIngredient: 'soy sauce',
      likelihood: 'high',
      evidence: 'Served as a condiment',
      confidence: 'high',
    },
  ],
  preparationMethods: ['raw', 'hand-formed'],
  flavorProfile: 'Delicate, fresh seafood flavor with subtly sweet vinegared rice.',
  spiceLevel: 'none',
  servingTemperature: 'cold',
  mayContainRawIngredients: true,
  dietaryAssessment: {
    vegetarian: {
      status: 'likely-incompatible',
      reason: 'Contains fish and seafood.',
      needsConfirmation: false,
    },
    vegan: {
      status: 'likely-incompatible',
      reason: 'Contains fish, seafood, and may contain egg (tamagoyaki).',
      needsConfirmation: false,
    },
    halal: {
      status: 'uncertain',
      reason:
        'Fish is generally permissible, but soy sauce, rice wine vinegar, and mirin used in preparation may require confirmation.',
      needsConfirmation: true,
    },
    noPork: {
      status: 'uncertain',
      reason: 'No pork expected, but shared kitchen equipment may be used. Please confirm.',
      needsConfirmation: true,
    },
    noBeef: {
      status: 'uncertain',
      reason: 'No beef expected. Please confirm shared equipment.',
      needsConfirmation: true,
    },
    pescatarian: {
      status: 'likely-compatible',
      reason: 'Consists of fish and seafood. Confirm no meat is included in the platter.',
      needsConfirmation: true,
    },
    glutenFree: {
      status: 'likely-incompatible',
      reason: 'Soy sauce contains wheat. Vinegar and mirin may also contain gluten.',
      needsConfirmation: true,
    },
  },
  allergenAssessment: [
    {
      allergen: 'fish',
      likelihood: 'high',
      evidence: 'Core ingredient of sushi platter.',
      needsConfirmation: false,
    },
    {
      allergen: 'shellfish',
      likelihood: 'high',
      evidence: 'Assorted platters commonly include shrimp, crab, or scallop.',
      needsConfirmation: true,
    },
    {
      allergen: 'shrimp',
      likelihood: 'high',
      evidence: 'Ebi (shrimp) is a standard sushi item.',
      needsConfirmation: true,
    },
    {
      allergen: 'wheat',
      likelihood: 'high',
      evidence: 'Soy sauce contains wheat.',
      needsConfirmation: false,
    },
    {
      allergen: 'soy',
      likelihood: 'high',
      evidence: 'Soy sauce is a standard condiment.',
      needsConfirmation: false,
    },
    {
      allergen: 'egg',
      likelihood: 'medium',
      evidence: 'Tamagoyaki (egg roll) is often included in assorted platters.',
      needsConfirmation: true,
    },
  ],
  confidence: 'medium',
  sourceText: '寿司盛り合わせ ¥1,500',
  boundingBox: null,
  verificationQuestions: [
    {
      japanese: 'このお寿司にえびは入っていますか？',
      translation: 'Does this sushi platter include shrimp?',
      category: 'allergen',
    },
    {
      japanese: '生魚が含まれていますか？',
      translation: 'Does this dish contain raw fish?',
      category: 'preparation',
    },
    {
      japanese: 'わさびなしにできますか？',
      translation: 'Can it be prepared without wasabi?',
      category: 'preparation',
    },
  ],
};

const MOCK_TEMPURA: MenuItem = {
  id: 'mock-tempura',
  originalName: '天ぷら盛り合わせ',
  pronunciation: 'Tenpura Moriawase',
  translatedName: 'Assorted Tempura',
  description:
    'Lightly battered and deep-fried seafood and vegetables. Typically served with tentsuyu dipping sauce and grated daikon radish.',
  category: 'fried',
  detectedPrice: '¥1,200',
  currency: 'JPY',
  ingredients: [
    {
      name: '衣（小麦粉・卵・水）',
      normalizedIngredient: 'batter (wheat flour, egg, water)',
      likelihood: 'high',
      evidence: 'Standard tempura batter contains wheat and egg',
      confidence: 'high',
    },
    {
      name: 'えび',
      normalizedIngredient: 'shrimp',
      likelihood: 'high',
      evidence: 'Ebi tempura is the most common tempura item',
      confidence: 'high',
    },
    {
      name: '野菜類',
      normalizedIngredient: 'assorted vegetables',
      likelihood: 'high',
      evidence: 'Standard assorted tempura content',
      confidence: 'high',
    },
    {
      name: '揚げ油',
      normalizedIngredient: 'frying oil (may be shared)',
      likelihood: 'high',
      evidence: 'Deep-fried dish',
      confidence: 'high',
    },
    {
      name: '天つゆ（だし・醤油・みりん）',
      normalizedIngredient: 'tentsuyu dipping sauce (dashi, soy sauce, mirin)',
      likelihood: 'high',
      evidence: 'Standard dipping sauce for tempura',
      confidence: 'high',
    },
  ],
  preparationMethods: ['deep-fried', 'battered'],
  flavorProfile: 'Light and crispy with a delicate flavor. Not greasy when fresh.',
  spiceLevel: 'none',
  servingTemperature: 'hot',
  mayContainRawIngredients: false,
  dietaryAssessment: {
    vegetarian: {
      status: 'uncertain',
      reason:
        'May include shrimp or fish. Dipping sauce (tentsuyu) typically contains fish-based dashi. Please confirm.',
      needsConfirmation: true,
    },
    vegan: {
      status: 'likely-incompatible',
      reason: 'Batter contains egg. Dipping sauce likely contains fish-based dashi.',
      needsConfirmation: false,
    },
    halal: {
      status: 'uncertain',
      reason:
        'Contains shrimp and fish (generally permissible), but mirin (contains alcohol) and shared frying oil require confirmation.',
      needsConfirmation: true,
    },
    noPork: {
      status: 'uncertain',
      reason: 'No pork expected, but shared frying oil may have been used with pork dishes.',
      needsConfirmation: true,
    },
    noBeef: {
      status: 'uncertain',
      reason: 'No beef expected, but shared equipment is possible.',
      needsConfirmation: true,
    },
    pescatarian: {
      status: 'uncertain',
      reason: 'May include seafood. Confirm no meat is included.',
      needsConfirmation: true,
    },
    glutenFree: {
      status: 'likely-incompatible',
      reason: 'Tempura batter is made from wheat flour.',
      needsConfirmation: false,
    },
  },
  allergenAssessment: [
    {
      allergen: 'wheat',
      likelihood: 'high',
      evidence: 'Tempura batter is made from wheat flour.',
      needsConfirmation: false,
    },
    {
      allergen: 'egg',
      likelihood: 'high',
      evidence: 'Egg is a standard ingredient in tempura batter.',
      needsConfirmation: false,
    },
    {
      allergen: 'shrimp',
      likelihood: 'high',
      evidence: 'Shrimp (ebi) tempura is the most common item in assorted tempura.',
      needsConfirmation: true,
    },
    {
      allergen: 'fish',
      likelihood: 'medium',
      evidence: 'Fish-based dashi is typically used in tentsuyu dipping sauce.',
      needsConfirmation: true,
    },
    {
      allergen: 'soy',
      likelihood: 'high',
      evidence: 'Soy sauce is used in the dipping sauce.',
      needsConfirmation: false,
    },
    {
      allergen: 'sesame',
      likelihood: 'low',
      evidence: 'Some restaurants use sesame oil for frying.',
      needsConfirmation: true,
    },
  ],
  confidence: 'high',
  sourceText: '天ぷら盛り合わせ ¥1,200',
  boundingBox: null,
  verificationQuestions: [
    {
      japanese: 'この天ぷらにえびは入っていますか？',
      translation: 'Does this tempura include shrimp?',
      category: 'allergen',
    },
    {
      japanese: '揚げ油は他の料理と共用していますか？',
      translation: 'Is the frying oil shared with other dishes?',
      category: 'preparation',
    },
    {
      japanese: '天つゆにはだしが入っていますか？魚のだしですか？',
      translation: 'Does the dipping sauce contain dashi? Is it fish-based?',
      category: 'allergen',
    },
    {
      japanese: '衣に卵は使われていますか？',
      translation: 'Does the batter contain egg?',
      category: 'allergen',
    },
  ],
};

const MOCK_OYAKODON: MenuItem = {
  id: 'mock-oyakodon',
  originalName: '親子丼',
  pronunciation: 'Oyakodon',
  translatedName: 'Chicken and Egg Rice Bowl',
  description:
    'A donburi rice bowl with chicken and beaten egg simmered together in a sweet-savory dashi and soy sauce broth, served over steamed rice. The name "oyako" (親子) means parent and child, referring to chicken and egg.',
  category: 'rice-bowl',
  detectedPrice: '¥850',
  currency: 'JPY',
  ingredients: [
    {
      name: '鶏肉',
      normalizedIngredient: 'chicken',
      likelihood: 'high',
      evidence: 'Core ingredient of oyakodon',
      confidence: 'high',
    },
    {
      name: '卵',
      normalizedIngredient: 'egg',
      likelihood: 'high',
      evidence: 'Core ingredient of oyakodon',
      confidence: 'high',
    },
    {
      name: '白米',
      normalizedIngredient: 'white rice',
      likelihood: 'high',
      evidence: 'Donburi is served over rice',
      confidence: 'high',
    },
    {
      name: '醤油・みりん・だし',
      normalizedIngredient: 'soy sauce, mirin, dashi',
      likelihood: 'high',
      evidence: 'Standard seasoning for oyakodon',
      confidence: 'high',
    },
    {
      name: '玉ねぎ',
      normalizedIngredient: 'onion',
      likelihood: 'high',
      evidence: 'Standard ingredient',
      confidence: 'high',
    },
  ],
  preparationMethods: ['simmered', 'served over rice'],
  flavorProfile: 'Sweet and savory with a soft, silky egg texture.',
  spiceLevel: 'none',
  servingTemperature: 'hot',
  mayContainRawIngredients: true,
  dietaryAssessment: {
    vegetarian: {
      status: 'likely-incompatible',
      reason: 'Contains chicken.',
      needsConfirmation: false,
    },
    vegan: {
      status: 'likely-incompatible',
      reason: 'Contains chicken and egg.',
      needsConfirmation: false,
    },
    halal: {
      status: 'uncertain',
      reason:
        'Contains chicken (halal permissibility depends on slaughter method) and mirin (contains alcohol). Please confirm.',
      needsConfirmation: true,
    },
    noPork: {
      status: 'uncertain',
      reason: 'No pork expected, but shared kitchen equipment may be used. Please confirm.',
      needsConfirmation: true,
    },
    noBeef: {
      status: 'uncertain',
      reason: 'No beef expected. Please confirm.',
      needsConfirmation: true,
    },
    pescatarian: {
      status: 'likely-incompatible',
      reason: 'Contains chicken.',
      needsConfirmation: false,
    },
    glutenFree: {
      status: 'likely-incompatible',
      reason: 'Soy sauce and mirin contain wheat and gluten.',
      needsConfirmation: false,
    },
  },
  allergenAssessment: [
    {
      allergen: 'egg',
      likelihood: 'high',
      evidence: 'Egg is a core ingredient of oyakodon.',
      needsConfirmation: false,
    },
    {
      allergen: 'soy',
      likelihood: 'high',
      evidence: 'Soy sauce is a standard seasoning.',
      needsConfirmation: false,
    },
    {
      allergen: 'wheat',
      likelihood: 'high',
      evidence: 'Soy sauce and mirin typically contain wheat.',
      needsConfirmation: false,
    },
    {
      allergen: 'fish',
      likelihood: 'medium',
      evidence: 'Dashi broth is often made from fish (bonito flakes).',
      needsConfirmation: true,
    },
  ],
  confidence: 'high',
  sourceText: '親子丼 ¥850',
  boundingBox: null,
  verificationQuestions: [
    {
      japanese: 'だしは何で取っていますか？魚（かつお）ですか？',
      translation: 'What is the dashi broth made from? Is it fish (bonito)?',
      category: 'allergen',
    },
    {
      japanese: '卵は半熟ですか？完全に火が通っていますか？',
      translation: 'Is the egg soft-cooked or fully cooked?',
      category: 'preparation',
    },
    {
      japanese: 'みりんはアルコール分が含まれていますか？',
      translation: 'Does the mirin contain alcohol?',
      category: 'dietary',
    },
  ],
};

const MOCK_TONKATSU: MenuItem = {
  id: 'mock-tonkatsu',
  originalName: '豚カツ',
  pronunciation: 'Tonkatsu',
  translatedName: 'Breaded Deep-Fried Pork Cutlet',
  description:
    'A thick pork loin or fillet coated in panko breadcrumbs and deep-fried until golden. Served with shredded cabbage, rice, miso soup, and tonkatsu sauce.',
  category: 'main',
  detectedPrice: '¥1,200',
  currency: 'JPY',
  ingredients: [
    {
      name: '豚肉',
      normalizedIngredient: 'pork',
      likelihood: 'high',
      evidence: 'Dish name contains 豚 (pork)',
      confidence: 'high',
    },
    {
      name: 'パン粉（小麦）',
      normalizedIngredient: 'panko breadcrumbs (wheat)',
      likelihood: 'high',
      evidence: 'Standard tonkatsu coating',
      confidence: 'high',
    },
    {
      name: '卵',
      normalizedIngredient: 'egg',
      likelihood: 'high',
      evidence: 'Used in the breading process',
      confidence: 'high',
    },
    {
      name: '揚げ油',
      normalizedIngredient: 'frying oil',
      likelihood: 'high',
      evidence: 'Deep-fried dish',
      confidence: 'high',
    },
    {
      name: 'ソース（小麦・大豆）',
      normalizedIngredient: 'tonkatsu sauce (wheat, soy)',
      likelihood: 'high',
      evidence: 'Standard condiment',
      confidence: 'high',
    },
  ],
  preparationMethods: ['deep-fried', 'breaded'],
  flavorProfile: 'Crispy, savory exterior with tender, juicy pork inside.',
  spiceLevel: 'none',
  servingTemperature: 'hot',
  mayContainRawIngredients: false,
  dietaryAssessment: {
    vegetarian: {
      status: 'likely-incompatible',
      reason: 'Contains pork.',
      needsConfirmation: false,
    },
    vegan: {
      status: 'likely-incompatible',
      reason: 'Contains pork and egg.',
      needsConfirmation: false,
    },
    halal: {
      status: 'likely-incompatible',
      reason: 'Contains pork. Not compatible with halal requirements.',
      needsConfirmation: false,
    },
    noPork: {
      status: 'likely-incompatible',
      reason: 'Dish name 豚カツ contains 豚 (pork). This dish is made with pork.',
      needsConfirmation: false,
    },
    noBeef: {
      status: 'uncertain',
      reason: 'Primary ingredient is pork. Shared fryer may be used with beef dishes.',
      needsConfirmation: true,
    },
    pescatarian: {
      status: 'likely-incompatible',
      reason: 'Contains pork.',
      needsConfirmation: false,
    },
    glutenFree: {
      status: 'likely-incompatible',
      reason: 'Coated in wheat-based panko breadcrumbs.',
      needsConfirmation: false,
    },
  },
  allergenAssessment: [
    {
      allergen: 'wheat',
      likelihood: 'high',
      evidence: 'Panko breadcrumbs and tonkatsu sauce contain wheat.',
      needsConfirmation: false,
    },
    {
      allergen: 'egg',
      likelihood: 'high',
      evidence: 'Egg is used in the breading process.',
      needsConfirmation: false,
    },
    {
      allergen: 'soy',
      likelihood: 'high',
      evidence: 'Tonkatsu sauce and miso soup typically contain soy.',
      needsConfirmation: false,
    },
    {
      allergen: 'sesame',
      likelihood: 'low',
      evidence: 'Some restaurants use sesame oil.',
      needsConfirmation: true,
    },
  ],
  confidence: 'high',
  sourceText: '豚カツ ¥1,200',
  boundingBox: null,
  verificationQuestions: [
    {
      japanese: '豚肉が含まれています。豚肉を食べられない場合はご注文をお控えください。',
      translation: 'This dish contains pork. Please do not order if you cannot eat pork.',
      category: 'dietary',
    },
    {
      japanese: '揚げ油は他の料理と共用していますか？',
      translation: 'Is the frying oil shared with other dishes?',
      category: 'preparation',
    },
    {
      japanese: '小麦アレルギーがあります。この料理に小麦は含まれていますか？',
      translation: 'I have a wheat allergy. Does this dish contain wheat?',
      category: 'allergen',
    },
  ],
};

const MOCK_SOBA: MenuItem = {
  id: 'mock-soba',
  originalName: '天ぷらそば',
  pronunciation: 'Tenpura Soba',
  translatedName: 'Soba Noodles with Tempura',
  description:
    'Buckwheat noodles served in a dashi-based broth with tempura on top. A classic Japanese noodle dish.',
  category: 'noodle',
  detectedPrice: '¥900',
  currency: 'JPY',
  ingredients: [
    {
      name: 'そば粉・小麦粉',
      normalizedIngredient: 'buckwheat flour and wheat flour',
      likelihood: 'high',
      evidence: 'Soba noodles often contain both buckwheat and wheat',
      confidence: 'high',
    },
    {
      name: '天ぷら（えび・野菜）',
      normalizedIngredient: 'tempura (shrimp, vegetables)',
      likelihood: 'high',
      evidence: 'Tenpura soba topping',
      confidence: 'high',
    },
    {
      name: 'だし（魚系）',
      normalizedIngredient: 'dashi broth (fish-based)',
      likelihood: 'high',
      evidence: 'Japanese soba broth is typically fish-based',
      confidence: 'high',
    },
    {
      name: '醤油',
      normalizedIngredient: 'soy sauce',
      likelihood: 'high',
      evidence: 'Standard soba seasoning',
      confidence: 'high',
    },
  ],
  preparationMethods: ['boiled', 'served in broth'],
  flavorProfile: 'Light, savory dashi broth with earthy buckwheat noodles.',
  spiceLevel: 'none',
  servingTemperature: 'hot',
  mayContainRawIngredients: false,
  dietaryAssessment: {
    vegetarian: {
      status: 'likely-incompatible',
      reason: 'Broth is typically made from fish-based dashi (bonito flakes). Contains shrimp tempura.',
      needsConfirmation: true,
    },
    vegan: {
      status: 'likely-incompatible',
      reason: 'Contains fish-based dashi, shrimp, and egg in tempura batter.',
      needsConfirmation: false,
    },
    halal: {
      status: 'uncertain',
      reason:
        'Fish and shrimp are generally permissible, but mirin (alcohol) in the broth requires confirmation.',
      needsConfirmation: true,
    },
    noPork: {
      status: 'uncertain',
      reason: 'No pork expected, but shared equipment is possible.',
      needsConfirmation: true,
    },
    noBeef: {
      status: 'uncertain',
      reason: 'No beef expected. Please confirm.',
      needsConfirmation: true,
    },
    pescatarian: {
      status: 'uncertain',
      reason: 'Contains fish-based dashi and shrimp. Confirm no meat is used.',
      needsConfirmation: true,
    },
    glutenFree: {
      status: 'likely-incompatible',
      reason: 'Most soba noodles contain wheat in addition to buckwheat. Soy sauce contains wheat.',
      needsConfirmation: false,
    },
  },
  allergenAssessment: [
    {
      allergen: 'buckwheat',
      likelihood: 'high',
      evidence: 'Soba noodles are made from buckwheat.',
      needsConfirmation: false,
    },
    {
      allergen: 'wheat',
      likelihood: 'high',
      evidence: 'Most soba noodles contain wheat. Soy sauce and tempura batter also contain wheat.',
      needsConfirmation: false,
    },
    {
      allergen: 'shrimp',
      likelihood: 'high',
      evidence: 'Shrimp tempura is a common topping.',
      needsConfirmation: true,
    },
    {
      allergen: 'fish',
      likelihood: 'high',
      evidence: 'Dashi broth is typically made from bonito fish flakes (katsuobushi).',
      needsConfirmation: false,
    },
    {
      allergen: 'egg',
      likelihood: 'high',
      evidence: 'Tempura batter typically contains egg.',
      needsConfirmation: false,
    },
    {
      allergen: 'soy',
      likelihood: 'high',
      evidence: 'Soy sauce is used in the broth.',
      needsConfirmation: false,
    },
  ],
  confidence: 'high',
  sourceText: '天ぷらそば ¥900',
  boundingBox: null,
  verificationQuestions: [
    {
      japanese: 'そばには小麦粉も含まれていますか？',
      translation: 'Do the soba noodles contain wheat flour as well?',
      category: 'allergen',
    },
    {
      japanese: 'だしはかつお（魚）から取っていますか？',
      translation: 'Is the dashi broth made from bonito (fish)?',
      category: 'allergen',
    },
    {
      japanese: '天ぷらにえびは入っていますか？',
      translation: 'Does the tempura include shrimp?',
      category: 'allergen',
    },
  ],
};

const MOCK_OKONOMIYAKI: MenuItem = {
  id: 'mock-okonomiyaki',
  originalName: 'お好み焼き',
  pronunciation: 'Okonomiyaki',
  translatedName: 'Japanese Savory Pancake',
  description:
    'A savory pancake made with wheat flour batter, cabbage, egg, and various toppings such as pork belly, seafood, or cheese. Topped with okonomiyaki sauce, mayonnaise, bonito flakes, and aonori (green seaweed flakes).',
  category: 'main',
  detectedPrice: '¥980',
  currency: 'JPY',
  ingredients: [
    {
      name: '小麦粉',
      normalizedIngredient: 'wheat flour',
      likelihood: 'high',
      evidence: 'Core ingredient of okonomiyaki batter',
      confidence: 'high',
    },
    {
      name: '卵',
      normalizedIngredient: 'egg',
      likelihood: 'high',
      evidence: 'Core ingredient of okonomiyaki batter',
      confidence: 'high',
    },
    {
      name: 'キャベツ',
      normalizedIngredient: 'cabbage',
      likelihood: 'high',
      evidence: 'Core ingredient',
      confidence: 'high',
    },
    {
      name: '豚バラ肉',
      normalizedIngredient: 'pork belly',
      likelihood: 'high',
      evidence: 'Most common okonomiyaki topping',
      confidence: 'medium',
    },
    {
      name: 'マヨネーズ・ソース',
      normalizedIngredient: 'mayonnaise and okonomiyaki sauce',
      likelihood: 'high',
      evidence: 'Standard toppings',
      confidence: 'high',
    },
    {
      name: 'かつおぶし',
      normalizedIngredient: 'bonito flakes (fish)',
      likelihood: 'high',
      evidence: 'Standard topping for okonomiyaki',
      confidence: 'high',
    },
  ],
  preparationMethods: ['pan-fried', 'grilled'],
  flavorProfile: 'Savory and rich with sweet sauce, creamy mayonnaise, and smoky bonito flakes.',
  spiceLevel: 'none',
  servingTemperature: 'hot',
  mayContainRawIngredients: false,
  dietaryAssessment: {
    vegetarian: {
      status: 'likely-incompatible',
      reason: 'Commonly contains pork belly and bonito flakes (fish).',
      needsConfirmation: true,
    },
    vegan: {
      status: 'likely-incompatible',
      reason: 'Contains egg, pork, fish (bonito), and mayonnaise.',
      needsConfirmation: false,
    },
    halal: {
      status: 'likely-incompatible',
      reason: 'Commonly contains pork belly.',
      needsConfirmation: false,
    },
    noPork: {
      status: 'likely-incompatible',
      reason: 'Pork belly (豚バラ) is the most common filling.',
      needsConfirmation: true,
    },
    noBeef: {
      status: 'uncertain',
      reason: 'No beef expected, but shared equipment is possible.',
      needsConfirmation: true,
    },
    pescatarian: {
      status: 'uncertain',
      reason: 'May contain pork. Can sometimes be ordered with seafood only — please confirm.',
      needsConfirmation: true,
    },
    glutenFree: {
      status: 'likely-incompatible',
      reason: 'Main batter is made from wheat flour.',
      needsConfirmation: false,
    },
  },
  allergenAssessment: [
    {
      allergen: 'wheat',
      likelihood: 'high',
      evidence: 'Wheat flour is the primary batter ingredient.',
      needsConfirmation: false,
    },
    {
      allergen: 'egg',
      likelihood: 'high',
      evidence: 'Egg is a core ingredient in batter and mayonnaise.',
      needsConfirmation: false,
    },
    {
      allergen: 'fish',
      likelihood: 'high',
      evidence: 'Bonito flakes (katsuobushi) are a standard topping.',
      needsConfirmation: false,
    },
    {
      allergen: 'soy',
      likelihood: 'high',
      evidence: 'Okonomiyaki sauce and soy sauce contain soy.',
      needsConfirmation: false,
    },
    {
      allergen: 'milk',
      likelihood: 'low',
      evidence: 'Some recipes include milk in the batter.',
      needsConfirmation: true,
    },
  ],
  confidence: 'high',
  sourceText: 'お好み焼き ¥980',
  boundingBox: null,
  verificationQuestions: [
    {
      japanese: '豚肉は入っていますか？豚肉なしで作れますか？',
      translation: 'Does this contain pork? Can it be made without pork?',
      category: 'dietary',
    },
    {
      japanese: 'かつおぶしはかかっていますか？',
      translation: 'Are bonito flakes (fish) used as a topping?',
      category: 'allergen',
    },
  ],
};

const MOCK_CURRY: MenuItem = {
  id: 'mock-curry',
  originalName: 'カレーライス',
  pronunciation: 'Karē Raisu',
  translatedName: 'Japanese Curry Rice',
  description:
    'A mild, thick Japanese-style curry served over steamed white rice. Typically contains meat (often pork or chicken), potatoes, carrots, and onion. Japanese curry is milder and sweeter than Indian curry.',
  category: 'main',
  detectedPrice: '¥800',
  currency: 'JPY',
  ingredients: [
    {
      name: '小麦粉（ルー）',
      normalizedIngredient: 'wheat flour (curry roux)',
      likelihood: 'high',
      evidence: 'Japanese curry roux contains wheat',
      confidence: 'high',
    },
    {
      name: '肉類（豚・鶏・牛の可能性）',
      normalizedIngredient: 'meat (pork, chicken, or beef — varies)',
      likelihood: 'high',
      evidence: 'Standard Japanese curry ingredient',
      confidence: 'medium',
    },
    {
      name: 'じゃがいも・にんじん・玉ねぎ',
      normalizedIngredient: 'potato, carrot, onion',
      likelihood: 'high',
      evidence: 'Standard Japanese curry vegetables',
      confidence: 'high',
    },
    {
      name: '白米',
      normalizedIngredient: 'white rice',
      likelihood: 'high',
      evidence: 'Curry rice is served over steamed rice',
      confidence: 'high',
    },
    {
      name: 'カレールー（香辛料・乳成分の可能性）',
      normalizedIngredient: 'curry roux (spices, may contain dairy)',
      likelihood: 'high',
      evidence: 'Commercial curry roux often contains milk ingredients',
      confidence: 'medium',
    },
  ],
  preparationMethods: ['simmered', 'served over rice'],
  flavorProfile: 'Mild, slightly sweet, and savory. Less spicy than Indian curry.',
  spiceLevel: 'mild',
  servingTemperature: 'hot',
  mayContainRawIngredients: false,
  dietaryAssessment: {
    vegetarian: {
      status: 'uncertain',
      reason:
        'Typically contains meat. Vegetarian curry exists but must be specifically requested. Curry roux may contain animal-derived ingredients.',
      needsConfirmation: true,
    },
    vegan: {
      status: 'likely-incompatible',
      reason: 'Usually contains meat. Curry roux often contains dairy and animal-derived ingredients.',
      needsConfirmation: false,
    },
    halal: {
      status: 'uncertain',
      reason:
        'May contain pork. The type of meat and whether it is halal-certified must be confirmed.',
      needsConfirmation: true,
    },
    noPork: {
      status: 'uncertain',
      reason:
        'The type of meat varies by restaurant (pork, chicken, or beef). Please confirm the specific meat used.',
      needsConfirmation: true,
    },
    noBeef: {
      status: 'uncertain',
      reason: 'Beef is sometimes used. Please confirm.',
      needsConfirmation: true,
    },
    pescatarian: {
      status: 'likely-incompatible',
      reason: 'Typically contains meat.',
      needsConfirmation: true,
    },
    glutenFree: {
      status: 'likely-incompatible',
      reason: 'Japanese curry roux is made from wheat flour.',
      needsConfirmation: false,
    },
  },
  allergenAssessment: [
    {
      allergen: 'wheat',
      likelihood: 'high',
      evidence: 'Japanese curry roux is made from wheat flour.',
      needsConfirmation: false,
    },
    {
      allergen: 'milk',
      likelihood: 'medium',
      evidence: 'Commercial curry roux often contains milk or dairy derivatives.',
      needsConfirmation: true,
    },
    {
      allergen: 'soy',
      likelihood: 'medium',
      evidence: 'Soy sauce or soy-derived ingredients may be used.',
      needsConfirmation: true,
    },
    {
      allergen: 'egg',
      likelihood: 'low',
      evidence: 'Some curry roux products contain egg.',
      needsConfirmation: true,
    },
  ],
  confidence: 'medium',
  sourceText: 'カレーライス ¥800',
  boundingBox: null,
  verificationQuestions: [
    {
      japanese: 'このカレーのお肉は何ですか？豚肉・鶏肉・牛肉？',
      translation: 'What meat is in this curry? Pork, chicken, or beef?',
      category: 'dietary',
    },
    {
      japanese: 'カレールーに乳製品（牛乳・バター）は含まれていますか？',
      translation: 'Does the curry roux contain dairy products (milk, butter)?',
      category: 'allergen',
    },
    {
      japanese: '小麦アレルギーがあります。このカレーに小麦は入っていますか？',
      translation: 'I have a wheat allergy. Does this curry contain wheat?',
      category: 'allergen',
    },
  ],
};

const SAMPLE_DISHES: MenuItem[] = [
  MOCK_RAMEN,
  MOCK_TONKATSU,
  MOCK_TEMPURA,
  MOCK_OYAKODON,
  MOCK_SOBA,
  MOCK_OKONOMIYAKI,
  MOCK_CURRY,
  MOCK_SUSHI,
];

function getSampleDishes(count = 3): MenuItem[] {
  const shuffled = [...SAMPLE_DISHES].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, Math.min(count, shuffled.length));
}

function buildSafetyWarnings(items: MenuItem[]): string[] {
  const warnings: string[] = [
    'This analysis is AI-generated and may not be accurate. Always confirm with restaurant staff.',
    'Invisible ingredients such as dashi, cooking alcohol (mirin/sake), and shared equipment are not reflected in this analysis.',
  ];

  const hasSevereAllergens = items.some((item) =>
    item.allergenAssessment.some(
      (a) => a.likelihood === 'high' && ['buckwheat', 'peanut', 'shrimp', 'crab'].includes(a.allergen)
    )
  );

  if (hasSevereAllergens) {
    warnings.push(
      'This analysis detected potentially severe allergens. If you have a serious allergy, do not rely on this analysis alone — always ask restaurant staff directly.'
    );
  }

  return warnings;
}

export class MockMenuVisionProvider implements MenuVisionProvider {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  async analyzeImage(_imageBase64: string, _request: AnalysisRequest): Promise<MenuAnalysis> {
    await new Promise((resolve) => setTimeout(resolve, 1500));

    const items = getSampleDishes(3);
    const warnings = buildSafetyWarnings(items);

    return {
      id: `mock-${Date.now()}`,
      sourceImageUrl: '',
      detectedLanguage: 'ja',
      imageType: 'paper-menu',
      extractedText: items.map((i) => i.sourceText).join('\n'),
      menuItems: items,
      warnings,
      overallConfidence: 'medium',
      createdAt: new Date().toISOString(),
    };
  }

  async healthCheck(): Promise<boolean> {
    return true;
  }
}

export { SAMPLE_DISHES, MOCK_TONKATSU, MOCK_RAMEN, MOCK_SOBA, MOCK_TEMPURA };
