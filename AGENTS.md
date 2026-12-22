# PROJECT KNOWLEDGE BASE

**Generated:** 2026-11-27T08:15:00.000Z
**Commit:** 81506dce25b2
**Branch:** main

## OVERVIEW
FreeLLMAPI aggregates 34 free LLM providers and 635 model endpoints behind a single OpenAI-compatible `/v1` API. Keys are stored encrypted, requests are routed to the best available model with automatic fallbacks and per-key usage tracking. Built as a monorepo with Express/TypeScript server, React/Vite client, Electron desktop, and CLI setup tool.

## STRUCTURE
/
├── server/        # Main API server (Express + TypeScript)
├── client/        # Web UI (React + Vite + TypeScript)
├── cli/           # Command-line interface for agent setup
├── desktop/       # Electron desktop app
├── shared/        # Shared types and utilities
├── docs/          # Multi-language documentation
└── scripts/       # Dev tooling and bootstrap

## WHERE TO LOOK
| Task | Location | Notes |
|------|----------|-------|
| Server API | server/src/ | HTTP routes, providers, database, services |
| Web UI | client/src/ | React components, Vite config |
| CLI tools | cli/src/ | Tool orchestration, model resolution |
| Desktop app | desktop/src/ | Electron main/preload, bundled server |
| Shared types | shared/ | CatalogModel, ToolDefinition, etc. |
| Documentation | docs/ | API specs, guides, translations |
| Dev scripts | scripts/ | Bootstrap, testing, bundling |
| Client core lib | client/src/lib/ | API, artifacts, routing, model settings, logs, desktop IPC |
| Client i18n | client/src/i18n/ | 60+ JSON locales, dynamic loading, RTL support |
| Client components | client/src/components/ | Shared UI library (111 files) |
| Client pages | client/src/pages/ | React Router pages: Playground, Analytics, Fallback, Settings |

## CODE MAP
| Symbol | Type | Location | Refs | Role |
|--------|------|----------|------|------|
| index.ts | entry | server/src/ | 1566 | Main server entry, high export count |
| tools.ts | provider map | cli/src/ | 20+ | LLM provider definitions, getTool dispatcher |
| models.ts | resolution | cli/src/ | 15+ | Model resolution, defaults, merging |
| index.ts | entry | client/src/ | 200 | React app entry, Vite config |
| main.ts | entry | desktop/src/ | 150 | Electron main process |
| models | types | shared/ | 10+ | CatalogModel, ToolDefinition, ProviderConfig |
| index.ts | entry | server/src/ | — | Routes all `/v1` endpoints, provider routing |
| routing.ts | core lib | client/src/lib/ | 590 | Complex scoring, rate limits, group matching |
| artifacts.ts | sandboxing | client/src/lib/ | — | Text, images, JSON, audio, video, PDF rendering |
| desktop-updater.ts | IPC bridge | client/src/lib/ | — | Electron main ↔ renderer communication |

## CONVENTIONS
- **Idempotent migrations** — `ON CONFLICT ... DO NOTHING` for database changes
- **Provider interfaces** — Standardized LLM integration with pluggable backends
- **Functional composition** — Services use functional patterns over classes
- **Express middleware** — Standard middleware patterns for auth, logging, compression
- **Manual argv parsing** — CLI uses explicit `process.argv` handling (no parser library)
- **`.js` imports** — TypeScript imports use `./file.js` extensions for runtime compatibility
- **Vitest testing** — `--pool=forks --fileParallelism=false` for isolated test runs
- **TSX execution** — `tsx watch` for dev, `tsc` for build (all packages)

## ANTI-PATTERNS (THIS PROJECT)
- **Transient 404s** — Never retire healthy models on temporary failures
- **Cloud metadata blocking** — ALWAYS block metadata addresses and link-local ranges
- **Terminal finish_reason** — ALWAYS present; calls win over sloppy finishes
- **Null context_window** — Means 'unknown', NEVER filtered
- **`// never` comments** — Stale runtime assertions in multiple files
- **Static lazy imports** — Avoided in `tools.ts` (readline/promises) for Node compatibility
- **Drift-prone providers** — Entries that "alone never get used" suggest consolidation risk

## UNIQUE STYLES
- **Router fallback logic** — Next provider selection on rate limits, per-key cap tracking
- **Encrypted key storage** — Keys encrypted at rest with per-key usage metadata
- **Setup commands** — `setup-<tool>` commands write `freellmapi:start/end` blocks in config
- **Credential isolation** — No sensitive credentials leaked to sub-processes
- **Doctor diagnostics** — Gateway probing with curated `DOCTOR_TOOLS` filter
- **Cross-repo translations** — Manual en/zh-cn sync; API spec changes in ./api/ first

## COMMANDS
```bash
# Development
npm run dev               # Server + client concurrently
npm run dev:lan           # Client on LAN IP
bun run dev -w server     # Server only
npm run dev -w client     # Client only

# Testing
npm run test              # All packages
npm run test -w server    # Server tests
npm run test -w cli       # CLI tests
npm run test -w client    # Client tests
npm run test:migrations   # Server migration roundtrip

# Building
npm run build             # All packages
npm run build -w server   # Server only
npm run build -w client   # Client + Vite
npm run build -w cli      # CLI only
npm run build:all         # Desktop bundle all

# Database
npm run db:migration:up           # Apply migrations
npm run db:migration:down         # Rollback
npm run db:migration:fresh        # Reset
npm run db:migration:status       # Migration status
npm run db:migration:create       # Create new migration

# Desktop
npm run desktop:dev         # Build client + dev desktop
npm run desktop:dist        # Build all platforms
npm run desktop:dist:mac:x64# macOS Intel
npm run desktop:dist:win    # Windows
npm run desktop:dist:linux  # Linux

# Quality
npm run lint              # Server + CLI
npm run docs:build        # Documentation
npm run docs:check-links  # Link validation
npm run docs:lint         # Markdown linting

# Usage
npx freellmapi <cmd> [opts]
  Commands: setup-<tool>, doctor, launch, launch-codex, list, keys
  Options: --url, --api-key, --profile, --model, --dry-run
```

## NOTES
- `tools.ts` (1,175 LOC) is CLI's largest file — 20+ provider entries + `getTool` dispatch
- `index.ts` (535 LOC) orchestrates CLI: parse → resolve models → dispatch
- `doctor.ts` (509 LOC) runs gateway probes; `DOCTOR_TOOLS` filters eligible tools
- Compression engines in `server/src/services/compression/engines/` (8 files)
- Hotspot test files > 900 lines in server `__tests__/`
- Cross-references: `getTool` (index.ts, tools.ts, models.ts), `resolveLaunchModel` (models.ts, index.ts)
- Client i18n: 60+ JSON locales, English bundled inline, others lazy-loaded via Vite glob
- Client routing: `lib/routing.ts` (590 LOC) complex scoring with rate limit windows, group matching
- Client artifacts: `lib/artifacts.ts` + `lib/artifact-host.ts` sandboxed rendering of text, images, JSON, audio, video, PDF
- Client attachments: `lib/attachments.ts` MIME validation, 5MB image, 20MB total, 100KB text limits
- Client logging: `lib/logs.ts` 212 LOC with LogLevel, LogEntry, query building, filtering
- Client toast: `lib/toast.ts` ToastKind, ToastItem, subscribeToasts, dismissToast, loading states
- Client model picker: `lib/model-groups.ts` PickerEntry, ModelOption, sizeTier for settings/playground
- Desktop IPC: `lib/desktop-updater.ts` connects client to `desktop/src/update-support.ts` via Electron IPC
- Shared constants: `lib/validate.ts` (isHttpUrl, isEmail) used across client and server
- Strict TypeScript: `strict: true`, `noUnusedLocals`, `noUnusedParameters` across client and desktop
- No barrel files: Direct imports only, no `index.ts` re-exports
- Icons: `lucide-react` only (45+ imports across components)
- Radix UI: `@radix-ui/react-*` for accessible primitives (dialog, popover, dropdown-menu, etc.)