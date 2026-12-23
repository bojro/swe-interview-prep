// Starts the whole kit with one command:  npm start
//
//   1. checks Node and Python
//   2. installs the hub's and the ICA engine's dependencies the first time
//   3. starts both local sites and opens the hub in the browser
//
// Flags:  --no-open   do not open a browser tab
//         --hub-only  skip the ICA engine
// Stop everything with Ctrl+C.

import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {
  ROOT, IS_WINDOWS, HUB_PORT, ICA_PORT, MIN, checkTools, fmt, isUp, waitUp, findIcaPort, findHubPort, ensureMy,
} from './lib.mjs';

const args = new Set(process.argv.slice(2));
const HUB = path.join(ROOT, 'hub');
const ICA = path.join(ROOT, 'engines', 'ica');
const children = [];

function fail(msg) {
  console.error(`\n${msg}\n`);
  process.exit(1);
}

function install(dir, name) {
  if (fs.existsSync(path.join(dir, 'node_modules'))) return;
  console.log(`Installing ${name} (first run only, this can take a few minutes)...`);
  const r = spawnSync('npm', ['install', '--no-audit', '--no-fund'], { cwd: dir, stdio: 'inherit', shell: IS_WINDOWS });
  if (r.status !== 0) fail(`npm install failed in ${dir}. Fix the error above and run npm start again.`);
}

function run(dir, name, npmArgs, env = {}) {
  const child = spawn('npm', npmArgs, {
    cwd: dir,
    shell: IS_WINDOWS,
    stdio: ['ignore', 'pipe', 'pipe'],
    env: { ...process.env, ...env },
  });
  const tag = (chunk) => String(chunk).split(/\r?\n/).filter(Boolean).forEach((l) => console.log(`[${name}] ${l}`));
  child.stdout.on('data', tag);
  child.stderr.on('data', tag);
  child.on('exit', (code) => {
    if (code && !stopping) console.log(`[${name}] stopped with code ${code}`);
  });
  children.push(child);
}

function openBrowser(url) {
  const [cmd, cmdArgs] = IS_WINDOWS
    ? ['cmd', ['/c', 'start', '""', url]]
    : process.platform === 'darwin' ? ['open', [url]] : ['xdg-open', [url]];
  try { spawn(cmd, cmdArgs, { stdio: 'ignore', detached: true }).unref(); } catch { /* the user can open it by hand */ }
}

let stopping = false;
function stop() {
  if (stopping) return;
  stopping = true;
  for (const c of children) {
    try {
      if (IS_WINDOWS) spawnSync('taskkill', ['/pid', String(c.pid), '/t', '/f']);
      else c.kill('SIGTERM');
    } catch { /* already gone */ }
  }
  setTimeout(() => process.exit(0), 300);
}
process.on('SIGINT', stop);
process.on('SIGTERM', stop);

// ---- 1. tools ----
const t = checkTools();
if (!t.node.ok) fail(`Node ${fmt(t.node.version)} is too old. Install Node ${MIN.node[0]} or newer from https://nodejs.org and try again.`);
if (!t.npm.ok) fail('npm was not found. It comes with Node: reinstall Node from https://nodejs.org.');
const wantIca = !args.has('--hub-only') && fs.existsSync(path.join(ICA, 'package.json'));
if (wantIca && !t.python.ok) {
  console.log(`\nPython ${MIN.python.join('.')} or newer was not found, so the ICA engine cannot run code.`);
  console.log('Install Python from https://www.python.org, then run npm start again. Starting the hub only for now.\n');
}

// ---- 2. the user's own folder, then install ----
if (ensureMy().length) console.log('Created the my folder for your plan, stories and notes. It stays on this machine.');
install(HUB, 'the hub');
if (wantIca) install(ICA, 'the ICA engine');

// ---- 3. run ----
// the ICA engine goes on port 3000 unless another program has it
const ica = wantIca && t.python.ok ? await findIcaPort() : null;
if (ica && ica.port !== ICA_PORT) console.log(`Port ${ICA_PORT} is in use by another program, so the ICA engine will use ${ica.port}.`);

// the site goes on port 5173 unless another program has it
const hub = await findHubPort();
if (hub.port !== HUB_PORT) {
  console.log(`Port ${HUB_PORT} is in use by another program, so the site will use ${hub.port}.`);
  console.log('Your checkmarks are saved by the browser for one address. If you normally use another address they will');
  console.log('look empty at this one: stop the other program and run npm start again, or use Import at the foot of the');
  console.log('site with the newest file in my/backups.');
}
if (hub.running) console.log(`The hub is already running on port ${hub.port}.`);
// the hub's ICA page links to whichever port the engine is on
else run(HUB, 'hub', ['run', 'dev', '--', '--port', String(hub.port)], ica ? { VITE_ICA_PORT: String(ica.port) } : {});

if (ica) {
  if (ica.running) console.log(`The ICA engine is already running on port ${ica.port}.`);
  else run(ICA, 'ica', ['run', 'dev'], { PORT: String(ica.port), NEXT_TELEMETRY_DISABLED: '1' });
}

const hubOk = await waitUp(hub.port, 60);
const icaOk = ica ? await waitUp(ica.port, 90) : false;

console.log('\n----------------------------------------------');
console.log(hubOk ? `  The hub:     http://localhost:${hub.port}` : `  The hub did not start. Read the [hub] lines above.`);
if (wantIca && t.python.ok) console.log(icaOk ? `  ICA engine:  http://localhost:${ica.port}` : '  The ICA engine did not start. Read the [ica] lines above.');
console.log(children.length ? '  Stop with Ctrl+C.' : '  Already running; nothing was started here.');
console.log('----------------------------------------------\n');

if (hubOk && !args.has('--no-open')) openBrowser(`http://localhost:${hub.port}`);
if (!children.length) process.exit(hubOk ? 0 : 1);
