import { NextRequest, NextResponse } from 'next/server';
import { getMenuVisionProvider } from '@/lib/ai';
import { addSafetyWarnings } from '@/lib/safety/disclaimers';
import { MenuAnalysisSchema, AnalysisRequestSchema } from '@/lib/schemas/menu';
import { isAllowedMimeType } from '@/lib/image/validate';

const MAX_SIZE_BYTES = 8 * 1024 * 1024;

export async function POST(req: NextRequest): Promise<NextResponse> {
  try {
    const formData = await req.formData();

    const image = formData.get('image');
    const locale = formData.get('locale') as string | null;
    const dietaryPrefsRaw = formData.get('dietaryPreferences') as string | null;
    const allergiesRaw = formData.get('allergies') as string | null;
    const correctedOcr = formData.get('correctedOcrText') as string | null;
    const analysisMode = formData.get('analysisMode') as string | null;

    if (!image || !(image instanceof Blob)) {
      return NextResponse.json({ error: 'No image provided' }, { status: 400 });
    }

    // Security: validate size
    if (image.size > MAX_SIZE_BYTES) {
      return NextResponse.json({ error: 'File too large (max 8MB)' }, { status: 413 });
    }

    // Security: validate MIME type (don't trust file extension)
    const mimeType = image.type;
    if (!isAllowedMimeType(mimeType)) {
      return NextResponse.json(
        { error: 'Unsupported file type. Use JPEG, PNG, or WebP.' },
        { status: 415 }
      );
    }

    // Parse and validate request metadata
    let dietaryPreferences: string[] = [];
    let allergies: string[] = [];
    try {
      if (dietaryPrefsRaw) dietaryPreferences = JSON.parse(dietaryPrefsRaw);
      if (allergiesRaw) allergies = JSON.parse(allergiesRaw);
    } catch {
      // Non-critical, use defaults
    }

    const requestValidation = AnalysisRequestSchema.safeParse({
      locale: locale ?? 'en',
      dietaryPreferences,
      allergies,
      correctedOcrText: correctedOcr ?? undefined,
      analysisMode: analysisMode ?? 'full',
    });

    if (!requestValidation.success) {
      return NextResponse.json({ error: 'Invalid request parameters' }, { status: 400 });
    }

    // Convert image to base64 (never log image content)
    const arrayBuffer = await image.arrayBuffer();
    const base64 = Buffer.from(arrayBuffer).toString('base64');

    const provider = getMenuVisionProvider();
    const rawAnalysis = await provider.analyzeImage(base64, requestValidation.data);

    // Add safety warnings unconditionally
    const analysis = addSafetyWarnings(rawAnalysis);

    // Validate AI output against schema
    const validated = MenuAnalysisSchema.safeParse(analysis);
    if (!validated.success) {
      console.error('AI response failed schema validation');
      return NextResponse.json({ error: 'Invalid analysis response' }, { status: 500 });
    }

    return NextResponse.json(validated.data);
  } catch (err) {
    // Never expose internal error details or secrets to client
    console.error('analyze-menu error:', err instanceof Error ? err.message : 'unknown');
    return NextResponse.json(
      { error: 'Analysis failed. Please try again.' },
      { status: 500 }
    );
  }
}
