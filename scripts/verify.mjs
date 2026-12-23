// Runs every codebase round from engines/manifest.json the way a user would
// (set up, run the tests) and checks the result against the starting state the
// manifest records. Run it by hand after changing a round:
//   node scripts/verify.mjs   (add a round id to run one)
//
// It does not open any answer key. It only confirms that each round installs
// and starts in the state it is supposed to start in.

import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, IS_WINDOWS } from './lib.mjs';

const only = process.argv.slice(2);
const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'engines/manifest.json'), 'utf8'));
const rounds = manifest.filter((e) => e.group !== 'ica' && (!only.length || only.includes(e.id)));

function run(cmd, cwd) {
  const r = IS_WINDOWS
    ? spawnSync('powershell.exe', ['-NoProfile', '-Command', cmd], { cwd, encoding: 'utf8' })
    : spawnSync('sh', ['-c', cmd], { cwd, encoding: 'utf8' });
  return { code: r.status, out: `${r.stdout || ''}${r.stderr || ''}` };
}

// "10 failed, 15 passed" or "Ran 19 tests: FAILED (failures=8, errors=1)" -> the counts to look for
const expected = (pristine) => (pristine.match(/\d+ (?:failed|passed)|(?:failures|errors)=\d+/g) || []);

let bad = 0;
for (const e of rounds) {
  const cwd = path.join(ROOT, e.path);
  const cmds = IS_WINDOWS && e.windows ? e.windows : e;
  const want = expected(e.pristine || '');
  if (!(cmds.test || []).length || !want.length) { console.log(`skip  ${e.id} (nothing to run)`); continue; }
  let out = '';
  for (const c of cmds.setup || []) { const r = run(c, cwd); out += r.out; if (r.code !== 0) { out += `\n[setup failed: ${c}]`; break; } }
  for (const c of cmds.test) out += run(c, cwd).out;
  const missing = want.filter((w) => !out.includes(w));
  if (missing.length) {
    bad += 1;
    console.log(`FAIL  ${e.id}: expected "${e.pristine}", did not find ${missing.join(', ')}`);
    console.log(out.split('\n').slice(-12).map((l) => `      ${l}`).join('\n'));
  } else {
    console.log(`ok    ${e.id}: ${e.pristine}`);
  }
}
console.log(bad ? `\n${bad} round(s) did not start in the expected state.` : '\nEvery round starts in its expected state.');
process.exit(bad ? 1 : 0);
