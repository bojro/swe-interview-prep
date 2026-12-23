// Counts the sentence patterns that make prose read as machine-written, so they
// can be found and edited. It reports; it does not rewrite. A count of zero is
// not the goal: one group of three or one "rather than" on a page is ordinary.
//
//   node scripts/prose-lint.mjs                 the kit's reader-facing files
//   node scripts/prose-lint.mjs README.md ...   the files you name
//   node scripts/prose-lint.mjs --all           every Markdown file and the site's text
//   add --hits to list every match with its line number
//
// The rules come from published comparisons of model and human text and from
// editors' catalogues. Each one has false positives, noted beside it. Code
// blocks, inline code, URLs and Markdown tables' rule lines are skipped.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const showHits = args.includes('--hits');
const all = args.includes('--all');
const named = args.filter((a) => !a.startsWith('--'));

// what a visitor or user actually reads
const READER_FACING = [
  'README.md', 'CLAUDE.md', 'guides', '.claude/skills', 'templates/my/README.md',
  'engines/README.md', 'engines/ai-assisted/README.md', 'engines/live-codebase/README.md',
  'hub/src/pages', 'hub/src/data/roundsGuide.js', 'hub/src/data/systemDesign.js', 'hub/src/data/systems.js',
  'hub/src/data/questions.js', 'hub/src/data/companyPrep.js',
  'hub/src/data/behavioral.js', 'hub/src/data/lp.js', 'hub/src/data/problems.js',
];

const SKIP_DIRS = new Set(['node_modules', '.git', '.next', 'dist', '.venv', '.seed', '__pycache__', 'my', '.preview']);
function walk(p, out) {
  const full = path.join(ROOT, p);
  if (!fs.existsSync(full)) return out;
  if (fs.statSync(full).isDirectory()) {
    for (const e of fs.readdirSync(full)) if (!SKIP_DIRS.has(e)) walk(path.join(p, e), out);
  } else if (/\.(md|jsx|js)$/.test(p) && !/patternGuides|neetcode\.js|pyHighlight/.test(p)) out.push(p);
  return out;
}
const targets = named.length ? named.flatMap((n) => walk(n, []))
  : all ? walk('.', []).filter((f) => f.endsWith('.md') || f.startsWith('hub/src/pages') || f.startsWith('hub/src/data'))
    : READER_FACING.flatMap((n) => walk(n, []));

// ---------- pull the prose out of a file ----------
function proseLines(file) {
  const text = fs.readFileSync(path.join(ROOT, file), 'utf8');
  const lines = text.split('\n');
  const out = [];
  if (file.endsWith('.md')) {
    let fence = false;
    lines.forEach((raw, i) => {
      if (/^\s*```/.test(raw)) { fence = !fence; return; }
      if (fence || /^\s*\|?\s*:?-{3,}/.test(raw)) return;
      out.push([i + 1, raw]);
    });
  } else {
    // source files: keep string literals and JSX text that read as sentences
    lines.forEach((raw, i) => {
      const line = raw.trim();
      if (/^(import|export \{|\/\/|\*|\/\*)/.test(line)) return;
      const bits = [];
      for (const m of raw.matchAll(/'((?:[^'\\]|\\.){25,})'|"((?:[^"\\]|\\.){25,})"|`((?:[^`\\]|\\.){25,})`/g)) bits.push(m[1] || m[2] || m[3]);
      if (!bits.length && /^[A-Za-z(][^{}<>=;]{30,}$/.test(line)) bits.push(line); // a line of JSX text
      const s = bits.join(' ').replace(/\\'/g, "'");
      if (/\s/.test(s) && !/^[./\w-]+$/.test(s)) out.push([i + 1, s]);
    });
  }
  return out.map(([n, s]) => [n, s
    .replace(/`[^`]*`/g, ' ')            // inline code
    .replace(/\$\{[^}]*\}/g, ' ')        // template holes
    .replace(/https?:\/\/\S+/g, ' ')     // links
    .replace(/<[^>]+>/g, ' ')]);         // tags
}

// ---------- the rules ----------
// [id, what it is, pattern, note on false positives]
const RULES = [
  ['contrast', 'contrast frame ("not just X", "X rather than simply Y")',
    /\bnot (just|only|simply|merely)\b|\brather than (simply|merely|just|relying)\b|\b(isn't|is not|aren't|it's not)\b[^.?!]{0,60}[,;]\s*(it|this|they)('s| is| are)\b|\bmore than (just )?an? \w+,/gi,
    'fine when it corrects something the reader really believes'],
  ['importance', 'importance flag ("this matters", "worth noting")',
    /\b(this|that|which) matters\b|\bmatters (because|most)\b|\bit'?s (worth|important|crucial) (noting|to note|to remember)\b|\b(keep|bear) in mind\b/gi, 'say the reason instead'],
  ['ing-tail', 'trailing -ing clause adding a vague result',
    /,\s+(thereby\s+)?(ensuring|highlighting|underscoring|emphasizing|reflecting|showcasing|making|allowing|enabling|creating|providing|helping|giving|leading to|resulting in)\b[^.?!]*[.?!]/gi,
    'fine when the participle names a concrete action'],
  ['appositive', 'noun restated after a comma ("a log, a plain-text log")',
    /\b(\w{4,})\b[^.?!,]{0,40},\s+(a|an|the)\s+(\w+\s+){0,3}\1\b/gi, 'fine once, to define a term'],
  ['triad', 'group of three ("fast, flexible, and focused")',
    /\b[\w'-]+(?: [\w'-]+){0,3},\s+[\w'-]+(?: [\w'-]+){0,3},?\s+(?:and|or)\s+[\w'-]+/gi,
    'real lists of three things match too; a person decides'],
  ['pair', 'paired adjectives ("clear and concise")',
    /\b(clear|simple|fast|quick|easy|robust|powerful|seamless|comprehensive|effective|efficient|practical|real|honest|specific|concrete) and (clear|simple|fast|quick|easy|robust|powerful|seamless|comprehensive|effective|efficient|practical|concise|reliable|honest|specific|concrete)\b/gi, ''],
  ['opener', 'stock opener or transition',
    /(^|[.?!]\s+)(together,? these|ultimately|overall|in (summary|conclusion|short|essence)|looking ahead|furthermore|additionally|moreover|at its core|that said|in other words)\b|\b(let's|let us) (dive|break|explore|unpack)\b|\bhere'?s (the thing|why|the kicker)\b/gi, ''],
  ['reveal', 'colon or question reveal ("The result: ...", "The catch?")',
    /\b(the|here's the) (result|catch|problem|answer|takeaway|upshot|bottom line|truth|reality|best part|point|trick|key)\s*[:?]/gi, ''],
  ['tradeoff', 'tradeoff denial ("without sacrificing")', /\bwithout (sacrificing|losing|compromising)\b/gi, ''],
  ['copula', '"serves as" for "is"', /\b(serves?|stands?|functions?) as (a|an|the)\b|\bboasts? (a|an)\b/gi, ''],
  ['intensifier', 'minimiser or intensifier',
    /\b(simply|seamlessly|effortlessly|truly|genuinely|incredibly|remarkably|deeply|honestly|actually|really|very)\b/gi, '"really" and "very" are often fine in speech'],
  ['vocab', 'stock vocabulary',
    /\b(delve|tapestry|testament|pivotal|intricate|landscape|underscore|vibrant|showcas\w+|foster\w*|leverage\w*|robust|comprehensive|seamless\w*|empower\w*|navigate|realm|crucial|multifaceted|holistic|streamlin\w+|elevate|unlock\w*|dependable|meaningful|thoughtful|nuanced|journey)\b/gi,
    'literal uses are fine; density is the signal'],
  ['fragment', 'slogan fragments ("No fluff. No filler.")', /(^|[.?!]\s+)(No \w+\.\s+){2,}|(^|[.?!]\s+)(\w+\.\s+){3,}/g, ''],
  ['dash', 'em dash', /—/g, 'a house-style choice; no longer a reliable sign'],
  ['residue', 'chat residue', /\b(certainly|absolutely|great question)!|\bI hope this helps\b|\blet me know if\b/gi, ''],
];

const perFile = [];
const totals = Object.fromEntries(RULES.map((r) => [r[0], 0]));
let allWords = 0;
for (const file of targets) {
  const lines = proseLines(file);
  const words = lines.reduce((n, [, s]) => n + (s.match(/[A-Za-z']+/g) || []).length, 0);
  if (words < 40) continue;
  const counts = {}; const hits = [];
  for (const [id, , re] of RULES) {
    counts[id] = 0;
    for (const [n, s] of lines) {
      for (const m of s.matchAll(re)) { counts[id] += 1; hits.push([n, id, m[0].trim().slice(0, 90)]); }
    }
    totals[id] += counts[id];
  }
  allWords += words;
  const flagged = Object.entries(counts).filter(([id]) => id !== 'triad' && id !== 'dash').reduce((n, [, c]) => n + c, 0);
  perFile.push({ file, words, counts, hits, rate: (flagged / words) * 500, triads: (counts.triad / words) * 500 });
}

perFile.sort((a, b) => b.rate - a.rate);
const pad = (s, n) => String(s).padEnd(n);
console.log(`${pad('file', 46)}${pad('words', 7)}${pad('flags/500w', 12)}${pad('triads/500w', 13)}most common`);
for (const f of perFile) {
  const top = Object.entries(f.counts).filter(([id, c]) => c && id !== 'triad').sort((a, b) => b[1] - a[1]).slice(0, 3).map(([id, c]) => `${id} ${c}`).join(', ');
  console.log(`${pad(f.file.slice(-45), 46)}${pad(f.words, 7)}${pad(f.rate.toFixed(1), 12)}${pad(f.triads.toFixed(1), 13)}${top}`);
  if (showHits) f.hits.sort((a, b) => a[0] - b[0]).forEach(([n, id, t]) => console.log(`    ${pad(n, 5)}${pad(id, 12)}${t}`));
}
console.log(`\n${perFile.length} files, ${allWords} words. Totals per 500 words:`);
for (const [id, what, , note] of RULES) {
  if (totals[id]) console.log(`  ${pad(id, 12)}${pad(totals[id], 6)}${pad(((totals[id] / allWords) * 500).toFixed(2), 7)}${what}${note ? ` (${note})` : ''}`);
}
console.log('\nOrdinary for 500 words: 0 to 1 groups of three, no importance flags, at most one trailing -ing clause and one');
console.log('comma restatement. Three or more of one kind in a paragraph is worth a look. Do not drive the counts to zero.');
