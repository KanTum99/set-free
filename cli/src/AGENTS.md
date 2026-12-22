# CLI MODULE

**Generated:** 2026-11-27T00:00:00.000Z
**Scope:** CLI command-line interface (cli/src/)

## OVERVIEW
Command-line interface for freellmapi with tool orchestration, model resolution, and doctor diagnostics.

## STRUCTURE
cli/src/
├── index.ts      # Main entry point, argument parsing, tool dispatch
├── tools.ts      # Tool definitions (20+ providers), getTool dispatcher
├── models.ts     # Model resolution, default model selection
├── types.ts      # Shared interfaces (CatalogModel, ToolDefinition, etc.)
├── config-files.ts # Configuration file generation/application logic
├── doctor.ts     # Gateway diagnostics, probe logic, DOCTOR_TOOLS filter
├── keys.ts       # Key management CLI commands
└── detect.ts     # Environment detection, provider availability

## WHERE TO LOOK
| Task | Location | Notes |
|------|----------|-------|
| Add new CLI tool | cli/src/tools.ts | Add provider entry to `tools` object |
| Add new CLI command | cli/src/index.ts | Add case in `main()` switch |
| Change model resolution | cli/src/models.ts | Modify `resolveLaunchModel` / `defaultModelId` |
| Change config format | cli/src/config-files.ts | Update `renderFile` / `applyGeneratedFiles` |
| Add new doctor check | cli/src/doctor.ts | Add to `DOCTOR_TOOLS` or `probeGateway` |
| Add type definitions | cli/src/types.ts | Shared across CLI modules |

## CONVENTIONS
- **`.js` extension in TS imports** — All local imports use `./X.js` (non-standard for TS, reflects runtime resolution)
- **Provider/tool architecture** — `tools` object in `tools.ts` maps provider names to configured functions; `getTool` dispatches by provider
- **`DOCTOR_TOOLS` filter** — Curated subset of tools eligible for gateway probing; other tools excluded by design
- **Test-vs-source parity** — `.test.ts` files mirror source structure (e.g., `tools.test.ts`)

## ANTI-PATTERNS (THIS PROJECT)
- **`// never` comments** — Multiple files contain assertions about runtime behavior that become stale (e.g., `// never running`, `// never reaches`)
- **Static imports of lazy modules** — Avoided in `tools.ts` (e.g., `readline/promises`) to maintain Node version compatibility
- **Provider entries that "alone never get used"** — Suggests consolidated provider logic may drift without detection

## UNIQUE STYLES
- **Manual argument parsing** — No parser library; explicit `process.argv` handling for specific flags
- **`setup-*` commands write `freellmapi:start/end` blocks** — Configuration files use this marker format
- **Credential isolation** — Explicitly avoids leaking sensitive credentials to sub-processes

## COMMANDS
```bash
# CLI commands
npm run build        # Compile TypeScript
npm run test         # Run vitest tests
npm run lint         # Run ESLint
npm run prepublishOnly # Build + test

# Usage
npx freellmapi <command> [--url URL] [--api-key KEY] [--profile NAME] [--model ID] [--dry-run]
  Commands: setup-<tool>, doctor, launch, launch-codex, list, keys
```

## NOTES
- `tools.ts` is the largest file (1,175 lines) — contains ~20+ provider entries and `getTool` dispatch
- `index.ts` (535 lines) orchestrates: parse args → resolve models → dispatch tool
- `doctor.ts` (509 lines) runs gateway probes; `DOCTOR_TOOLS` constant filters eligible tools
- Cross-references: `getTool` (index.ts, tools.ts, models.ts), `resolveLaunchModel` (models.ts, index.ts)
