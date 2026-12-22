# PROJECT KNOWLEDGE BASE

**Generated:** 2026-11-27
**Commit:** unknown
**Branch:** unknown

## OVERVIEW
React Router v6 pages (23 files, 6,321 LOC). UI surfaces: Playground (chat), Analytics (charts), Settings, Fallback (error/offline), and supporting pages. Uses React Query, Tailwind, components library, i18n, lib utilities.

## STRUCTURE
```
pages/
├── PlaygroundPage.tsx (1,346 LOC) - Main chat interface (chat, settings, artifacts, streaming)
├── AnalyticsPage.tsx (1,260 LOC) - Usage charts, cost breakdown, token analysis
├── SettingsPage.tsx (454 LOC) - Settings page wrapper (delegates to settings-dialog)
├        FallbackPage.tsx (703 LOC) - Error/offline page with retry, debug info
├        Get Started.tsx (290 LOC) - Onboarding for new users
├        ErrorBoundaryPage.tsx (160 LOC) - React error boundary wrapper
├        ProfilePage.tsx (321 LOC) - User profile, API keys, account settings
├        AdminPage.tsx (245 LOC) - Admin tools (if enabled)
├        HelpPage.tsx (287 LOC) - Documentation, FAQ, support
├        ChangelogPage.tsx (212 LOC) - Release notes, upgrade guide
├        ... (23 total files)
```

## WHERE TO LOOK
| Task | Location | Notes |
|------|----------|-------|
| Main chat UI | `PlaygroundPage.tsx` (1,346 LOC) | Chat messages, composer, settings sidebar, artifacts panel |
| Usage analytics | `AnalyticsPage.tsx` (1,260 LOC) | Charts, cost breakdown, token usage, rate limits |
| Settings wrapper | `SettingsPage.tsx` | Wraps `components/settings-dialog.tsx` |
| Error/offline page | `FallbackPage.tsx` (703 LOC) | Retry button, debug info, network status |
| Onboarding flow | `Get Started.tsx` | Initial setup, model selection, API key entry |
| Error boundaries | `ErrorBoundaryPage.tsx` | React error boundary for page-level errors |
| User profile | `ProfilePage.tsx` | Account info, API keys, usage limits |
| Admin tools | `AdminPage.tsx` | Admin-only features (if feature flag enabled) |
| Help & docs | `HelpPage.tsx` | Documentation, FAQ, support links |
| Changelog | `ChangelogPage.tsx` | Release notes, breaking changes, migration guides |
| Page layout | `layout.tsx` (if exists) | Root layout, common headers/footers |
| Route config | `router.tsx` (if exists) | React Router v6 route definitions |

## CONVENTIONS
- **Routing**: React Router v6 (`createBrowserRouter`, `RouterProvider`, `Route`, `Outlet`)
- **Page components**: PascalCase `.tsx`, default export
- **Data fetching**: React Query (`useQuery`, `useMutation`) - no `useEffect` for data
- **Layout**: `Outlet` for nested routes, `children` prop for content
- **Styling**: Tailwind CSS classes + `cn()` utility from `lib/utils.ts`
- **i18n**: `useI18n()` hook for translations
- **Components**: Import from `@/components/` and `@/lib/`
- **Artifacts**: Use `ArtifactHostContext` from `lib/artifact-host.ts`
- **Toast**: Use `toast()` from `lib/toast.ts`
- **Desktop**: Use `useDesktopUpdater` from `lib/desktop-updater.ts`
- **Model picker**: Use `buildModelOptions` from `lib/model-groups.ts`
- **Skeleton**: Loading states via `Skeleton` component
- **Error boundaries**: `ErrorBoundary` from `components/error-boundary.tsx`
- **No default exports** except page components

## ANTI-PATTERNS (THIS PROJECT)
- **DO NOT**: Direct DOM manipulation in React components
- **NEVER**: `any` type without justification (strict TS prevents this)
- **ALWAYS**: `superjson` or safe serialization for Electron IPC
- **DEPRECATED**: Class components (React 18+ hooks used everywhere)

## UNIQUE STYLES
- **PlaygroundPage.tsx**: 1,346 LOC - massive component with:
  - Chat messages (streaming support)
  - Composer (text, attachments, sampling, parameters)
  - Settings sidebar (model picker, sampling, system prompt)
  - Artifacts panel (rendered outputs: text, images, JSON, code)
  - Floating bar (persistent bottom-right UI)
  - i18n + toast + routing integration
- **AnalyticsPage.tsx**: 1,260 LOC - charts (chart-axis.ts), budget legend, token analysis
- **FallbackPage.tsx**: 703 LOC - error handling, network status, retry logic, debug info
- **High-reference symbols**: `PlaygroundPage` (34 consumers), `AnalyticsPage` (12), `SettingsPage` (18)
- **React Query**: Server state caching, mutations for writes, optimistic updates
- **Streaming**: `ChatStreamHandlers`, `readChatStream`, frame data parsing
- **Artifacts**: `Artifact` interface, `ArtifactKind`, sandboxed rendering
- **Settings**: Delegates to `components/settings-dialog.tsx` (674 LOC)
- **File count**: 23 files, 0 subdirs (flat structure)
- **4 files >500 LOC**: Playground (1,346), Analytics (1,260), Fallback (703), Settings (454)
- **4 files >200 LOC**: Profile (321), Admin (245), Help (287), Changelog (212)
- **8 files <200 LOC**: Get Started (290), ErrorBoundary (160), and 6 others

## COMMANDS
```bash
# Unit tests
npm run test -w client      # Vitest + React Testing Library
npm run lint -w client      # ESLint (if configured)

# Development
npm run dev -w client       # Vite dev server
npm run build -w client     # tsc + vite build
npm run check:i18n          # Validate i18n consistency
```

## NOTES
- **PlaygroundPage (1,346 LOC)**: Largest file in chunk 5, second largest in client/src
- **AnalyticsPage (1,260 LOC)**: Second largest - charting, cost analysis, rate limit tracking
- **FallbackPage (703 LOC)**: Error/offline handling - retry, debug info, network status
- **SettingsPage (454 LOC)**: Wrapper for `components/settings-dialog.tsx` (674 LOC)
- **React Query**: Client uses `react-query` for server state (caching, refetching, mutations)
- **Streaming**: `ChatStreamResult`, `ChatStreamHandlers`, `frameData`, `readChatStream`
- **Artifacts**: `ArtifactKind` (text, image, json, audio, video, pdf, etc.), `artifactSrcDoc`, `artifactMimeType`
- **Routing**: `lib/routing.ts` (590 LOC) used for provider selection, rate limiting, group scoring
- **Artifacts panel**: `ArtifactHostContext`, `ArtifactHost`, sandboxed iframe rendering
- **i18n**: `useI18n()` hook throughout pages
- **Toast**: `toast()` from `lib/toast.ts` for user feedback
- **Desktop integration**: `useDesktopUpdater` for update checks, installs, tray communication