# PROJECT KNOWLEDGE BASE

**Generated:** 2026-11-27
**Commit:** unknown
**Branch:** unknown

## OVERVIEW
Internationalization system (64 files, ~80k LOC). 60+ JSON locale files + TypeScript context + provider. English bundled as fallback; other locales loaded dynamically at runtime.

## STRUCTURE
```
i18n/
├── locales/               # 60 JSON files (en.json, fr.json, de.json, ..., zh-TW.json)
│   ├── en.json (1,329 LOC)  # English fallback bundled inline
│   ├── fr.json (1,329 LOC)  # French
│   ├── de.json (1,329 LOC)  # German
│   ├── ...                  # 58 more locales
│   └── zh-TW.json (1,329 LOC) # Traditional Chinese
├── context.ts             # I18nContext + I18nContextValue + Provider
├── locale-config.ts       # SUPPORTED_LOCALES (56), DEFAULT_LOCALE ('en'), RTL_LOCALES (Set), Locale type
├── I18nProvider.tsx       # React context provider (dynamic import per locale)
├── index.ts               # Re-exports for external consumption
└── useI18n.ts             # Custom hook to consume i18n context
```

## WHERE TO LOOK
| Task | Location | Notes |
|------|----------|-------|
| Add new language | `locales/xx.json` | Match English keys, translate values |
| Add new key | `locales/en.json` + `locales/*` | Keep all locales in sync |
| Key lookup | `useI18n()` hook | Returns `t` function for translation |
| RTL support | `locale-config.ts` | `RTL_LOCALES = Set<'ar','he','fa','ur'>` |
| Locale detection | `locale-config.ts` | `normalizeLocale()` utility |
| Context provider | `I18nProvider.tsx` | Wraps app, loads locale bundle dynamically |
| TypeScript types | `locale-config.ts` | `Locale` type alias, `I18nContextValue` |
| Default fallback | `en.json` | Bundled inline; others lazy-loaded |
| Plugin config | `vite.config.ts` | Vite plugin for locale discovery |

## CONVENTIONS
- **File naming**: `xx.json` (ISO 639-1 + optional region)
- **JSON structure**: Flat key-value pairs (no nesting)
- **Default locale**: `en` (English)
- **RTL locales**: Arabic (`ar`), Hebrew (`he`), Persian (`fa`), Urdu (`ur`)
- **Dynamic import**: `import(`./locales/${locale}.json`)` in `I18nProvider.tsx`
- **Fallback**: English always available (bundled)
- **Key naming**: `snake_case` (e.g., `app.title`, `settings.general`, `errors.network`)
- **Values**: Strings only (no objects/arrays in JSON)
- **Context**: `I18nContext` + `I18nContextValue` (t, locale, setLocale, isLoading)
- **Provider props**: `children`, `defaultLocale`, `onLocaleChange`
- **Hook signature**: `useI18n(): { t, locale, setLocale, isLoading }`

## ANTI-PATTERNS (THIS PROJECT)
- **DO NOT**: Nest JSON objects (flat structure only)
- **NEVER**: `any` type in translation keys/values
- **ALWAYS**: Keep `en.json` as single source of truth for keys
- **DEPRECATED**: Static imports of all locales (would bundle 80MB+)

## UNIQUE STYLES
- **64 total files**: 60 JSON + 4 TS/TSX
- **~80,007 LOC total**: 79,764 LOC from JSON (60 × 1,329), 236 LOC from TS/TSX
- **English bundled inline**: 1,329 LOC in `en.json` (fallback)
- **RTL support**: 4 languages with right-to-left layout
- **Vite discovery**: `locales/*.json` glob pattern at build time
- **No i18n library**: Custom implementation (no i18next, react-i18next, etc.)
- **Lazy loading**: Non-English locales loaded on demand
- **Type safety**: `Locale` type restricts to supported locales
- **RTL detection**: `locale-config.ts` exposes `RTL_LOCALES` Set

## COMMANDS
```bash
# Validate i18n consistency
npm run check:i18n       # node scripts/check-i18n.mjs
# Checks: all locales have same keys as en.json

# Development
npm run dev -w client    # Vite dev server
npm run build -w client  # Build with locale discovery
```

## NOTES
- **60+ locales**: Arabic, Bengali, Bulgarian, Catalan, Chinese (Simplified/Traditional), Czech, Danish, Dutch, English, Estonian, Finnish, French, German, Greek, Hindi, Hungarian, Indonesian, Italian, Japanese, Korean, Latvian, Lithuanian, Malay, Norwegian, Polish, Portuguese (BR/PT), Romanian, Russian, Serbian, Slovak, Slovenian, Spanish, Swedish, Tamil, Thai, Turkish, Ukrainian, Vietnamese, and more
- **1,329 LOC per JSON**: Each locale file ~1,329 lines (key/value pairs)
- **Total JSON LOC**: 79,764 (60 files × ~1,329)
- **TypeScript LOC**: 236 (context, config, provider, hook, index)
- **No comments in JSON**: Pure key-value data
- **English default**: `DEFAULT_LOCALE = 'en'` in `locale-config.ts`
- **Key count**: ~1,300 translation keys per locale