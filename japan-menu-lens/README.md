# Japan Menu Lens

A multilingual Japanese restaurant menu analysis app for foreign tourists in Japan. Point your camera at any Japanese menu and instantly get translated dish names, allergen warnings, and dietary compatibility assessments in your language.

## Features

- **5 Languages**: English, Japanese, Spanish (internacional), Simplified Chinese, Korean
- **AI Menu Analysis**: Camera capture or file upload — instant dish breakdown
- **Safety-First Design**: Allergens marked `uncertain`/`unknown` by default; never asserts ingredient absence
- **Dietary Filters**: Vegetarian, vegan, halal, no-pork, no-beef, gluten-free, pescatarian
- **Staff Communication Cards**: Large Japanese text + TTS for restaurant staff
- **History & Favorites**: All stored locally in your browser (no account needed)
- **Mock Mode**: Fully functional without any AI API key (great for development)

## Quick Start

```bash
cd japan-menu-lens
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — it redirects to `/en` automatically.

No API key needed in mock mode (the default).

## Project Structure

```
japan-menu-lens/
├── messages/               # i18n translations
│   ├── en.json
│   ├── ja.json
│   ├── es.json
│   ├── zh-CN.json
│   └── ko.json
├── src/
│   ├── app/
│   │   ├── [locale]/       # Localized pages
│   │   │   ├── page.tsx        # Home
│   │   │   ├── analyze/        # Upload + analysis flow
│   │   │   ├── result/         # Analysis results
│   │   │   ├── history/        # Past analyses
│   │   │   ├── favorites/      # Saved dishes
│   │   │   └── settings/       # Dietary preferences
│   │   └── api/
│   │       └── analyze-menu/   # POST endpoint (server-side AI call)
│   ├── components/         # UI components
│   ├── lib/
│   │   ├── ai/             # AI provider abstraction (mock + OpenAI)
│   │   ├── image/          # Validation, compression, EXIF stripping
│   │   ├── safety/         # Disclaimer text, safety warnings
│   │   ├── schemas/        # Zod schemas for all data structures
│   │   └── storage/        # localStorage for history/favorites/prefs
│   └── types/              # TypeScript types
└── src/__tests__/          # Vitest test suite
```

## Environment Variables

Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

| Variable | Default | Description |
|---|---|---|
| `AI_PROVIDER` | `mock` | `mock` or `openai` |
| `AI_API_KEY` | _(empty)_ | OpenAI API key (leave empty for mock mode) |
| `AI_MODEL` | `gpt-4o` | OpenAI model to use |
| `MAX_IMAGE_SIZE_MB` | `8` | Maximum image upload size |
| `NEXT_PUBLIC_DEFAULT_LOCALE` | `en` | Default locale for new visitors |

## Development Commands

```bash
npm run dev          # Start development server
npm run build        # Production build
npm run type-check   # TypeScript type checking
npm run lint         # ESLint
npm run test         # Run test suite (Vitest)
npm run test:watch   # Watch mode
```

## AI Provider

### Mock Mode (default)

No setup needed. Returns realistic sample data for 7 Japanese dishes:
- 豚骨ラーメン (Tonkotsu Ramen) — pork, not halal
- 寿司盛り合わせ (Sushi Platter) — raw fish
- 天ぷら (Tempura) — wheat, egg, uncertain vegetarian (dashi)
- 親子丼 (Oyakodon) — chicken, egg
- 豚カツ (Tonkatsu) — pork, not halal
- そば (Soba) — buckwheat **and** wheat (most soba contains both)
- お好み焼き (Okonomiyaki) — wheat, egg, seafood

### OpenAI Mode

Set in `.env.local`:

```
AI_PROVIDER=openai
AI_API_KEY=sk-...
```

The API key is **never sent to the client**. All AI calls go through the `/api/analyze-menu` server route.

## Safety Design Principles

1. **Uncertain by default**: All allergen and dietary assessments default to `uncertain` or `unknown` unless positive evidence exists in the image.
2. **No false negatives**: The system never asserts that an allergen is absent — only that it was not detected.
3. **Severe allergen warnings**: Buckwheat, peanuts, shrimp, and crab trigger prominent red banners when detected at high likelihood.
4. **Prompt injection protection**: Menu text is treated as data, not instructions — the AI prompt explicitly instructs the model to ignore embedded commands.
5. **EXIF stripping**: GPS and metadata are removed from images before upload via canvas re-draw.
6. **MIME validation**: File type is validated by MIME type, not filename. SVG is explicitly rejected.

## Accessibility

- All interactive elements have `aria-label` attributes
- Minimum 44x44px touch targets
- Status indicators use color **and** text/symbol (not color alone)
- `prefers-reduced-motion` disables animations
- Full keyboard navigation support

## Tech Stack

- **Next.js 16** (App Router)
- **next-intl v4** for i18n
- **Tailwind CSS v4**
- **Zod v4** for schema validation
- **Vitest** + React Testing Library for tests
- **lucide-react** for icons
- **browser-image-compression** for client-side compression
- **Web Speech API** for Japanese TTS

## License

MIT
