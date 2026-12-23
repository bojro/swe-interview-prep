// Prints the generated daily plan as text, so it can be read without a browser.
// It loads the same generator the site uses (src/lib/plan.js) through Vite, so
// the two can never disagree.
//
//   node scripts/plan.mjs            today (day 1 if the plan has not started; a notice if it has ended)
// Each LeetCode line shows its list position as #N; that number is what lcStartAt takes.
//   node scripts/plan.mjs all        every day
//   node scripts/plan.mjs summary    one line per day with hours, then hours for each part
//   node scripts/plan.mjs options    finish dates from 2 to 12 weeks out, with the hours a day each one takes
//   node scripts/plan.mjs options 2027-02-10   the same, plus a row for that date
//   node scripts/plan.mjs 2026-12-29 one date
//
// What-if: add --set key=value (as many as needed) to summary, options, all or a date
// to see the plan with other settings. Nothing is written to my/plan.json.
//   node scripts/plan.mjs summary --set design=7 --set systems=true
//   node scripts/plan.mjs options 2027-02-10 --set rounds=3 --set list=neetcode150
//   node scripts/plan.mjs summary --set end=2027-02-10 --set due.ica=2027-01-08
// A value is read as JSON when it parses (numbers, true, false, lists), else as text.
//
// Run from the hub folder, or from the kit root with: npm run plan -- summary

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const argv = process.argv.slice(2);
// pull out the --set pairs; what is left is the command and its date
const whatIf = {};
const rest = [];
for (let i = 0; i < argv.length; i += 1) {
  if (argv[i] === '--set') {
    const pair = argv[i + 1] || '';
    const eq = pair.indexOf('=');
    if (eq < 1) { console.log(`--set needs key=value, for example --set design=7. Got "${pair}".`); process.exit(1); }
    const key = pair.slice(0, eq);
    let value = pair.slice(eq + 1);
    try { value = JSON.parse(value); } catch { /* keep it as text */ }
    if (key.startsWith('due.')) { whatIf.due = { ...(whatIf.due || {}), [key.slice(4)]: value }; } else whatIf[key] = value;
    i += 1;
  } else rest.push(argv[i]);
}
const arg = rest[0] || 'today';
const arg2 = rest[1];
const COMMANDS = ['today', 'all', 'summary', 'options'];
const isDate = (x) => /^\d{4}-\d{2}-\d{2}$/.test(x || '') && !Number.isNaN(Date.parse(`${x}T00:00:00`)) && new Date(`${x}T00:00:00`).toISOString().slice(0, 10) === x;
if (!COMMANDS.includes(arg) && !/^\d{4}-\d{2}-\d{2}$/.test(arg)) {
  console.log(`"${arg}" is not a plan command. Use one of: today, all, summary, options, or a date such as 2027-01-05.`);
  process.exit(1);
}
if (/^\d{4}-\d{2}-\d{2}$/.test(arg) && !isDate(arg)) { console.log(`${arg} is not a date.`); process.exit(1); }
if (rest.length > (arg === 'options' ? 2 : 1)) {
  console.log(`Did not understand "${rest.slice(arg === 'options' ? 2 : 1).join(' ')}". A what-if setting is written as two words: --set key=value`);
  process.exit(1);
}
if (Object.keys(whatIf).length) globalThis.__PLAN_WHAT_IF__ = whatIf;

if (!fs.existsSync(path.join(root, 'node_modules', 'vite'))) {
  console.log('The site is not installed yet. Run "npm start" once from the kit root (it installs everything), then run this again.');
  process.exit(1);
}
const { createServer } = await import('vite');
// make sure the user's folder exists, so the plan is read from their settings
const { ensureMy } = await import('../../scripts/lib.mjs');
ensureMy();

const server = await createServer({
  root,
  logLevel: 'error',
  server: { middlewareMode: true, hmr: false, fs: { allow: [path.resolve(root, '..')] } },
  appType: 'custom',
  optimizeDeps: { noDiscovery: true, include: [] },
});

try {
  const m = await server.ssrLoadModule('/src/lib/plan.js');
  const d = await server.ssrLoadModule('/src/lib/dates.js');
  const plan = m.buildPlan();
  const label = (day) => (day.date ? `${d.dayLabel(day.date)} (${day.ymd})` : 'undated');
  const head = (day) => (day.rest ? `REST   ${label(day)}` : `Day ${String(day.n).padStart(2)}  ${label(day)}`);
  const hours = (day) => m.fmtRange(m.dayRange(day));

  const printDay = (day) => {
    console.log(`\n${head(day)}${day.rest ? '' : `   ${hours(day)}`}`);
    day.items.forEach((it) => {
      console.log(`  [${it.kind}] ${it.position ? `#${it.position} ` : ''}${it.text}  (${it.rating ? `difficulty ${it.rating}/5, ` : ''}${it.worked ? 'worked in the guide, ' : ''}${it.timed ? `${it.timed} min timed, ` : ''}${it.range[0]}-${it.range[1]} min${it.timed ? ' with setup and review' : ''})   key=${it.key}`);
    });
  };

  const cfg = m.planConfig;
  if (Object.keys(whatIf).length) console.log(`WHAT-IF, not saved: ${JSON.stringify(whatIf)}`);
  console.log(m.isConfigured
    ? `Plan: ${cfg.start} to ${cfg.end}, ${plan.N} study days${cfg.hoursPerDay ? `, a limit of ${cfg.hoursPerDay} h a day` : ''}, list ${cfg.list || 'core81'}`
    : (cfg.start && cfg.end && cfg.start > cfg.end
      ? `Plan is NOT usable: "end" (${cfg.end}) is before "start" (${cfg.start}). Showing the preview.`
      : `Plan is NOT set up (my/plan.json has no dates). Showing the ${plan.N}-day preview.`));
  (plan.warnings || []).forEach((w) => console.log(`NOTE: ${w}`));
  if (plan.N === 0) { await server.close(); process.exit(0); }

  if (arg === 'options') {
    // The amount of work does not depend on the dates, so work backwards from it:
    // for each finish date, the hours a day it comes to with no days off.
    //   options              a table from 2 to 12 weeks
    //   options 2027-02-10   the same, plus a row for finishing by that date
    const parts = m.planParts(plan);
    const [lo, hi] = parts.total;
    const mid = (lo + hi) / 2;
    const h = (mins, days) => (Math.round((mins / 60 / days) * 10) / 10).toFixed(1);
    const start = m.isConfigured ? d.parseYmd(cfg.start) : d.addDays(d.today(), 1);
    let by = null;
    let byNote = '';
    if (arg2) {
      if (!isDate(arg2)) byNote = `"${arg2}" is not a date (use YYYY-MM-DD), so there is no extra row for it.`;
      else if (d.daysBetween(start, d.parseYmd(arg2)) < 0) byNote = `${arg2} is before the plan starts (${d.ymd(start)}), so there is no row for it.`;
      else by = d.parseYmd(arg2);
    }
    console.log(`\nThe plan as set: ${m.fmtRange(parts.total)} of work.`);
    const wideO = Math.max(44, ...parts.rows.map((r) => r.what.length));
    parts.rows.forEach((r) => console.log(`  ${r.label.padEnd(22)} ${r.what.padEnd(wideO)} ${m.fmtRange(r.range)}`));
    console.log(`\nStarting ${d.dayLabel(start)} and practising every day (middle estimate, then the range):\n`);
    console.log('  Finish by         That is     Hours a day');
    const row = (days, tag) => console.log(`  ${d.dayLabel(d.addDays(start, days - 1)).padEnd(17)} ${tag.padEnd(11)} ${h(mid, days).padStart(4)}   (${h(lo, days)} to ${h(hi, days)})`);
    const rows = [2, 3, 4, 5, 6, 8, 10, 12].map((w) => [w * 7, `${w} weeks`]);
    if (by) {
      const days = d.daysBetween(start, by) + 1;
      if (days >= 1) rows.push([days, `${days} days`]);
    }
    rows.sort((x, y) => x[0] - y[0]).forEach(([days, tag]) => row(days, tag));
    if (byNote) console.log(`\n${byNote}`);
    console.log('\nNot counted: redoing a problem that did not stick (10 to 15 minutes each) and the one-time setup.');
    console.log('Days off make the other days longer: divide by the days actually practised.');
    console.log('To see a lighter or heavier plan without saving it, add --set, for example: --set rounds=3 --set design=0');
  } else if (arg === 'all') {
    plan.calendar.forEach(printDay);
  } else if (arg === 'summary') {
    plan.calendar.forEach((day) => console.log(`${head(day)}${day.rest ? '' : `   ${hours(day)}   ${day.items.length} items`}`));
    const parts = m.planParts(plan);
    console.log('\nHours for each part:');
    const wide = Math.max(34, ...parts.rows.map((r) => r.what.length));
    parts.rows.forEach((r) => console.log(`  ${r.label.padEnd(22)} ${r.what.padEnd(wide)} ${(r.timed ? `${r.timed[0] === r.timed[1] ? r.timed[0] : `${r.timed[0]}-${r.timed[1]}`} min timed` : `${r.each[0]}-${r.each[1]} min each`).padEnd(19)} ${m.fmtRange(r.range)}`));
    const total = plan.study.reduce((n, day) => n + m.dayMinutes(day), 0);
    const worst = Math.max(...plan.study.map((day) => m.dayMinutes(day)));
    console.log(`\nTotal: ${m.fmtRange(parts.total)} over ${plan.N} study days.`);
    console.log(`Middle estimate: ${m.fmtHours(total / plan.N)} a day on average, ${m.fmtHours(worst)} on the heaviest day. Pace factor ${cfg.pace ?? 1}.`);
  } else {
    let day = null;
    if (/^\d{4}-\d{2}-\d{2}$/.test(arg)) day = plan.calendar.find((x) => x.ymd === arg);
    else {
      day = m.todayEntry(plan);
      const phase = m.planPhase();
      if (phase === 'before') console.log(`The plan has not started yet (it starts ${cfg.start}). Showing day 1.`);
      if (phase === 'after') console.log(`The plan ended on ${cfg.end}. Nothing is scheduled today. Run "npm run plan -- summary" for the whole plan; to keep going, extend "end" in my/plan.json.`);
      if (!day && phase !== 'after') day = plan.study[0];
      if (!day) { await server.close(); process.exit(0); }
    }
    if (!day) console.log(`No plan entry for ${arg}.`);
    else printDay(day);
  }
} finally {
  await server.close();
}
