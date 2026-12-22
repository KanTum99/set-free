# PROJECT KNOWLEDGE BASE

**Generated:** 2026-11-27
**Commit:** unknown
**Branch:** unknown

## OVERVIEW
React + TypeScript client application with Vite, React Query, and Tailwind CSS. Features internationalization (i18n), component library, routing, and desktop integration via Electron.

## STRUCTURE
```
client/src/
├── components/    # Shared UI components (button, dialog, table, auth, settings)
├── i18n/          # Localization system with 60+ locale JSON files + context
├── lib/           # Utility modules (API, artifacts, attachments, routing, model settings)
├── pages/         # React Router pages (Playground, Analytics, Settings, Fallback)
├── hooks/         # Custom React hooks (file, toast, desktop updater, etc.)
├── data/          # Static data fixtures (enum mappings, config)
├── assets/        # Static assets (icons, images)
└── main.tsx       # App entry point
```

## WHERE TO LOOK
| Task | Location | Notes |
|------|----------|-------|
| Add new UI component | `client/src/components/` | Prefix with UI convention |
| Add new page/route | `client/src/pages/` | Use React Router v6 |
| Add API utility | `client/src/lib/api.ts` | `apiFetch` wrapper with token handling |
| Add i18n keys | `client/src/i18n/locales/*.json` | 60+ languages, English bundled as fallback |
| Add hook | `client/src/hooks/` | `use` prefix, return objects |
| Add model/settings logic | `client/src/lib/model-*.ts` | Form validation, ranking, provider grouping |
| Add routing logic | `client/src/lib/routing.ts` | Rate limiting, group scoring, split logic |
| Handle file uploads | `client/src/lib/attachments.ts` | MIME validation, size limits, data URLs |
| Desktop integration | `client/src/lib/desktop-updater.ts` | Connects to Electron main process |

## CONVENTIONS
- Path alias `@/*` maps to `./src/*` (client `tsconfig.app.json`)
- TS/TSX files: PascalCase for components, camelCase for utils
- Constants: UPPER_SNAKE_CASE with `const` assertions
- Hooks: `use` prefix, return `{data, isLoading, error}` pattern
- Interfaces: end in `Props` or `State`
- Type aliases: `type` keyword, interfaces: `interface`
- React Query: server state caching, mutations for writes
- Theme: Context API via `theme-context.ts` + Tailwind
- No default exports except `App.tsx`, `main.tsx`

## ANTI-PATTERNS (THIS PROJECT)
- **DO NOT**: Direct DOM manipulation in React components (React handles it)
- **NEVER**: `any` type without justification (strict TS prevents this)
- **ALWAYS**: Use `superjson` or safe serialization for IPC (Electron)
- **DEPRECATED**: Class components (React 18+ hooks used everywhere)

## UNIQUE STYLES
- i18n structure: Vite discovers `locales/*.json` at build time; English bundled inline as fallback
- Routing: Complex scoring algorithm (rate limit windows, group matching, member overrides)
- Artifacts: Sandboxed attachment handling (text, images, JSON, etc.) with MIME validation
- Desktop: Electron + Esbuild (main/preload) + Electron-builder packaging
- Model groups: Dynamic provider-group matching with quota-aware routing

## COMMANDS
```bash
# Client dev/build (npm workspaces)
npm run dev -w client      # Vite dev server with HMR
npm run build -w client    # tsc + vite build
npm run test -w client     # Vitest unit tests
npm run check:i18n         # Validate i18n locale consistency
npm run lint -w client     # ESLint (if configured)

# Desktop (shared)
npm run dev                # Build all + start electron
npm run build:all          # Bundle server + main + preload
npm run dist               # Build distributable (mac arm64)
```

## NOTES
- `keys/provider-list.tsx` (1,075 LOC) is largest file - complex table with search, pagination, multi-select
- `PlaygroundPage.tsx` (1,346 LOC) - massive component with chat, settings, artifacts, streaming
- 60+ JSON locale files (~1,329 LOC each) - English bundled as fallback, others loaded dynamically
- 7 high-reference symbols (>50 refs each): react, @/i18n, lucide-react, @/lib/api, @/components/ui/button, @tanstack/react-query, api.ts
- Strict TypeScript enabled: `noUnusedLocals`, `noUnusedParameters`, `strict: true`