import type { MenuAnalysis } from '@/types/menu';

const BASE_WARNINGS = [
  'This analysis is AI-generated and does not guarantee ingredient accuracy, food safety, or allergen absence.',
  'Always confirm with restaurant staff before ordering if you have allergies or dietary restrictions.',
  'Invisible ingredients such as dashi broth, mirin, cooking sake, and shared equipment are not always detectable from images.',
];

export function addSafetyWarnings(analysis: MenuAnalysis): MenuAnalysis {
  const existingWarnings = new Set(analysis.warnings);
  const additionalWarnings: string[] = [];

  for (const warning of BASE_WARNINGS) {
    if (!existingWarnings.has(warning)) {
      additionalWarnings.push(warning);
    }
  }

  const hasSevereAllergen = analysis.menuItems.some((item) =>
    item.allergenAssessment.some(
      (a) =>
        a.likelihood === 'high' &&
        ['buckwheat', 'peanut', 'shrimp', 'crab'].includes(a.allergen)
    )
  );

  if (hasSevereAllergen) {
    const severeWarning =
      'One or more dishes may contain a highly allergenic ingredient. If you have a severe allergy, do not rely on this analysis — ask restaurant staff directly.';
    if (!existingWarnings.has(severeWarning)) {
      additionalWarnings.push(severeWarning);
    }
  }

  return {
    ...analysis,
    warnings: [...analysis.warnings, ...additionalWarnings],
  };
}

export function getDisclaimerText(locale: string): string {
  const disclaimers: Record<string, string> = {
    en: 'This service provides AI-generated estimates and does not guarantee ingredients, food safety, or the absence of allergens. If you have food allergies or religious dietary requirements, always confirm directly with the restaurant staff.',
    ja: '本サービスの解析結果はAIによる推定であり、食品の成分、安全性、アレルゲンの有無を保証するものではありません。食物アレルギーや宗教上の食事制限がある場合は、必ず店舗スタッフへ直接確認してください。',
    es: 'Este servicio ofrece estimaciones generadas por inteligencia artificial y no garantiza los ingredientes, la seguridad alimentaria ni la ausencia de alérgenos. Si tiene alergias alimentarias o restricciones religiosas, confirme siempre la información directamente con el personal del establecimiento.',
    'zh-CN':
      '本服务提供的是AI生成的估计结果，不保证食材、食品安全或过敏原的缺失。如您有食物过敏或宗教饮食限制，请务必直接向餐厅工作人员确认。',
    ko: '이 서비스는 AI가 생성한 추정 정보를 제공하며, 재료, 식품 안전성 또는 알레르겐의 부재를 보장하지 않습니다. 식품 알레르기나 종교적 식이 제한이 있는 경우 반드시 음식점 직원에게 직접 확인하세요.',
  };
  return disclaimers[locale] ?? disclaimers['en'];
}
