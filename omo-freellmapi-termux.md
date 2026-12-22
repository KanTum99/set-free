# OMP + FreeLLMAPI on Termux — Complete Setup Guide

One command installs everything: **Oh-My-OpenAgent (OMP)** backed by **FreeLLMAPI** on Termux (Android).

---

## Prerequisites

- **Termux** (from F-Droid or GitHub, not Play Store)
- **Storage permission**: `termux-setup-storage`
- **Internet connection**
- **No root required**

---

## Quick Start

```bash
# One command — does everything
npx @kt-787/freellmapi@0.8.10 setup full
```

**That's it.** The command handles:
1. Node.js ≥ 20 installation
2. `proot-distro` + Ubuntu container
3. FreeLLMAPI clone, install, build
4. OMP (`omo`) global install
5. Config wiring (`~/.omp/omo.jsonc`)
6. API key generation
7. Server startup (port 3001)
8. Verification

---

## What Happens Step by Step

| Step | Command | Purpose |
|------|---------|---------|
| 1 | `pkg update && pkg install nodejs-lts` | Install Node.js 20+ |
| 2 | `pkg install proot-distro && proot-distro install ubuntu` | Ubuntu in Termux |
| 3 | `git clone https://github.com/KanTum99/set-free.git ~/freellmapi` | Clone fork |
| 4 | `cd ~/freellmapi && npm install && npm run build` | Build all packages |
| 5 | `npm install -g oh-my-openagent` | Install `omo` CLI |
| 6 | Write `~/.omp/omo.jsonc` | Set `model_profile: "freellmapi/auto"` |
| 7 | Generate `freellmapi-<hex>` key | Unified API key |
| 8 | `npm run dev -w server &` | Start gateway on :3001 |
| 9 | `omo --version && curl /v1/models` | Verify |

---

## After Installation

```bash
# Enter Ubuntu (where server runs)
proot-distro login ubuntu

# Inside Ubuntu — start dashboard
cd ~/freellmapi
npm run dev
# Dashboard: http://localhost:3001

# Or run OMP agent directly
omo
```

> **Tip:** Add alias to `~/.bashrc` or `~/.zshrc`:
> ```bash
> alias fl='proot-distro login ubuntu -- cd ~/freellmapi && npm run dev'
> alias omo='proot-distro login ubuntu -- omo'
> ```

---

## Directory Structure

```
~/
├── freellmapi/           # FreeLLMAPI source (cloned)
│   ├── server/           # Express API gateway
│   ├── client/           # React dashboard
│   ├── cli/              # This CLI
│   └── ...
├── .omp/                 # OMP config
│   ├── omo.jsonc         # Model profile wiring
│   ├── agent/            # Agent configs (models.json, config.yml)
│   └── ...
└── .local/bin/omo        # OMP binary
```

---

## Configuration Files

### `~/.omp/omo.jsonc` (written by setup)

```jsonc
{
  "[native]": {
    "model_profile": "freellmapi/auto",
    "agents": {
      "explore": { "model": "freellmapi/auto" },
      "librarian": { "model": "freellmapi/auto" },
      "plan-consultant": { "model": "freellmapi/auto" },
      "plan-reviewer": { "model": "freellmapi/auto" }
    },
    "categories": {
      "architect": { "model": "freellmapi/auto" },
      "artistry": { "model": "freellmapi/auto" },
      "deep-high": { "model": "freellmapi/auto" },
      "deep-low": { "model": "freellmapi/auto" },
      "quick": { "model": "freellmapi/auto" },
      "ultrabrain": { "model": "freellmapi/auto" },
      "unspecified-high": { "model": "freellmapi/auto" },
      "unspecified-low": { "model": "freellmapi/auto" },
      "visual-engineering": { "model": "freellmapi/auto" },
      "writing": { "model": "freellmapi/auto" }
    }
  },
  "$schema": "https://raw.githubusercontent.com/code-yeongyu/oh-my-openagent/dev/assets/omo.schema.json",
  "_migrations": [
    "2026-07-opencode-config-unification",
    "2026-08-reasoning-unification",
    "2026-09-opencode-routing-notice"
  ]
}
```

### `~/.omp/agent/config.yml` (created by OMP)

```yaml
defaultProvider: freellmapi
defaultModel: auto
composer:
  shape: box
colorBlindMode: true
update:
  auto: true
setupVersion: 3
modelRoles:
  plan: freellmapi/gemini-3.8-flash
  slow: freellmapi/deepseek-v4.1-flash-1017
```

### `~/.omp/agent/models.json` (FreeLLMAPI provider)

```json
{
  "providers": {
    "freellmapi": {
      "name": "FreeLLMAPI",
      "baseUrl": "http://localhost:3001/v1",
      "api": "openai-completions",
      "apiKey": "freellmapi-<generated-hex>",
      "headers": { "User-Agent": "pi-coding-agent" },
      "models": [ { "id": "auto", "name": "Auto (router picks best)", ... }, ... ]
    }
  }
}
```

---

## Other Modes

| Command | Use Case |
|---------|----------|
| `npx @kt-787/freellmapi@0.8.10 setup freellmapi` | Gateway only — prints agent configs |
| `npx @kt-787/freellmapi@0.8.10 setup agent --url http://host:3001/v1` | Config agents for remote gateway |
| `npx @kt-787/freellmapi@0.8.10 setup connect` | Wire existing gateway + agents |
| `npx @kt-787/freellmapi@0.8.10 setup full --dry-run` | Preview without changes |

---

## Global Options

```bash
--url <url>              # Gateway URL (default: http://localhost:3001/v1)
--api-key <key>          # API key (auto-generate)
--profile <name>         # OMP profile (default: freellmapi/auto)
--model <id>             # Default model (default: auto)
--omp-dir <path>         # OMP config dir (default: ~/.omp)
--freellmapi-dir <path>  # FreeLLMAPI dir (default: ~/freellmapi)
--force                  # Overwrite configs
--verbose                # Debug output
--non-interactive        # Fail instead of prompt
--dry-run                # Print plan only
```

---

## Troubleshooting

### "Cannot run 'pkg' command as root"
```bash
# Don't run as root — use regular Termux user
```

### Server not starting
```bash
# Check logs
cd ~/freellmapi
cat server.log

# Manual start
npm run dev -w server
```

### OMP not found after install
```bash
# Add to PATH
export PATH="$HOME/.local/bin:$PATH"
# Or relogin
```

### Port 3001 already in use
```bash
# Kill existing
pkill -f "npm run dev"
# Or change port in setup
npx @kt-787/freellmapi@0.8.10 setup full --url http://localhost:3002/v1
```

---

## Updating

```bash
# Update FreeLLMAPI
cd ~/freellmapi
git pull
npm install
npm run build

# Update OMP
npm update -g oh-my-openagent
```

---

## Uninstall

```bash
# Remove FreeLLMAPI
rm -rf ~/freellmapi

# Remove OMP
npm uninstall -g oh-my-openagent
rm -rf ~/.omp

# Remove proot-distro Ubuntu
proot-distro remove ubuntu
pkg uninstall proot-distro
```

---

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      Termux (Android)                        │
│  ┌─────────────────────────────────────────────────────┐   │
│  │                  proot-distro Ubuntu                 │   │
│  │  ┌─────────────┐  ┌─────────────┐  ┌────────────┐  │   │
│  │  │  FreeLLMAPI │  │    OMP      │  │  Providers │  │   │
│  │  │  (Gateway)  │←▶│  (omo CLI)  │←▶│  (34 free) │  │   │
│  │  │  :3001/v1   │  │  freellmapi │  │  (catalog) │  │   │
│  │  └─────────────┘  └─────────────┘  └────────────┘  │   │
│  └─────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

---

## Repository

- **This fork:** https://github.com/KanTum99/set-free
- **Upstream:** https://github.com/theneusoftware/freellmapi
- **Package:** `@kt-787/freellmapi` on npm
- **OMP:** https://github.com/code-yeongyu/oh-my-openagent

---

## License

MIT — Free for any use.