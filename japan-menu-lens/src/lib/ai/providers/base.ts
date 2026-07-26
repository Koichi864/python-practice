import type { MenuAnalysis, AnalysisRequest } from '@/types/menu';

export interface MenuVisionProvider {
  analyzeImage(imageBase64: string, request: AnalysisRequest): Promise<MenuAnalysis>;
  healthCheck(): Promise<boolean>;
}
