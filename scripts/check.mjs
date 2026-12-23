// Reports whether this machine has what the kit needs. Changes nothing.
//   node scripts/check.mjs      (or: npm run check)

import fs from 'node:fs';
import path from 'node:path';
import { ROOT, MIN, checkTools, fmt, findIcaPort, findHubPort } from './lib.mjs';

const t = checkTools();
const row = (name, ok, detail) => console.log(`  ${ok ? 'ok     ' : 'MISSING'}  ${name.padEnd(8)} ${detail}`);

console.log(`\nSWE Interview Prep check (${t.os})\n`);
row('Node', t.node.ok, `${fmt(t.node.version)}   needs ${MIN.node.join('.')} or newer`);
row('npm', t.npm.ok, fmt(t.npm.version));
row('Python', t.python.ok, `${fmt(t.python.version)}${t.python.cmd ? ` (${t.python.cmd})` : ''}   needs ${MIN.python.join('.')} or newer; 3.12 or 3.13 runs every drill`);
if (t.python.ok && t.python.version && (t.python.version[0] > 3 || t.python.version[1] > 13)) {
  console.log('           note: newer than the versions every drill was written for; webapp-v2 needs 3.14 or older');
}
row('git', t.git.ok, `${fmt(t.git.version)}   used by the tools primer and the repo drills`);

const has = (p) => fs.existsSync(path.join(ROOT, p));
console.log('\nKit');
row('hub', has('hub/package.json'), has('hub/node_modules') ? 'installed' : 'not installed yet (npm start installs it)');
row('ICA', has('engines/ica/package.json'), has('engines/ica/node_modules') ? 'installed' : 'not installed yet (npm start installs it)');
row('drills', has('engines/manifest.json'), has('engines/manifest.json') ? 'manifest found' : 'engines/manifest.json is missing');
row('keys', has('keys'), has('keys') ? 'present (sealed)' : 'keys folder is missing');

row('my', true, has('my/plan.json') ? 'your folder exists' : 'not created yet (npm start creates it)');

let plan = {};
try { plan = JSON.parse(fs.readFileSync(path.join(ROOT, 'my/plan.json'), 'utf8')); } catch { /* reported below */ }
console.log('\nPlan');
console.log(plan.start && plan.end
  ? `  ${plan.name ? `${plan.name}: ` : ''}${plan.start} to ${plan.end}${plan.hoursPerDay ? `, a limit of ${plan.hoursPerDay} hours a day` : ''}${has('my/me.md') ? '' : ' (my/me.md is missing: say "set me up" to finish)'}`
  : '  not set up yet: in Claude Code, say "set me up"');

console.log('\nRunning now');
const hub = await findHubPort();
console.log(`  hub  http://localhost:${hub.port}  ${hub.running ? 'up' : 'not running'}`);
const ica = await findIcaPort();
console.log(`  ICA  http://localhost:${ica.port}  ${ica.running ? 'up' : 'not running'}\n`);

const ready = t.node.ok && t.npm.ok && t.python.ok;
if (!ready) {
  console.log('Fix the MISSING lines above, then run this again.\n');
  process.exitCode = 1;
}
