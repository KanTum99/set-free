# PROJECT KNOWLEDGE BASE

**Generated:** 2026-11-27
**Commit:** unknown
**Branch:** unknown

## OVERVIEW
Shared UI component library (111 files, 7,467 LOC). Builds reusable primitives, auth flows, settings, keys management, and complex data tables. Uses Tailwind CSS, Lucide icons, Radix UI primitives.

## STRUCTURE
```
components/
├── ui/                # Primitive components (button, input, dialog, popover, table)
├── auth-gate.tsx      # Auth gate (548 LOC) - login redirect + i18n + API
├── keys/              # API key management (provider-list, add/edit dialogs, import/export)
│   ├── provider-list.tsx (1,075 LOC) - large table with search, pagination, multi-select
│   ├── add-key-dialog.tsx (518 LOC)
│   ├── edit-key-dialog.tsx (478 LOC)
│   └── add-endpoint-key-dialog.tsx (287 LOC)
├── settings-dialog.tsx (674 LOC) - multi-tab settings UI
├── model-table.tsx (501 LOC) - model comparison table
├── floating-bar.tsx (497 LOC) - persistent floating UI
├── getting-started.tsx (290 LOC) - onboarding flow
├── empty-state.tsx (258 LOC) - empty state patterns
├── error-boundary.tsx (160 LOC) - React error boundary
├── confirm-button.tsx (191 LOC) - confirmation dialog wrapper
└── ... (111 total files)
```

## WHERE TO LOOK
| Task | Location | Notes |
|------|----------|-------|
| New UI primitive | `components/ui/` | Radix primitives + Tailwind classes |
| Auth flow | `components/auth-gate.tsx` | Redirects to /login on unauthenticated |
| API key management | `components/keys/` | Provider list, add/edit/import/export |
| Settings UI | `components/settings-dialog.tsx` | 6+ tabs, form validation, model picker |
| Model comparison | `components/model-table.tsx` | Table of model capabilities/pricing |
| Floating UI | `components/floating-bar.tsx` | Persistent bottom-right UI |
| Empty states | `components/empty-state.tsx` | Reusable empty state component |
| Error boundaries | `components/error-boundary.tsx` | Catch and display React errors |
| Buttons | `components/confirm-button.tsx` | `danger`, `outline`, `default` variants |
| Icons | `lucide-react` | 200+ icons via `import { Icon } from 'lucide-react'` |

## CONVENTIONS
- **Component files**: PascalCase `.tsx`, default export for component wrapper
- **Utility exports**: Named exports from utils files
- **Tailwind**: `cn()` utility for conditional class merging (from `lib/utils.ts`)
- **Icons**: `lucide-react` only, no custom SVGs in code
- **Radix UI**: `@radix-ui/react-*` for accessible primitives (dialog, popover, dropdown-menu, etc.)
- **Form validation**: Zod or manual validation (no Formik/Yup)
- **Table columns**: Array of column objects with `header`, `accessor`, `cell` renderers
- **Dialogs**: `DialogContent` + `DialogHeader` + `DialogDescription` + `DialogTrigger`
- **Input patterns**: `Input` + `Label` + `Description` + `ErrorMessage` wrapper
- **Loading states**: `Skeleton` component or `isLoading` prop on button
- **No `useEffect` for data fetching**: Use React Query (`useQuery`, `useMutation`)

## ANTI-PATTERNS (THIS PROJECT)
- **DO NOT**: Direct DOM manipulation (React handles it)
- **NEVER**: `any` type without justification
- **ALWAYS**: `superjson`/safe serialization for Electron IPC
- **DEPRECATED**: Class components (hooks everywhere)

## UNIQUE STYLES
- `provider-list.tsx`: 1,075 LOC table with search, pagination, multi-select, bulk actions
- `settings-dialog.tsx`: 674 LOC with 6+ tabs (general, models, keys, api, i18n, etc.)
- `auth-gate.tsx`: 548 LOC gate logic + i18n + API hooks + redirects
- `floating-bar.tsx`: Persistent bottom-right with z-index management
- **File count**: 111 files, 3 subdirs (`ui`, `keys`, `shared`)
- **High-reference symbols**: `Button` (34 consumers), `Input` (28), `Dialog` (22), `Toast` (45+)
- **Icons**: 45+ `lucide-react` imports across components
- **Styling**: Tailwind 4 + JIT, no CSS modules or CSS-in-JS

## COMMANDS
```bash
# Component tests
npm run test -w client      # Vitest + React Testing Library
npm run lint -w client      # ESLint (if configured)

# Development
npm run dev -w client       # Vite dev server
npm run build -w client     # tsc + vite build
```

## NOTES
- 5 files >500 LOC: `provider-list.tsx` (1,075), `settings-dialog.tsx` (674), `auth-gate.tsx` (548), `model-table.tsx` (501), `floating-bar.tsx` (497)
- 3 high-reference symbols in chunk 1: `react` (59), `@/i18n` (57), `lucide-react` (45)
- 3 anti-pattern matches in `provider-list.tsx` (mostly TODO/comments)
- 3 subdirs: `ui` (primitives), `keys` (API key mgmt), `shared` (utils)
- 34 files import `Button`, 28 import `Input`, 22 import `Dialog`