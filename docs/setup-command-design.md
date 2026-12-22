# Setup Command Design: Multi-Mode Universal Installer

## Overview
Single command `freellmapi setup` with **5 modes** + **global options** that works in **any environment** (Termux, Linux, macOS, Windows/WSL, Docker, CI).

---

## Command Structure

```bash
freellmapi setup [mode] [options]

# Modes (positional, default: full)
freellmapi setup full           # 1. Everything from scratch
freellmapi setup freellmapi     # 2. Only FreeLLMAPI (agent exists)
freellmapi setup agent          # 3. Only Agent setup (FreeLLMAPI exists)
freellmapi setup connect        # 4. Wire existing FreeLLMAPI + Agent
freellmapi setup custom         # 5. Interactive profile builder

# Global options (work with ALL modes)
--url <url>              # FreeLLMAPI gateway URL (default: http://localhost:3001/v1)
--api-key <key>          # Unified API key (generate if missing)
--profile <name>         # Profile name (default: auto)
--model <id>             # Default model (default: auto)
--omp-dir <path>         # OMP config dir (default: ~/.omp)
--freellmapi-dir <path>  # FreeLLMAPI install dir (default: ~/freellmapi)
--node-version <ver>     # Required Node version (default: 20)
--dry-run                # Print plan without executing
--force                  # Overwrite existing configs
--non-interactive        # Fail instead of prompting
--verbose                # Debug output
```

---

## Mode Details

### 1. `full` — Complete Fresh Install
**Target:** Empty machine (Termux, fresh Linux, new VPS, CI runner)

| Step | Action | Location |
|------|--------|----------|
| 1 | Detect OS/Environment | — |
| 2 | Install Node.js ≥ 20 (if missing) | System |
| 3 | Termux: Install proot-distro + Ubuntu | Termux only |
| 4 | Clone FreeLLMAPI | `~/freellmapi` |
| 5 | `npm install && npm run build` | `~/freellmapi` |
| 6 | Install OMP (`npm i -g oh-my-openagent`) | Global |
| 7 | Write `~/.omp/omo.jsonc` with `model_profile: "freellmapi/auto"` | `~/.omp/` |
| 8 | Generate unified API key if missing | `~/.freellmapi/keys.json` |
| 9 | Start FreeLLMAPI server (background) | Port 3001 |
| 10 | Verify: `omo --version` + `curl /v1/models` | — |

**Output:** Ready-to-use `omo` + `npm run dev` + dashboard at `localhost:3001`

---

### 2. `freellmapi` — Install Only FreeLLMAPI
**Target:** Machine already has agent (Claude Code, Codex, Cursor, etc.) configured

| Step | Action |
|------|--------|
| 1 | Check Node.js ≥ 20 |
| 2 | Clone/build FreeLLMAPI at `--freellmapi-dir` |
| 3 | Generate unified API key |
| 4 | Start server (background) |
| 5 | **Print config snippets** for each detected agent: |
|    | - Claude Code: `~/.claude/settings.json` |
|    | - Codex: `~/.codex/config.toml` |
|    | - Cursor: `~/.cursor/mcp.json` |
|    | - Generic OpenAI: `baseURL + apiKey` |

**Does NOT touch** existing agent configs — only shows what to add.

---

### 3. `agent` — Setup Agent Only
**Target:** FreeLLMAPI already running (local or remote), need to configure agent

| Step | Action |
|------|--------|
| 1 | Verify FreeLLMAPI reachable at `--url` (with `--api-key`) |
| 2 | Fetch live model catalog from `/v1/models` |
| 3 | Interactive: Select agent(s) to configure |
| 4 | For each agent: backup → merge FreeLLMAPI config → write |
| 5 | Test: run agent doctor check |

**Supported agents:** claude-code, codex, cline, cursor, aider, opencode, goose, qwen, kilo, crush, roo, continue, generic-openai, generic-anthropic, gemini-cli, zed, jetbrains, ollama

---

### 4. `connect` — Wire Existing Both
**Target:** Both FreeLLMAPI and Agent(s) exist, just need integration

| Step | Action |
|------|--------|
| 1 | Verify FreeLLMAPI at `--url` |
| 2 | Verify Agent config exists |
| 3 | Update agent config to point to FreeLLMAPI |
| 4 | Update OMP `omo.jsonc` → `model_profile: "freellmapi/auto"` |
| 5 | Test round-trip: `omo` → FreeLLMAPI → model response |

---

### 5. `custom` — Interactive Profile Builder
**Target:** Advanced users wanting custom routing profiles

| Step | Action |
|------|--------|
| 1 | Fetch full catalog from FreeLLMAPI (`/v1/models`) |
| 2 | Interactive TUI: |
|    | - Select providers to enable |
|    | - Define fallback chains (coding, vision, chat, reasoning) |
|    | - Set per-model overrides (context window, temperature) |
|    | - Choose agent targets (OMP, Claude Code, Codex, etc.) |
| 3 | Generate: |
|    | - `freellmapi-profile-<name>.json` (router config) |
|    | - `omo.jsonc` snippet (OMP) |
|    | - Agent config snippets |
| 4 | Optionally apply immediately (`--apply`) |

---

## Environment Detection Matrix

| Environment | Node.js Install | Proot-Distro | OMP Install | Service Manager |
|-------------|-----------------|--------------|-------------|-----------------|
| Termux (Android) | `pkg install nodejs` | ✅ Required | `npm i -g` | Manual/Termux:boot |
| Ubuntu/Debian | `apt install nodejs` | ❌ Skip | `npm i -g` | systemd/PM2 |
| Arch/Manjaro | `pacman -S nodejs` | ❌ Skip | `npm i -g` | systemd |
| Fedora/RHEL | `dnf install nodejs` | ❌ Skip | `npm i -g` | systemd |
| macOS | `brew install node` | ❌ Skip | `npm i -g` | launchd/PM2 |
| Windows/WSL | `winget install Node.js` | ❌ Skip | `npm i -g` | PM2/nssm |
| Alpine | `apk add nodejs` | ❌ Skip | `npm i -g` | OpenRC |
| Docker/CI | Pre-installed | ❌ Skip | `npm i -g` | None (foreground) |

---

## Global Config File (Optional)

`~/.config/freellmapi/setup.json` — persists user preferences:

```json
{
  "defaultMode": "full",
  "freellmapiDir": "~/freellmapi",
  "ompDir": "~/.omp",
  "gatewayUrl": "http://localhost:3001/v1",
  "preferredProfile": "coding-chain",
  "autoStartServer": true,
  "telemetry": false
}
```

---

## Exit Codes

| Code | Meaning |
|------|---------|
| 0 | Success |
| 1 | Generic error |
| 2 | Missing dependency (Node, git, etc.) |
| 3 | Network error (catalog fetch failed) |
| 4 | Config conflict (use --force) |
| 5 | User cancelled |
| 6 | Unsupported environment |

---

## Implementation Priority

1. **Core framework** — Mode parser, global options, environment detection
2. **Mode: full** — Most value for new users
3. **Mode: freellmapi** — Common: "I have Cursor, just give me the gateway"
4. **Mode: agent** — Common: "I have gateway running, configure my agent"
5. **Mode: connect** — Simple merge logic
6. **Mode: custom** — Interactive TUI (ink/bubbletea), lowest priority