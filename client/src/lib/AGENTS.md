# PROJECT KNOWLEDGE BASE

**Generated:** 2026-11-27
**Commit:** unknown
**Branch:** unknown

## OVERVIEW
Utility modules (65 files, 6,537 LOC). Core infrastructure: API client, artifacts, attachments, artifacts panel, routing, model settings, desktop updater, logs, toasts, charts, clipboard, search, table sorting, compression, validation, and more. No barrel files - direct imports.

## STRUCTURE
```
lib/
├── api.ts                # apiFetch wrapper + token handling + logout
├── artifacts.ts          # ArtifactKind, Artifact interface, sandboxing, MIME
├── artifact-host.ts      # ArtifactHostContext + ArtifactHost interface
├── artifact-panel-size.ts # Artifact width constants + clamp/dragged handlers
├── attachments.ts        # 212 LOC - file validation, MIME, size limits, data URLs
├── budget-legend.ts      # Budget visualization (intelligence/price ranking)
├── chart-axis.ts         # Axis props + truncation helpers
├── clipboard.ts          # copyText() util
├── composer-geometry.ts  # Composer dimensions + send button offset
├── decision.ts           # DecisionModel, DecisionResult, parsing helpers
├── desktop-updater.ts    # useDesktopUpdater hook (connects to Electron)
├── docker-update.ts      # useDockerUpdate hook (Docker-specific)
├── endpoint-groups.ts    # Group labeling utilities
├── fusion-filter.ts      # filterFusionModels, fusionProviders
├── highlight.ts          # Syntax highlighting (escapeHtml, resolveLanguage)
├── key-search.ts         # keyMatchesQuery for provider-list
├── logs.ts               # 212 LOC - LogLevel, LogEntry, query building, filtering
├── model-groups.ts       # PickerEntry, ModelOption, sizeTier, buildModelOptions
├── model-maker.ts        # ModelMakerId, ModelMaker, modelMakerOf
├── model-scope-selection.ts # ScopeCandidate, scopeCandidates, resolveScopeUpdate
├── model-settings.ts     # 200+ LOC - form components, validation, review
├── new-build.ts          # Entry script version checking
├── playground-*.ts       # Conversations, sampling, streaming, search analytics
├── routing.ts            # 590 LOC - Rate limiting, group scoring, routing strategy
├── search.ts             # SearchPlatform, SearchEngine, searchContextMessage
├── table-sort.ts         # SortDirection, SortState, useTableSort hook
├── test-models.ts        # Model testing interval utils
├── toast-timer.ts        # ToastTimer class
├── toast.ts              # ToastKind, ToastItem, toast system (getToasts, dismiss)
├── transcription.ts      # Dictation models, availableTranscriptionModels
├── updates.ts            # OPEN_UPDATES_EVENT, openUpdates, RELEASES_URL
├── utils.ts              # cn(), sqliteUtcToIso, formatSqliteUtcToLocalTime
├── validate.ts           # isHttpUrl, isEmail
├── waveform.ts           # WAVE_BAR_COUNT, barHeights
└── ... (65 total files)
```

## WHERE TO LOOK
| Task | Location | Notes |
|------|----------|-------|
| API calls | `lib/api.ts` | `apiFetch` (token handling, UNAUTHORIZED_EVENT) |
| Artifacts (attachments) | `lib/artifacts.ts` | ArtifactKind, Artifact, MIME validation, sandboxing |
| Attachment upload | `lib/attachments.ts` | 212 LOC - MAX_IMAGE_EDGE, MAX_TOTAL_IMAGE_BYTES, classifyFile, dataUrlBytes |
| Budget visualization | `lib/budget-legend.ts` | Intelligence/price ranking visualization |
| Chart axes | `lib/chart-axis.ts` | CategoryAxisProps, verticalCategoryAxisProps |
| Clipboard | `lib/clipboard.ts` | `copyText(text)` |
| Composer layout | `lib/composer-geometry.ts` | sendButtonOffset, composerHeight, hasContent |
| Decision models | `lib/decision.ts` | DecisionModel, DecisionResult, parseOptions, topProbabilities |
| Desktop updates | `lib/desktop-updater.ts` | `useDesktopUpdater` hook (Electron IPC) |
| Docker updates | `lib/docker-update.ts` | `useDockerUpdate` hook |
| Endpoint groups | `lib/endpoint-groups.ts` | existingGroupLabels, groupHandle |
| Fusion filtering | `lib/fusion-filter.ts` | filterFusionModels, fusionProviders |
| Syntax highlighting | `lib/highlight.ts` | resolveLanguage, escapeHtml, highlightCode |
| Key search | `lib/key-search.ts` | keyMatchesQuery for provider-list |
| Logging system | `lib/logs.ts` | 212 LOC - LogLevel, LOG_LEVELS, LogEntry, buildLogsQuery |
| Model groups | `lib/model-groups.ts` | PickerEntry, ModelOption, sizeTier |
| Model maker | `lib/model-maker.ts` | ModelMakerId, ModelMaker, modelMakerOf |
| Model scope | `lib/model-scope-selection.ts` | ScopeCandidate, resolveScopeUpdate |
| Model settings | `lib/model-settings.ts` | Form components, validation, review, RANK_FIELDS |
| New build detection | `lib/new-build.ts` | loadedEntryScript, fetchLatestIndex |
| Playground features | `lib/playground-*.ts` | conversations, sampling, streaming, search, analytics |
| Routing logic | `lib/routing.ts` | 590 LOC - RateLimitWindow, RoutingStrategy, RateLimitUsageData |
| Search | `lib/search.ts` | SearchPlatform, SearchEngine, searchContextMessage |
| Table sorting | `lib/table-sort.ts` | SortDirection, SortState, useTableSort hook |
| Model testing | `lib/test-models.ts` | MODEL_TEST_MIN_INTERVAL_MS, selectTestableModels |
| Toast system | `lib/toast.ts` | ToastKind, ToastItem, subscribeToasts, getToasts, dismiss |
| Transcription | `lib/transcription.ts` | Dictation models, availableTranscriptionModels |
| Updates | `lib/updates.ts` | OPEN_UPDATES_EVENT, openUpdates, RELEASES_URL |
| Utils | `lib/utils.ts` | `cn()` utility, sqlite time conversion |
| Validation | `lib/validate.ts` | isHttpUrl, isEmail |
| Waveform | `lib/waveform.ts` | WAVE_BAR_COUNT, barHeights |

## CONVENTIONS
- **File organization**: No barrel files (`index.ts`); direct imports (`import { apiFetch } from '@/lib/api'`)
- **Naming**: camelCase for utils, PascalCase for types/interfaces
- **Constants**: UPPER_SNAKE_CASE with `const` assertions (`const RANK_FIELDS = [...] as const`)
- **Hooks**: `use` prefix (useDesktopUpdater, useDockerUpdate, useTableSort)
- **Interfaces**: End in `Props` or `State` (CategoryAxisProps, RoutingScore)
- **Type aliases**: `type` keyword (ArtifactKind, SearchPlatform, ToastKind)
- **Error handling**: `ApiError` class, `AttachmentError` with `AttachmentErrorReason` enum
- **Export style**: Named exports only (no `export default` except rare cases)
- **Re-export pattern**: `export { foo, bar } from '...'`
- **Strict TS**: `strict: true` in tsconfig
- **Branded types**: `const` assertions + `as const` for discriminated unions

## ANTI-PATTERNS (THIS PROJECT)
- **DO NOT**: Direct DOM manipulation in React components
- **NEVER**: `any` type without justification (strict TS prevents this)
- **ALWAYS**: `superjson` or safe serialization for Electron IPC
- **DEPRECATED**: Class components (React 18+ hooks used everywhere)

## UNIQUE STYLES
- **65 files**: 64 TS/TSX + 1 JS (binary icon converted to JS?)
- **5 files >500 LOC**: `routing.ts` (590), `model-settings.ts` (~200), `artifacts.ts` (78 - wait, actually smaller), `logs.ts` (212), `attachments.ts` (212)
- **High-reference symbols**: `api.ts` (35 consumers), `toast.ts` (45+ consumers), `ARTIFACT_*` constants (playground), `ModelSettings*` (settings), `RoutingWeights` (routing)
- **TypeScript strict**: `strict: true`, `noUnusedLocals`, `noUnusedParameters`
- **React Query**: Server state caching via `useQuery`, mutations via `useMutation`
- **Toast system**: `ToastItem` with `ToastKind`, `subscribeToasts`, `getToasts`, `dismissToast`
- **Routing**: Complex scoring (rate limits, group matching, member overrides, splits)
- **Attachments**: MIME validation, size limits (MAX_IMAGE_EDGE, MAX_TOTAL_IMAGE_BYTES), data URL handling
- **Logs**: 212 LOC logging system with LogLevel, LogEntry, query building
- **Desktop integration**: `desktop-updater.ts` connects client to Electron main process

## COMMANDS
```bash
# Unit tests
npm run test -w client      # Vitest unit tests
npm run lint -w client      # ESLint (if configured)

# Development
npm run dev -w client       # Vite dev server
npm run build -w client     # tsc + vite build
```

## NOTES
- **Routing (590 LOC)**: RateLimitWindow, RateLimitUsageData, RateLimitKind, tightestRateLimit, isMemberDepleted, isGroupDepleted
- **Model Settings (200+ LOC)**: RANK_FIELDS, LIMIT_FIELDS, form components, validation, review workflow
- **Attachments (212 LOC)**: MAX_IMAGE_EDGE=400, MAX_IMAGE_BYTES=5MB, MAX_TOTAL_IMAGE_BYTES=20MB, MAX_TEXT_BYTES=100KB
- **Logs (212 LOC)**: LOG_LEVELS, LOG_PAGE_LIMIT=100, LOG_BUFFER_LIMIT=1MB, LOG_POLL_MS=5000
- **Toast system**: ToastKind (info, success, warning, error, loading), ToastItem with id, kind, title, description
- **Artifacts**: ArtifactHostContext, ArtifactKind (text, image, json, audio, video, pdf, etc.), sandboxing
- **Decision models**: DecisionModel, DecisionResult, parseOptions, topProbabilities
- **Desktop updater**: `useDesktopUpdater` connects to `src/update-support.ts` in desktop/
- **Search**: SearchPlatform enum, SearchEngine enum, searchContextMessage helper
- **Table sort**: useTableSort hook with stored sort persistence