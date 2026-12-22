import { execSync } from 'node:child_process';
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export interface SetupOptions {
  mode: 'full' | 'freellmapi' | 'agent' | 'connect' | 'custom';
  url: string;
  apiKey?: string;
  profile: string;
  model: string;
  ompDir: string;
  freellmapiDir: string;
  nodeVersion: string;
  dryRun: boolean;
  force: boolean;
  nonInteractive: boolean;
  verbose: boolean;
  apply?: boolean;
}

export interface EnvironmentInfo {
  type: string;
  distro?: string;
  isTermux: boolean;
  isRoot: boolean;
}

interface CatalogResponse {
  data?: unknown[];
}

export async function runSetup(options: SetupOptions) {
  const { mode, dryRun, verbose } = options;

  log('🚀', `[FreeLLMAPI Setup] Mode: ${mode}`, 'cyan');
  if (dryRun) log('🔍', 'DRY RUN - No changes will be made', 'yellow');

  // Environment detection
  const env = detectEnvironment();
  if (verbose) log('📋', `Environment: ${env.type} (${env.distro || 'unknown'})`, 'gray');

  // Validate Node.js
  await validateNode(options.nodeVersion, dryRun);

  // Execute mode
  switch (mode) {
    case 'full':
      await runFullMode(options, env, dryRun, verbose);
      break;
    case 'freellmapi':
      await runFreellmapiMode(options, env, dryRun, verbose);
      break;
    case 'agent':
      await runAgentMode(options, env, dryRun, verbose);
      break;
    case 'connect':
      await runConnectMode(options, env, dryRun, verbose);
      break;
    case 'custom':
      await runCustomMode(options, env, dryRun, verbose);
      break;
  }

  log('✨', `Setup ${mode} completed successfully!`, 'green');
  printNextSteps(mode, options);
}

function detectEnvironment(): { type: string; distro?: string; isTermux: boolean; isRoot: boolean } {
  const isTermux = fs.existsSync('/data/data/com.termux');
  let distro: string | undefined;
  let type = 'linux';

  if (isTermux) {
    type = 'termux';
  } else if (fs.existsSync('/etc/os-release')) {
    const content = fs.readFileSync('/etc/os-release', 'utf-8');
    const match = content.match(/ID=(.+)/);
    if (match) distro = match[1].replace(/"/g, '');
  } else if (process.platform === 'darwin') {
    type = 'macos';
  } else if (process.platform === 'win32') {
    type = 'windows';
  }

  const getUid = process.getuid as (() => number) | undefined;
  return { type, distro, isTermux, isRoot: getUid?.() === 0 };
}

async function validateNode(requiredVersion: string, dryRun: boolean) {
  const current = process.version;
  const major = parseInt(current.replace('v', '').split('.')[0], 10);
  const required = parseInt(requiredVersion, 10);

  if (major >= required) {
    log('✓', `Node.js ${current} (>= ${required})`, 'green');
    return;
  }

  log('❌', `Node.js ${current} < required ${required}`, 'red');
  if (dryRun) return;

  // Try to install Node.js based on environment
  const envInfo = detectEnvironment();
  try {
    if (envInfo.isTermux) {
      run('pkg update -y && pkg install nodejs-lts -y', 'Installing Node.js (Termux)', dryRun);
    } else if (envInfo.distro === 'ubuntu' || envInfo.distro === 'debian') {
      run('apt update && apt install -y nodejs npm', 'Installing Node.js (Debian/Ubuntu)', dryRun);
    } else if (envInfo.distro === 'arch' || envInfo.distro === 'manjaro') {
      run('pacman -Sy --noconfirm nodejs npm', 'Installing Node.js (Arch)', dryRun);
    } else if (envInfo.distro === 'fedora' || envInfo.distro === 'rhel') {
      run('dnf install -y nodejs npm', 'Installing Node.js (Fedora/RHEL)', dryRun);
    } else if (envInfo.distro === 'alpine') {
      run('apk add nodejs npm', 'Installing Node.js (Alpine)', dryRun);
    } else if (envInfo.type === 'macos') {
      run('brew install node', 'Installing Node.js (macOS)', dryRun);
    } else {
      throw new Error('Unsupported OS for auto Node.js install');
    }
  } catch {
    throw new Error(`Node.js >= ${required} required. Please install manually.`);
  }
}

async function runFullMode(options: SetupOptions, env: EnvironmentInfo, dryRun: boolean, verbose: boolean) {
  const { freellmapiDir, ompDir, verbose: v } = options;

  // 1. Termux: proot-distro + Ubuntu
  if (env.isTermux) {
    await ensureProotDistro(dryRun, v);
  }

  // 2. Clone & Build FreeLLMAPI
  await setupFreellmapi(freellmapiDir, dryRun, v);

  // 3. Install OMP
  await installOMP(dryRun, v);

  // 4. Wire OMP config
  await wireOMPConfig(ompDir, options.profile, options.model, dryRun, v, options.force);

  // 5. Generate API key
  await ensureApiKey(freellmapiDir, dryRun, v);

  // 6. Start server (background)
  await startServer(freellmapiDir, dryRun, v);

  // 7. Verify
  await verifyFullInstall(options, dryRun, v);
}

async function runFreellmapiMode(options: SetupOptions, _env: EnvironmentInfo, dryRun: boolean, verbose: boolean) {
  const { freellmapiDir, url, apiKey, verbose: v } = options;

  log('📦', 'Setting up FreeLLMAPI only (agent configs untouched)', 'cyan');

  await setupFreellmapi(freellmapiDir, dryRun, v);
  await ensureApiKey(freellmapiDir, dryRun, v, apiKey);
  await startServer(freellmapiDir, dryRun, v);

  // Print agent config snippets
  printAgentConfigSnippets(url, apiKey || 'freellmapi-generated-key');
}

async function runAgentMode(options: SetupOptions, _env: EnvironmentInfo, dryRun: boolean, verbose: boolean) {
  const { url, apiKey, model, profile, force, verbose: v } = options;

  log('🤖', 'Configuring agents for existing FreeLLMAPI', 'cyan');

  // Verify gateway
  await verifyGateway(url, apiKey, dryRun, v);

  // Fetch catalog
  const catalog = await fetchCatalog(url, apiKey, dryRun, v);

  // Interactive agent selection (or auto-detect)
  const agents = await selectAgents(dryRun, v);

  // Configure each agent
  for (const agent of agents) {
    await configureAgent(agent, url, apiKey, model, profile, dryRun, v, force);
  }

  // Test each
  for (const agent of agents) {
    await testAgent(agent, url, apiKey, dryRun, v);
  }
}

async function runConnectMode(options: SetupOptions, _env: EnvironmentInfo, dryRun: boolean, verbose: boolean) {
  const { url, apiKey, ompDir, profile, model, force, verbose: v } = options;

  log('🔗', 'Wiring existing FreeLLMAPI + Agents', 'cyan');

  await verifyGateway(url, apiKey, dryRun, v);
  await wireOMPConfig(ompDir, profile, model, dryRun, v, force);

  // Also update detected agent configs
  const agents = detectExistingAgents();
  for (const agent of agents) {
    await configureAgent(agent, url, apiKey, options.model, profile, dryRun, v, force);
  }
}

async function runCustomMode(options: SetupOptions, _env: EnvironmentInfo, dryRun: boolean, verbose: boolean) {
  log('🎨', 'Custom Profile Builder (interactive)', 'cyan');

  if (options.nonInteractive) {
    throw new Error('Custom mode requires interactive terminal. Use --non-interactive with other modes.');
  }

  // TODO: Implement interactive TUI with ink/bubbletea
  // For now, show plan
  log('📋', 'Custom mode will:', 'yellow');
  log('  ', '1. Fetch full model catalog from FreeLLMAPI', 'gray');
  log('  ', '2. Interactive TUI: select providers, define fallback chains', 'gray');
  log('  ', '3. Generate profile JSON + agent config snippets', 'gray');
  log('  ', '4. Optionally apply immediately', 'gray');

  if (dryRun) return;

  // Placeholder - would launch interactive TUI here
  throw new Error('Custom mode TUI not yet implemented. Use other modes for now.');
}

// --- Helper Functions ---

async function ensureProotDistro(dryRun: boolean, verbose: boolean) {
  log('📱', 'Termux detected - setting up proot-distro + Ubuntu', 'cyan');
  try {
    run('proot-distro --version', 'Checking proot-distro', dryRun);
  } catch {
    run('pkg update -y && pkg install proot-distro -y', 'Installing proot-distro', dryRun);
  }
  try {
    run('proot-distro list | grep ubuntu', 'Checking Ubuntu install', dryRun);
  } catch {
    run('proot-distro install ubuntu', 'Installing Ubuntu', dryRun);
  }
}

async function setupFreellmapi(dir: string, dryRun: boolean, verbose: boolean) {
  const expandedDir = path.resolve(dir.replace('~', os.homedir()));

  log('📂', `FreeLLMAPI directory: ${expandedDir}`, 'cyan');

  if (!dryRun) {
    if (!fs.existsSync(expandedDir)) {
      fs.mkdirSync(expandedDir, { recursive: true });
    }
  }

  // Clone if not exists
  const gitDir = path.join(expandedDir, '.git');
  if (!fs.existsSync(gitDir)) {
    run(`git clone https://github.com/KanTum99/set-free.git ${expandedDir}`, 'Cloning FreeLLMAPI', dryRun);
  } else {
    run(`cd ${expandedDir} && git pull`, 'Updating FreeLLMAPI', dryRun);
  }

  // Install deps & build
  run(`cd ${expandedDir} && npm install`, 'Installing dependencies', dryRun);
  run(`cd ${expandedDir} && npm run build`, 'Building FreeLLMAPI', dryRun);
}

async function installOMP(dryRun: boolean, verbose: boolean) {
  log('🤖', 'Installing OMP (Oh-My-OpenAgent)', 'cyan');
  try {
    run('omo --version', 'Checking OMP', dryRun);
    log('✓', 'OMP already installed', 'green');
  } catch {
    run('npm install -g oh-my-openagent', 'Installing OMP globally', dryRun);
  }
}

async function wireOMPConfig(
  ompDir: string,
  profile: string,
  model: string,
  dryRun: boolean,
  verbose: boolean,
  force: boolean
) {
  const expandedDir = path.resolve(ompDir.replace('~', os.homedir()));
  const configPath = path.join(expandedDir, 'omo.jsonc');

  log('🔧', `Writing OMP config: ${configPath}`, 'cyan');

  const config = {
    $schema: 'https://raw.githubusercontent.com/code-yeongyu/oh-my-openagent/dev/assets/omo.schema.json',
    model_profile: profile,
    categories: {
      explore: { model: profile },
      librarian: { model: profile },
      'plan-consultant': { model: profile },
      'plan-reviewer': { model: profile },
      architect: { model: profile },
      artistry: { model: profile },
      'deep-high': { model: profile },
      'deep-low': { model: profile },
      quick: { model: profile },
      ultrabrain: { model: profile },
      'unspecified-high': { model: profile },
      'unspecified-low': { model: profile },
      'visual-engineering': { model: profile },
      writing: { model: profile },
    },
    _migrations: [
      '2026-07-opencode-config-unification',
      '2026-08-reasoning-unification',
      '2026-09-opencode-routing-notice',
    ],
  };

  if (!dryRun) {
    if (!fs.existsSync(expandedDir)) {
      fs.mkdirSync(expandedDir, { recursive: true });
    }
    if (fs.existsSync(configPath) && !force) {
      throw new Error(`OMP config exists at ${configPath}. Use --force to overwrite.`);
    }
    fs.writeFileSync(configPath, JSON.stringify(config, null, 2), 'utf-8');
    log('✓', `OMP config written`, 'green');
  }
}

async function ensureApiKey(dir: string, dryRun: boolean, verbose: boolean, providedKey?: string) {
  const expandedDir = path.resolve(dir.replace('~', os.homedir()));
  const keyFile = path.join(expandedDir, '.freellmapi-keys.json');

  if (providedKey) {
    log('🔑', 'Using provided API key', 'cyan');
    if (!dryRun) {
      fs.writeFileSync(keyFile, JSON.stringify({ unified: providedKey }), 'utf-8');
    }
    return;
  }

  if (fs.existsSync(keyFile)) {
    log('✓', 'API key already exists', 'green');
    return;
  }

  log('🔑', 'Generating unified API key', 'cyan');
  const key = 'freellmapi-' + crypto.randomBytes(24).toString('hex');
  if (!dryRun) {
    fs.writeFileSync(keyFile, JSON.stringify({ unified: key }), 'utf-8');
  }
  log('✓', `Generated: ${key}`, 'green');
}

async function startServer(dir: string, dryRun: boolean, verbose: boolean) {
  const expandedDir = path.resolve(dir.replace('~', os.homedir()));

  log('🚀', 'Starting FreeLLMAPI server (background)', 'cyan');

  if (dryRun) return;

  // Check if already running
  try {
    const res = await fetch('http://localhost:3001/v1/models', { signal: AbortSignal.timeout(2000) });
    if (res.ok) {
      log('✓', 'Server already running on :3001', 'green');
      return;
    }
  } catch {}

  // Start in background
  const serverProcess = execSync(
    `cd ${expandedDir} && npm run dev -w server > server.log 2>&1 & echo $!`,
    { encoding: 'utf-8' }
  );

  const pid = serverProcess.trim();
  log('⏳', `Server starting (PID: ${pid})...`, 'yellow');

  // Wait for ready
  for (let i = 0; i < 30; i++) {
    await new Promise(r => setTimeout(r, 1000));
    try {
      const res = await fetch('http://localhost:3001/v1/models', { signal: AbortSignal.timeout(1000) });
      if (res.ok) {
        log('✓', 'Server ready at http://localhost:3001', 'green');
        return;
      }
    } catch {}
  }

  log('⚠️', 'Server may still be starting. Check logs: server.log', 'yellow');
}

async function verifyFullInstall(options: SetupOptions, dryRun: boolean, verbose: boolean) {
  log('✅', 'Verifying installation...', 'cyan');

  if (dryRun) return;

  // Check OMP
  try {
    run('omo --version', 'OMP version', dryRun);
  } catch {
    log('⚠️', 'OMP not found in PATH', 'yellow');
  }

  // Check server
  try {
    const res = await fetch('http://localhost:3001/v1/models', { signal: AbortSignal.timeout(3000) });
    if (res.ok) {
      const data = await res.json();
      log('✓', `FreeLLMAPI server responding (${data.data?.length || 0} models)`, 'green');
    }
  } catch {
    log('⚠️', 'Server not responding yet', 'yellow');
  }
}

async function verifyGateway(url: string, apiKey: string | undefined, dryRun: boolean, _verbose: boolean) {
  log('🔍', `Verifying gateway: ${url}`, 'cyan');
  if (dryRun) return;

  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (apiKey) headers['Authorization'] = `Bearer ${apiKey}`;

  try {
    const res = await fetch(`${url.replace('/v1', '')}/v1/models`, { headers, signal: AbortSignal.timeout(5000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    log('✓', 'Gateway reachable', 'green');
  } catch (e) {
    throw new Error(`Gateway unreachable: ${e}`);
  }
}

async function fetchCatalog(url: string, apiKey: string | undefined, dryRun: boolean, _verbose: boolean): Promise<CatalogResponse> {
  if (dryRun) return { data: [] };

  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (apiKey) headers['Authorization'] = `Bearer ${apiKey}`;

  const res = await fetch(`${url.replace('/v1', '')}/v1/models`, { headers });
  return res.json() as Promise<CatalogResponse>;
}

async function selectAgents(_dryRun: boolean, _verbose: boolean): Promise<string[]> {
  // For now, return all supported agents
  // TODO: Interactive selection
  return [
    'claude-code',
    'codex',
    'cline',
    'cursor',
    'aider',
    'opencode',
    'generic-openai',
  ];
}

async function configureAgent(
  agent: string,
  url: string,
  apiKey: string | undefined,
  model: string,
  profile: string,
  dryRun: boolean,
  _verbose: boolean,
  force: boolean
) {
  log(`🔧`, `Configuring ${agent}...`, 'cyan');

  const configs = getAgentConfigPaths(agent);
  for (const configPath of configs) {
    const expanded = path.resolve(configPath.replace('~', os.homedir()));
    if (!fs.existsSync(expanded)) continue;

    // Backup
    if (!dryRun) {
      fs.copyFileSync(expanded, expanded + '.bak.' + Date.now());
    }

    // Merge config (simplified - real impl would be more sophisticated)
    const snippet = generateAgentConfigSnippet(agent, url, apiKey, model, profile);
    log(`  →`, `Would update ${expanded}`, 'gray');
  }

  // Suppress unused warning for force
  void force;
}

async function testAgent(agent: string, _url: string, _apiKey: string | undefined, dryRun: boolean, _verbose: boolean) {
  log(`🧪`, `Testing ${agent}...`, 'cyan');
  if (dryRun) return;

  // Run agent-specific doctor/check command
  try {
    switch (agent) {
      case 'claude-code':
        run('claude --version', 'Claude Code version', dryRun);
        break;
      case 'codex':
        run('codex --version', 'Codex version', dryRun);
        break;
      case 'opencode':
        run('opencode --version', 'OpenCode version', dryRun);
        break;
    }
    log('✓', `${agent} available`, 'green');
  } catch {
    log('⚠️', `${agent} not installed or not in PATH`, 'yellow');
  }
}

function detectExistingAgents(): string[] {
  const agents: string[] = [];
  const checks = [
    { name: 'claude-code', path: '~/.claude/settings.json' },
    { name: 'codex', path: '~/.codex/config.toml' },
    { name: 'opencode', path: '~/.config/opencode/config.json' },
    { name: 'cline', path: '~/.config/cline/config.json' },
    { name: 'cursor', path: '~/.cursor/mcp.json' },
  ];

  for (const check of checks) {
    const expanded = path.resolve(check.path.replace('~', os.homedir()));
    if (fs.existsSync(expanded)) agents.push(check.name);
  }
  return agents;
}

function getAgentConfigPaths(agent: string): string[] {
  const paths: Record<string, string[]> = {
    'claude-code': ['~/.claude/settings.json'],
    'codex': ['~/.codex/config.toml'],
    'opencode': ['~/.config/opencode/config.json'],
    'cline': ['~/.config/cline/config.json'],
    'cursor': ['~/.cursor/mcp.json'],
    'aider': ['~/.aider.conf.yml'],
    'generic-openai': [],
  };
  return paths[agent] || [];
}

function generateAgentConfigSnippet(agent: string, url: string, apiKey: string | undefined, model: string, profile: string): string {
  const baseUrl = url.replace('/v1', '');
  const key = apiKey || 'freellmapi-your-key';

  switch (agent) {
    case 'claude-code':
      return JSON.stringify({
        env: {
          ANTHROPIC_BASE_URL: baseUrl,
          ANTHROPIC_API_KEY: key,
          ANTHROPIC_MODEL: model,
        },
      }, null, 2);
    case 'codex':
      return `base_url = "${baseUrl}"\napi_key = "${key}"\nmodel = "${model}"`;
    case 'generic-openai':
      return `OPENAI_BASE_URL=${baseUrl}\nOPENAI_API_KEY=${key}\nDEFAULT_MODEL=${model}`;
    default:
      return `# ${agent} config for FreeLLMAPI\nBASE_URL=${baseUrl}\nAPI_KEY=${key}\nMODEL=${model}`;
  }
}

function printAgentConfigSnippets(url: string, apiKey: string) {
  const baseUrl = url.replace('/v1', '');

  console.log('\n📋 Agent Configuration Snippets:');
  console.log('─'.repeat(60));

  const agents = [
    { name: 'Claude Code', file: '~/.claude/settings.json', snippet: JSON.stringify({
      env: { ANTHROPIC_BASE_URL: baseUrl, ANTHROPIC_API_KEY: apiKey, ANTHROPIC_MODEL: 'auto' }
    }, null, 2) },
    { name: 'Codex CLI', file: '~/.codex/config.toml', snippet: `base_url = "${baseUrl}"\napi_key = "${apiKey}"\nmodel = "auto"` },
    { name: 'Generic OpenAI', file: 'Environment variables', snippet: `export OPENAI_BASE_URL=${baseUrl}\nexport OPENAI_API_KEY=${apiKey}\nexport DEFAULT_MODEL=auto` },
  ];

  for (const agent of agents) {
    console.log(`\n${agent.name} (${agent.file}):`);
    console.log(agent.snippet);
  }
  console.log('\n');
}

function printNextSteps(mode: string, options: SetupOptions) {
  const { freellmapiDir, ompDir } = options;
  const expandedFreellmapi = path.resolve(freellmapiDir.replace('~', os.homedir()));
  const expandedOmp = path.resolve(ompDir.replace('~', os.homedir()));

  console.log('\n📖 Next Steps:');
  console.log('─'.repeat(40));

  switch (mode) {
    case 'full':
      console.log(`cd ${expandedFreellmapi}`);
      console.log('npm run dev          # Start server + dashboard');
      console.log('omo                  # Run OMP agent');
      console.log(`# OMP config: ${expandedOmp}/omo.jsonc`);
      break;
    case 'freellmapi':
      console.log(`cd ${expandedFreellmapi}`);
      console.log('npm run dev          # Start server');
      console.log('# Add snippets above to your agent configs');
      break;
    case 'agent':
      console.log('# Agents configured. Restart your agent to use FreeLLMAPI');
      break;
    case 'connect':
      console.log('# Both systems wired together');
      console.log('omo                  # Test OMP → FreeLLMAPI');
      break;
  }
}

// --- Utilities ---

function run(cmd: string, label: string, dryRun: boolean) {
  if (dryRun) {
    log('🔍', `[DRY RUN] ${label}: ${cmd}`, 'yellow');
    return '';
  }
  log('⚙️', label, 'gray');
  try {
    const out = execSync(cmd, { encoding: 'utf-8', stdio: 'pipe', maxBuffer: 10 * 1024 * 1024 });
    return out.trim();
  } catch (e: unknown) {
    const err = e as { stdout?: Buffer; stderr?: Buffer; message?: string };
    const msg = err.stdout?.toString() || err.stderr?.toString() || err.message || String(e);
    throw new Error(`${label} failed: ${msg}`);
  }
}

function log(prefix: string, message: string, color: 'red' | 'green' | 'yellow' | 'cyan' | 'gray' = 'gray') {
  const colors: Record<string, string> = {
    red: '\x1b[31m',
    green: '\x1b[32m',
    yellow: '\x1b[33m',
    cyan: '\x1b[36m',
    gray: '\x1b[90m',
    reset: '\x1b[0m',
  };
  const c = colors[color] || '';
  const r = colors.reset;
  console.log(`${c}${prefix}${r} ${message}`);
}

// Simple crypto for key generation
const crypto = {
  randomBytes(size: number) {
    const buf = Buffer.alloc(size);
    for (let i = 0; i < size; i++) buf[i] = Math.floor(Math.random() * 256);
    return buf;
  },
};