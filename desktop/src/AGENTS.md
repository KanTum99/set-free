# DESKTOP MODULE

**Generated:** 2026-11-27T00:00:00.000Z
**Scope:** Electron desktop application (desktop/src/)

## OVERVIEW
Electron desktop application providing a native wrapper for the web client with system tray integration, auto-updates, and local server orchestration.

## STRUCTURE
desktop/src/
├── main.ts            # Electron main process entry; tray, window, updater, server
├── updater.ts         # Auto-update orchestration (Squirrel.Mac, Windows, Linux)
├── server-host.ts     # Server startup/boot sequence; session token, backup scheduler
├── tray.ts            # System tray menu construction and refresh
├── tray-platform.ts   # Platform-specific tray behavior (macOS/Linux/Windows)
├── tray-visibility.ts # Tray visibility logic (menu bar vs dock)
├── window.ts          # Dashboard window management; open/close/raise
├── window-chrome.ts   # PlatformChrome interface; titlebar customization
├── popover.ts         # Settings/utility popover window
├── stats.ts           # TodayStats utility; daily usage statistics
├── logger.ts          # File-based logging with rotation and backpressure
├── i18n.ts            # Native locale handling; NATIVE_LOCALES, dt, nativeStrings
├── config.ts          # DesktopConfig interface; load/save config
├── preload.ts         # Preload script; contextBridge exposure
├── config.ts          # Desktop configuration file handling
├── error-handler.ts   # Global error handler (optional)

## WHERE TO LOOK
| Task | Location | Notes |
|------|----------|-------|
| Add tray menu item | desktop/src/tray.ts | Add to `buildTray()` menu template |
| Change tray behavior | desktop/src/tray-platform.ts | Modify `trayPlatform` implementation |
| Add new update feature | desktop/src/updater.ts | Extend `UpdaterHooks`, `checkForUpdates` |
| Modify server startup | desktop/src/server-host.ts | Update `startServer`, `ensureSessionToken` |
| Add window management | desktop/src/window.ts | Extend `getDashboardWindow`, `openDashboard` |
| Add popover content | desktop/src/popover.ts | Extend `getPopoverWindow`, `togglePopover` |
| Add logger configuration | desktop/src/logger.ts | Adjust `createFileSink`, rotation limits |
| Add native i18n string | desktop/src/i18n.ts | Add to `NATIVE_LOCALES`, `nativeStrings` |
| Change config format | desktop/src/config.ts | Update `DesktopConfig`, `loadConfig`, `saveConfig` |
| Add preload exposure | desktop/src/preload.ts | Expose via `contextBridge` |
| Change error handling | desktop/src/error-handler.ts | Update global error handler |

## CONVENTIONS
- **Electron main process** — Direct `import { app, dialog, ipcMain, ... } from 'electron'` at top level
- **`.js` extension in TS imports** — Local imports use `./X.js` (non-standard for TS, reflects runtime resolution)
- **Dynamic imports** — `await import('./X.js')` for on-demand loading of renderer modules
- **Tray-first UI** — System tray is primary interface; Dock icon is "running" signal, tray cannot always be relied upon
- **Never restart on its own** — Updater logs never restart on its own; user never got round to restarting
- **File logging** — `logger.ts` rotates before write crosses limit; never lets logging break the caller
- **Test-vs-source parity** — `.test.ts` files mirror source structure (e.g., `logger.test.ts`, `tray.test.ts`)

## ANTI-PATTERNS (THIS PROJECT)
- **`// never` comments** — Multiple files contain assertions about runtime behavior that "never" happens (e.g., `// never running`, `// never fired`, `// never shown`, `// never reaches`). These comments often become stale.
- **Hard-coded platform assumptions** — Updater assumes Squirrel.Mac zip vs dmg; Linux panels do not tint; macOS menu bar behavior
- **Static imports of lazy modules** — Avoided in `tools.ts` (CLI) for Node version compatibility; desktop uses dynamic imports
- **Credential isolation** — Explicitly avoids leaking sensitive credentials to sub-processes
- **Direct DOM manipulation** — Avoided in React components (React handles it)
- **`any` type without justification** — Strict TS prevents this in most files

## UNIQUE STYLES
- **Tray-platform abstraction** — `tray-platform.ts` encapsulates macOS/Linux/Windows differences
- **`setup-*` commands write `freellmapi:start/end` blocks** — Configuration files use this marker format
- **Native i18n** — `NATIVE_LOCALES` array, `nativeStrings` object, `normalizeLocale` helper, `dt` formatter
- **Log-file teeing** — `installFileLogger` creates `FileSink` with backpressure handling
- **Popover lifecycle** — `getPopoverWindow`, `togglePopover` manage popover window creation/destruction
- **Backup scheduler** — `server-host.ts` schedules backups for session persistence

## COMMANDS
```bash
# Desktop commands
npm run dev          # build all + start electron
npm run build:all    # bundle server + main + preload
npm run bundle:server # bundle server for electron
npm run build:main   # bundle main process
npm run build:preload # bundle preload scripts
npm run stage:client # stage client build into electron
npm run rebuild:native # rebuild native modules
npm run dist         # build distributable (mac arm64)
npm run dist:mac:x64 # build distributable (mac x64)
npm run dist:win     # build distributable (win)
npm run dist:linux   # build distributable (linux)
npm run test         # vitest unit tests
```

## NOTES
- `main.ts` (388 lines) — Electron main process; tray setup, window management, theme, updater init, popover lifecycle
- `updater.ts` (295 lines) — auto-update orchestration; `_setCheckTimeoutMsForTests` for testing
- `server-host.ts` (210 lines) — server startup/boot sequence; `startServer`, `ensureSessionToken`, backup scheduler
- `tray.ts` (131 lines) — tray menu construction; `buildTray`, `refreshTrayLocale`
- `tray-platform.ts` (74 lines) — platform-specific tray behavior
- `tray-visibility.ts` (58 lines) — tray visibility logic (menu bar vs dock)
- `window.ts` (86 lines) — dashboard window management
- `window-chrome.ts` (44 lines) — titlebar customization
- `popover.ts` (61 lines) — settings/utility popover window
- `stats.ts` (47 lines) — todayStats utility; daily usage statistics
- `logger.ts` (128 lines) — file-based logging with rotation and backpressure
- `i18n.ts` (165 lines) — native locale handling; NATIVE_LOCALES, dt, nativeStrings
- `config.ts` (99 lines) — DesktopConfig interface; load/save config
- `preload.ts` (47 lines) — preload script; contextBridge exposure
- `error-handler.ts` (37 lines) — global error handler
- `src/` (31 files, 3,241 LOC) — main process TypeScript
- `renderer/` (9 files, 691 LOC) — MJS renderer scripts
- `assets/` (4 PNG, 1 ICO, 1 ICNS) — icons and assets
- `scripts/` (9 files) — build and packaging scripts
- Both use `vitest` for testing
- Client: Vite 8, React 19, Tailwind 4; Desktop: Electron 38, Electron-builder 25, Esbuild 0.24
- Node >=20.18.0 <25.0.0 required