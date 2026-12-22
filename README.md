# FreeLLMAPI Setup — Universal Multi-Mode Installer

A single command to install and configure **FreeLLMAPI** + **Oh-My-OpenAgent (OMP)** across any environment.

```bash
npx @kt-787/freellmapi@0.8.9 setup [mode] [options]
```

---

## Modes

| Mode | Use Case |
|------|----------|
| `full` | **Fresh machine** — Installs everything: Node.js, proot-distro+Ubuntu (Termux), FreeLLMAPI, OMP, wires config, starts server |
| `freellmapi` | **You have agents** (Claude Code, Codex, Cursor…) — Installs only FreeLLMAPI gateway, prints agent config snippets |
| `agent` | **You have FreeLLMAPI running** — Configures your agents to use it |
| `connect` | **Both exist** — Wires existing FreeLLMAPI + agents + OMP together |
| `custom` | **Advanced** — Interactive profile builder (TUI coming soon) |

> Default mode: `full`

---

## Quick Examples

```bash
# Complete fresh install (Termux, Linux, macOS, WSL, Docker, CI)
npx @kt-787/freellmapi@0.8.9 setup full

# Only FreeLLMAPI gateway, show config for your agents
npx @kt-787/freellmapi@0.8.9 setup freellmapi --dry-run

# Configure agents for existing gateway at custom URL
npx @kt-787/freellmapi@0.8.9 setup agent --url http://192.168.1.50:3001/v1 --api-key my-key

# Wire everything together
npx @kt-787/freellmapi@0.8.9 setup connect --url http://localhost:3001/v1 --force
```

---

## Global Options (All Modes)

| Option | Default | Description |
|--------|---------|-------------|
| `--url <url>` | `http://localhost:3001/v1` | FreeLLMAPI gateway URL |
| `--api-key <key>` | auto-generate | Unified API key |
| `--profile <name>` | `freellmapi/auto` | OMP model profile |
| `--model <id>` | `auto` | Default model |
| `--omp-dir <path>` | `~/.omp` | OMP config directory |
| `--freellmapi-dir <path>` | `~/freellmapi` | FreeLLMAPI install directory |
| `--force` | false | Overwrite existing configs |
| `--verbose` | false | Debug output |
| `--non-interactive` | false | Fail instead of prompting |
| `--dry-run` | false | Print plan without executing |

---

## What Each Mode Does

### `full` — Complete Fresh Install
1. Detects OS/environment (Termux, Ubuntu, Debian, Arch, Fedora, Alpine, macOS, Windows/WSL, Docker/CI)
2. Installs Node.js ≥ 20 if missing
3. **Termux only:** Installs `proot-distro` + Ubuntu container
4. Clones FreeLLMAPI to `~/freellmapi`, runs `npm install && npm run build`
5. Installs OMP globally (`npm i -g oh-my-openagent`)
6. Writes `~/.omp/omo.jsonc` with `model_profile: "freellmapi/auto"`
6. Generates unified API key (`freellmapi-<hex>`)
7. Starts FreeLLMAPI server on port 3001 (background)
8. Verifies: `omo --version` + `curl /v1/models`

**After completion:**
```bash
cd ~/freellmapi
npm run dev        # Dashboard at http://localhost:3001
omo                # Run OMP agent directly
```

### `freellmapi` — Gateway Only
- Clones/builds FreeLLMAPI
- Generates API key
- Starts server
- **Prints config snippets** for:
  - Claude Code (`~/.claude/settings.json`)
  - Codex CLI (`~/.codex/config.toml`)
  - Cursor (`~/.cursor/mcp.json`)
  - Generic OpenAI (env vars)

### `agent` — Configure Agents
- Verifies FreeLLMAPI gateway reachable
- Fetches live model catalog
- Detects/selects agents (Claude Code, Codex, Cline, Cursor, Aider, OpenCode, Generic OpenAI)
- Merges FreeLLMAPI config into each agent's config file
- Runs agent doctor checks

### `connect` — Wire Existing Both
- Verifies FreeLLMAPI gateway
- Updates OMP `omo.jsonc` → `model_profile: "freellmapi/auto"`
- Updates detected agent configs to point to FreeLLMAPI
- Tests round-trip: `omo` → FreeLLMAPI → model response

### `custom` — Interactive Profile Builder *(planned)*
- Fetches full model catalog
- Interactive TUI: select providers, define fallback chains (coding, vision, chat, reasoning)
- Generates: router profile JSON, OMP snippet, agent config snippets
- Optionally applies immediately with `--apply`

---

## Environment Support

| Environment | Node.js Install | Proot-Distro | Service Manager |
|-------------|-----------------|--------------|-----------------|
| Termux (Android) | `pkg install nodejs-lts` | ✅ Required | Manual / Termux:boot |
| Ubuntu/Debian | `apt install nodejs` | ❌ Skip | systemd / PM2 |
| Arch/Manjaro | `pacman -S nodejs` | ❌ Skip | systemd |
| Fedora/RHEL | `dnf install nodejs` | ❌ Skip | systemd |
| macOS | `brew install node` | ❌ Skip | launchd / PM2 |
| Windows/WSL | `winget install Node.js` | ❌ Skip | PM2 / nssm |
| Alpine | `apk add nodejs` | ❌ Skip | OpenRC |
| Docker/CI | Pre-installed | ❌ Skip | Foreground |

---

## Requirements

- **Node.js ≥ 20** (auto-installed if missing on supported OS)
- **Internet connection** (git clone, npm install)
- **No root required**

---

## Exit Codes

| Code | Meaning |
|------|---------|
| 0 | Success |
| 1 | Generic error |
| 2 | Missing dependency (Node, git, etc.) |
| 3 | Network error (catalog fetch failed) |
| 4 | Config conflict (use `--force`) |
| 5 | User cancelled |
| 6 | Unsupported environment |

---

## Config File (Optional)

`~/.config/freellmapi/setup.json` — persists preferences:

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

## Repository

This is a fork: **KanTum99/set-free** — adds the universal `setup` command and OMP integration.

- Upstream: `theneusoftware/freellmapi` (does not include `setup` command)
- Package: `@kt-787/freellmapi` on npm
- GitHub: https://github.com/KanTum99/set-free

---

## License

MIT