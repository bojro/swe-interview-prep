// One flat list of every behavioral question, each with a plain theme, and the rule
// that decides which of the user's stories the site offers for a question.
//
// The Leadership Principles in lp.js stay the organising set. A theme is the plain
// subject a Leadership Principle is about ("a mistake you owned" for Earn Trust), so
// that the user sees what the story is before the name a company gives it. Every
// Leadership Principle has one theme; a question takes its Leadership Principle's
// theme unless it names its own.
//
// Nothing in this file touches the browser or the my/ folder, so the plan generator,
// the page and the scripts in hub/scripts all read the same list.

import { lps, lpById } from './lp.js';
import { generalQuestions } from './behavioral.js';

// `story` is how a plan item names the story for that theme. `lp` is the most-asked
// Leadership Principle the theme stands for; themes without one have no story item.
export const themes = [
  { id: 'mistake', name: 'Mistakes and feedback', story: 'a mistake you owned', lp: 'trust' },
  { id: 'conflict', name: 'Disagreement', story: 'a disagreement', lp: 'backbone' },
  { id: 'init', name: 'Initiative', story: 'something you took on without being asked', lp: 'own' },
  { id: 'deliver', name: 'Deadlines', story: 'a deadline under pressure', lp: 'deliver' },
  { id: 'learn', name: 'Learning', story: 'something you had to learn fast', lp: 'learn' },
  { id: 'user', name: 'Users', story: 'something you changed for the people who use it', lp: 'co' },
  { id: 'judge', name: 'Decisions', story: 'a decision you made without all the facts', lp: 'bfa' },
  { id: 'depth', name: 'Your work in depth', story: null, lp: null },
  { id: 'people', name: 'Working with people', story: null, lp: null },
  { id: 'about', name: 'About you', story: null, lp: null },
];
export const themeById = Object.fromEntries(themes.map((t) => [t.id, t]));

// The order stories are taken in. `stories` in my/plan.json says how many: 7 is all of
// them, 5 stops after learning, 3 stops after initiative.
export const storyThemes = themes.filter((t) => t.lp);
export const storyCount = (n) => (Number.isInteger(n) && n >= 0 ? Math.min(n, storyThemes.length) : storyThemes.length);
// "a mistake you owned (Earn Trust)"
export const storyLabel = (t) => `${t.story} (${lpById[t.lp].name})`;

// ---------- every question ----------
export const allQuestions = [
  ...generalQuestions,
  ...lps.flatMap((l) => l.questions.map((qq, i) => ({ ...qq, lp: l.id, qid: `${l.id}:${i}`, theme: qq.theme || l.theme }))),
];
export const questionById = Object.fromEntries(allQuestions.map((q) => [q.qid, q]));

// The most-asked questions, most reported first. The first twelve follow the ranking in
// `lpTop` (lp.js); then the answers about yourself that open and close almost every
// round; then the rest in bank order. A qid is the Leadership Principle's id (or
// gen:<group>) and the question's position in its list, so a question added in the
// middle of a list moves the ones after it.
const REPORTED_FIRST = [
  'deliver:0', 'backbone:0', 'trust:0', 'own:0', 'deliver:1', 'bfa:0', 'learn:0', 'co:0',
  'deliver:2', 'gen:team:1', 'bfa:1', 'gen:projects:5',
  'gen:open:0', 'gen:open:1', 'gen:open:3', 'gen:self:1', 'gen:close:2',
];
const hot = allQuestions.filter((q) => q.hot);
const ranked = REPORTED_FIRST.map((id) => questionById[id]).filter((q) => q && q.hot);
export const mostAsked = [...ranked, ...hot.filter((q) => !ranked.includes(q))];
export const HOT_COUNT = mostAsked.length;
// the page's order: the most-asked set, then everything else
export const orderedQuestions = [...mostAsked, ...allQuestions.filter((q) => !q.hot)];

// A question takes a story unless it is an opener or closer, or its answer is one of
// the user's own answers about themselves (my/answers.json).
export const takesStory = (q) => !q.noStory && !q.answer;

// ---------- which stories go with which question ----------
// A story's main subjects are the Leadership Principles in `lps` and its `themes`; the
// ones in `also` are what it can stretch to. A question's main subjects are its own
// Leadership Principle and its theme; its `also` list is what else a good answer shows.
// The rule is the same from both sides: a story is offered when a main subject of one
// is a main or stretch subject of the other. Two stretches meeting is not enough.
export const storyThemesOf = (s) => (Array.isArray(s.themes) && s.themes.length
  ? s.themes
  : [...new Set((s.lps || []).map((id) => lpById[id]?.theme).filter(Boolean))]);

function strength(q, s) {
  const sMain = [...(s.lps || []), ...storyThemesOf(s).map((t) => `theme:${t}`)];
  const sAlso = s.also || [];
  const qMain = [q.lp === 'gen' ? null : q.lp, `theme:${q.theme}`].filter(Boolean);
  const qAlso = q.also || [];
  const meets = (a, b) => a.some((x) => b.includes(x));
  if (meets(sMain, qMain)) return 2;
  if (meets(sMain, qAlso) || meets(sAlso, qMain)) return 1;
  return 0;
}

// The stories to show under a question, strongest first. `fit` is 'fits' when the user
// confirmed in a story interview that the story answers this question (its id is in the
// story's `fits`), and 'could' when only the subjects line up.
export function offersFor(q, stories) {
  if (!takesStory(q)) return [];
  return stories
    .map((s) => ({ s, fit: (s.fits || []).includes(q.qid) ? 'fits' : 'could', n: strength(q, s) }))
    .filter((o) => o.fit === 'fits' || o.n > 0)
    .sort((a, b) => (a.fit === b.fit ? b.n - a.n : a.fit === 'fits' ? -1 : 1));
}

// Where the user stands on the most-asked questions: how many have a story they
// confirmed, how many only have one that could fit (the main subjects meet), and how
// many have none. A story that only stretches to a question does not count as cover.
export function coverage(stories) {
  const out = { fits: 0, could: 0, none: 0, storyQuestions: 0 };
  mostAsked.filter(takesStory).forEach((q) => {
    out.storyQuestions += 1;
    const offers = offersFor(q, stories);
    if (offers.some((o) => o.fit === 'fits')) out.fits += 1;
    else if (offers.some((o) => o.n === 2)) out.could += 1;
    else out.none += 1;
  });
  return out;
}

// Which story themes have a story: the theme is in the story's `themes`, or the theme's
// Leadership Principle is in its `lps`.
export const coveredThemes = (stories, wanted = storyThemes) => wanted.filter((t) => stories.some((s) => storyThemesOf(s).includes(t.id) || (s.lps || []).includes(t.lp)));

// Experiences that carry more than one story, most first: [["CourseFit", 3], ...]
export function reuse(stories) {
  const n = {};
  stories.forEach((s) => { if (s.context) n[s.context] = (n[s.context] || 0) + 1; });
  return Object.entries(n).filter(([, c]) => c > 1).sort((a, b) => b[1] - a[1]);
}
