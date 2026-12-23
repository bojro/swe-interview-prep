// Prints the most-asked behavioral questions in the order the Behaviorals page numbers
// them, so a practice sitting in chat asks the same questions the site shows.
//
//   node hub/scripts/questions.mjs            every most-asked question, one line each
//   node hub/scripts/questions.mjs 6 10       questions 6 to 10 with what to grade against
//   node hub/scripts/questions.mjs cover      which of the user's stories go with each one
//   node hub/scripts/questions.mjs cover 2    the questions story 2 could answer, nearest first
//
// It reads the same files the site does (src/data) and, for `cover`, my/stories.json.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { lpById, universalProbes } = await import('../src/data/lp.js');
const { gradeRules } = await import('../src/data/behavioral.js');
const { mostAsked, themeById, takesStory, offersFor, coverage } = await import('../src/data/questions.js');

const [a, b] = process.argv.slice(2);
const subject = (q) => `${themeById[q.theme].name}${q.lp === 'gen' ? '' : `, ${lpById[q.lp].name}`}`;
const line = (q, i) => `${String(i + 1).padStart(2)}. ${q.q}  [${q.qid}; ${subject(q)}]`;

if (a === 'cover' && /^\d+$/.test(b || '')) {
  // one story: the most-asked questions it is offered for, the nearest subjects first
  const file = path.resolve(root, '..', 'my', 'stories.json');
  const stories = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : [];
  const story = stories.find((s) => String(s.id) === b);
  if (!story) { console.log(`No story ${b} in my/stories.json.`); process.exit(0); }
  const rows = mostAsked.map((q, i) => ({ q, i, o: offersFor(q, [story])[0] })).filter((r) => r.o);
  rows.sort((x, y) => (x.o.fit === y.o.fit ? y.o.n - x.o.n : x.o.fit === 'fits' ? -1 : 1));
  console.log(`Story ${story.id}, "${story.title}":`);
  rows.forEach((r) => console.log(`  ${r.o.fit === 'fits' ? 'fits     ' : r.o.n === 2 ? 'could fit' : 'a stretch'}  ${line(r.q, r.i)}`));
  if (!rows.length) console.log('  No most-asked question lines up with it.');
} else if (a === 'cover') {
  const file = path.resolve(root, '..', 'my', 'stories.json');
  const stories = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : [];
  mostAsked.forEach((q, i) => {
    const offers = offersFor(q, stories);
    const fits = offers.filter((o) => o.fit === 'fits').map((o) => o.s.id);
    const could = offers.filter((o) => o.fit !== 'fits' && o.n === 2).map((o) => o.s.id);
    const stretch = offers.filter((o) => o.fit !== 'fits' && o.n < 2).map((o) => o.s.id);
    const rest = [could.length ? `could fit: story ${could.join(', ')}` : '', stretch.length ? `a stretch: story ${stretch.join(', ')}` : ''].filter(Boolean).join('; ');
    const what = !takesStory(q) ? 'about you, no story'
      : fits.length ? `fits: story ${fits.join(', ')}${rest ? `; ${rest}` : ''}`
        : rest || 'no story';
    console.log(`${line(q, i)}\n      ${what}`);
  });
  const c = coverage(stories);
  console.log(`\nOf the ${c.storyQuestions} most-asked questions that take a story: ${c.fits} have a story confirmed to fit, ${c.could} have one that could fit, ${c.none} have none. A stretch does not count as cover.`);
} else if (/^\d+$/.test(a || '')) {
  const from = Math.max(1, Number(a));
  const to = Math.min(mostAsked.length, /^\d+$/.test(b || '') ? Number(b) : from);
  console.log('Grades:');
  gradeRules.forEach((g) => console.log(`  ${g.h}: ${g.d}`));
  mostAsked.slice(from - 1, to).forEach((q, k) => {
    const lp = q.lp === 'gen' ? null : lpById[q.lp];
    console.log(`\n${line(q, from - 1 + k)}`);
    if (q.answer) console.log(`  Their own answer is kept in my/answers.json under "${q.answer}".`);
    if (q.listen) console.log(`  Listen for: ${q.listen}`);
    if (lp) {
      console.log(`  Strong: ${lp.strong}`);
      console.log(`  Weak: ${lp.weak}`);
      console.log(`  Trap: ${lp.trap}`);
    }
    console.log(`  One follow-up, from: ${(lp ? lp.probes : universalProbes.slice(0, 4)).join(' | ')}`);
  });
} else {
  mostAsked.forEach((q, i) => console.log(line(q, i)));
}
