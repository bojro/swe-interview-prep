// Shared helpers for the start and check commands. No dependencies: plain Node.

import { spawnSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const IS_WINDOWS = process.platform === 'win32';
export const HUB_PORT = 5173;
// The ICA engine wants port 3000. PREP_ICA_PORT forces another; otherwise, if
// something else is on 3000, the start script picks the next free port.
export const ICA_PORT = Number(process.env.PREP_ICA_PORT) || 3000;

// Node 20.9 is what the ICA engine (Next.js) needs. Python 3.11 covers all drills but one;
// 3.12 or 3.13 runs everything (see engines/README.md).
export const MIN = { node: [20, 9], python: [3, 11] };

function parseVersion(text) {
  const m = String(text || '').match(/(\d+)\.(\d+)(?:\.(\d+))?/);
  return m ? [Number(m[1]), Number(m[2]), Number(m[3] || 0)] : null;
}

export function atLeast(v, min) {
  if (!v) return false;
  if (v[0] !== min[0]) return v[0] > min[0];
  return v[1] >= min[1];
}

function versionOf(cmd, args = ['--version']) {
  try {
    const r = spawnSync(cmd, args, { encoding: 'utf8', shell: IS_WINDOWS });
    if (r.error || r.status !== 0) return null;
    return parseVersion(`${r.stdout} ${r.stderr}`);
  } catch {
    return null;
  }
}

// The first Python 3 command that works on this machine: python3, python, or
// the Windows launcher (py -3).
export function findPython() {
  const candidates = IS_WINDOWS
    ? [['python', []], ['py', ['-3']], ['python3', []]]
    : [['python3', []], ['python', []]];
  for (const [cmd, pre] of candidates) {
    const v = versionOf(cmd, [...pre, '--version']);
    if (v && v[0] === 3) return { cmd: [cmd, ...pre].join(' '), version: v };
  }
  return null;
}

export function checkTools() {
  const node = parseVersion(process.version);
  const npm = versionOf('npm');
  const git = versionOf('git');
  const python = findPython();
  return {
    os: IS_WINDOWS ? 'Windows' : process.platform === 'darwin' ? 'macOS' : 'Linux',
    node: { version: node, ok: atLeast(node, MIN.node) },
    npm: { version: npm, ok: !!npm },
    python: { cmd: python?.cmd || null, version: python?.version || null, ok: !!python && atLeast(python.version, MIN.python) },
    git: { version: git, ok: !!git },
  };
}

export const fmt = (v) => (v ? v.join('.') : 'not found');

// The user's own folder, my/, is not in git. Copy in whatever is missing from
// templates/my (a blank plan, an empty story list, the README). Existing files are
// never overwritten. Returns the names of the files it created.
export function ensureMy() {
  const from = path.join(ROOT, 'templates', 'my');
  const to = path.join(ROOT, 'my');
  const made = [];
  const walk = (rel) => {
    for (const entry of fs.readdirSync(path.join(from, rel), { withFileTypes: true })) {
      const r = path.join(rel, entry.name);
      if (entry.isDirectory()) { fs.mkdirSync(path.join(to, r), { recursive: true }); walk(r); }
      else if (!fs.existsSync(path.join(to, r))) { fs.copyFileSync(path.join(from, r), path.join(to, r)); made.push(r); }
    }
  };
  if (!fs.existsSync(from)) return made;
  fs.mkdirSync(to, { recursive: true });
  walk('');
  // an id for this copy; the site keeps check marks under it
  const idFile = path.join(to, 'kit-id.json');
  if (!fs.existsSync(idFile)) {
    fs.writeFileSync(idFile, `${JSON.stringify({ id: crypto.randomBytes(6).toString('hex') })}\n`);
    made.push('kit-id.json');
  }
  return made;
}

// true if this kit's ICA engine (not some other program) answers on the port
export async function isKitIca(port) {
  try {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 2500);
    const res = await fetch(`http://localhost:${port}/api/kit`, { signal: ctrl.signal });
    clearTimeout(t);
    if (!res.ok) return false;
    const body = await res.json();
    return body.kit === 'swe-prep' && Boolean(body.root) && path.resolve(body.root) === ROOT;
  } catch {
    return false;
  }
}

// true if nothing is listening on the port, on any local address. A server bound only
// to 127.0.0.1 or ::1 does not stop a bind to every address, so each is tried.
function canListen(port, host) {
  return new Promise((resolve) => {
    const srv = net.createServer();
    srv.once('error', (e) => resolve(e.code === 'EADDRNOTAVAIL' || e.code === 'EAFNOSUPPORT'));
    srv.once('listening', () => srv.close(() => resolve(true)));
    if (host) srv.listen(port, host); else srv.listen(port);
  });
}
export async function portFree(port) {
  for (const host of [undefined, '127.0.0.1', '::1']) {
    if (!(await canListen(port, host))) return false;
  }
  return true;
}

// true if the site on this port is this copy of the kit
export async function isKitHub(port) {
  try {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 2500);
    const res = await fetch(`http://localhost:${port}/__kit`, { signal: ctrl.signal });
    clearTimeout(t);
    const body = await res.json();
    return body.kit === 'swe-prep' && path.resolve(body.root) === ROOT;
  } catch {
    return false;
  }
}

// the port this kit's site is on, or should start on: 5173 if it is ours or free,
// else the next free one. Port 5173 is the default of a common build tool, so another
// project on it is likely.
export async function findHubPort() {
  for (let p = HUB_PORT; p < HUB_PORT + 20; p += 1) {
    if (await isKitHub(p)) return { port: p, running: true };
    if (await portFree(p)) return { port: p, running: false };
  }
  return { port: HUB_PORT, running: false };
}

// the port this kit's ICA engine is on, or should start on: the wanted port if it
// is ours or free, else the next free one after it
export async function findIcaPort() {
  for (let p = ICA_PORT; p < ICA_PORT + 20; p += 1) {
    if (await isKitIca(p)) return { port: p, running: true };
    if (await portFree(p)) return { port: p, running: false };
  }
  return { port: ICA_PORT, running: false };
}

// true if something answers HTTP on localhost:port
export async function isUp(port) {
  try {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 1500);
    const res = await fetch(`http://localhost:${port}/`, { signal: ctrl.signal });
    clearTimeout(t);
    return res.status > 0;
  } catch {
    return false;
  }
}

export async function waitUp(port, seconds) {
  const end = Date.now() + seconds * 1000;
  while (Date.now() < end) {
    if (await isUp(port)) return true;
    await new Promise((r) => setTimeout(r, 700));
  }
  return false;
}
