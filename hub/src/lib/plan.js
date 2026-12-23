// The daily plan generator.
//
// Input: my/plan.json (dates, rest days, hours) plus the fixed content of the
// kit. Output: one entry per calendar day, each with a list of items to check off.
//
// Nothing here is stored. The plan is rebuilt from plan.json every time the
// site loads, so changing a date re-flows everything. Check marks are keyed by
// WHAT the item is (`lc:p12`, `ica:job-queue`), never by its date, so progress
// survives a re-flow.
//
// The plan has five parts and nothing else:
//   LeetCode        all problems in list order, spread so that each day carries about
//                   the same estimated minutes
//   ICA             as many four-level problems as `ica` in plan.json says (3 by default)
//   Codebase rounds the tools primer, then as many rounds as `rounds` says (5 by default)
//                   (ICA sittings and rounds are the long blocks; they are spread
//                   evenly and kept on separate days when there are enough days)
//   Stories and     day 1: the openers, the answers about yourself (openers). Then one
//   openers         story a day, each for one of the most-asked Leadership Principles and
//                   named by its plain theme (story-interview). `stories` in plan.json
//                   says how many: 7 by default, 5 or 3 for a shorter build
//   Behaviorals     the most-asked questions out loud, five at a time, after those
//   Design          optional and off by default: `design` in plan.json is how many
//                   design rounds to hold; the building blocks they need come first
//
// `add` in plan.json puts more ICA problems or rounds into the plan by key
// (`ica:job-queue`, `ai:webapp-v2`); `skip` takes any item out; `due` gives a
// part a date it must be finished before.

import { planConfig as cfg } from './my.js';
import { problems, sections, positionOf } from '../data/problems.js';
import { icaProblems, icaApp, engines } from '../data/engines.js';
import { storyThemes, storyCount, storyLabel, HOT_COUNT } from '../data/questions.js';
import { designProblems, designBlocks } from '../data/systemDesign.js';
import { systemsBlocks, systemsLabs, systemsQuizzes } from '../data/systems.js';
import { parseYmd, ymd, addDays, daysBetween, today, isValidYmd } from './dates.js';

const PREVIEW_DAYS = 28;
const sectionTitle = Object.fromEntries(sections.map((s) => [s.id, s.title]));

// The story themes the plan holds, each standing for one of the most-asked Leadership
// Principles, in the order they are taken (`stories` in plan.json: 7, 5 or 3), and how
// many questions are in the most-asked set.
export const planStories = storyThemes.slice(0, storyCount(cfg.stories));
export const HOT_QUESTIONS = HOT_COUNT;

export { cfg as planConfig };
export const isConfigured = isValidYmd(cfg.start) && isValidYmd(cfg.end) && cfg.start <= cfg.end;

// Every item carries a time range [low, high] in minutes; `minutes` is its midpoint.
function item(key, kind, text, extra = {}) {
  const range = extra.range || [0, 0];
  return {
    key, kind, text, to: null, href: null, ...extra,
    range, minutes: (range[0] + range[1]) / 2,
  };
}

// `pace` in plan.json scales the LeetCode estimates to the user's measured speed
const pace = Number(cfg.pace) > 0 ? Number(cfg.pace) : 1;
const paced = ([lo, hi]) => [Math.round(lo * pace), Math.round(hi * pace)];

function buildCalendar() {
  if (!isConfigured) {
    return Array.from({ length: PREVIEW_DAYS }, (_, i) => ({ date: null, ymd: null, rest: false, n: i + 1, items: [] }));
  }
  const start = parseYmd(cfg.start);
  const span = daysBetween(start, parseYmd(cfg.end)) + 1;
  const rest = new Set(Array.isArray(cfg.restDays) ? cfg.restDays : []);
  let n = 0;
  return Array.from({ length: span }, (_, i) => {
    const date = addDays(start, i);
    const key = ymd(date);
    const isRest = rest.has(key);
    if (!isRest) n += 1;
    return { date, ymd: key, rest: isRest, n: isRest ? null : n, items: [] };
  });
}

export function buildPlan() {
  const calendar = buildCalendar();
  const study = calendar.filter((d) => !d.rest);
  const N = study.length;
  if (N === 0) return { calendar, study, N, warnings: ['Every day in the range is a rest day, so there is nothing to schedule.'] };

  // plan.json can drop items: `skip` is a list of item keys, `lcStartAt` is the
  // 1-based list position to start from (earlier problems are treated as done).
  // Everything is filtered BEFORE it is laid out, so what is left spreads over
  // the whole plan and a skipped item leaves no hole.
  const skip = new Set(Array.isArray(cfg.skip) ? cfg.skip : []);
  const add = new Set(Array.isArray(cfg.add) ? cfg.add : []);
  // Things in plan.json that could not be used, or that the plan could only meet badly.
  // The plan script prints them and the Plan page shows them, so a typo or an
  // impossible date is never silently swallowed.
  const warnings = [];
  const warn = (text) => { if (!warnings.includes(text)) warnings.push(text); };
  const keep = (list) => list.filter((it) => !skip.has(it.key));
  const firstLc = Math.max(0, Math.min(problems.length - 1, (Number(cfg.lcStartAt) || 1) - 1));

  // `due` in plan.json gives a part a deadline: { "ica": "2027-01-08" } means every
  // ICA sitting lands on a study day before that date. Parts: ica, rounds, design, systems, behaviorals.
  const due = cfg.due && typeof cfg.due === 'object' ? cfg.due : {};
  const DUE_PARTS = ['ica', 'rounds', 'design', 'systems', 'behaviorals'];
  Object.entries(due).forEach(([part, date]) => {
    if (!DUE_PARTS.includes(part)) warn(`"due" has "${part}", which is not a part. The parts are ${DUE_PARTS.join(', ')}. Ignored.`);
    else if (date != null && !isValidYmd(date)) warn(`"due.${part}" is "${date}", which is not a date (use YYYY-MM-DD). Ignored.`);
    else if (isValidYmd(date) && isConfigured && date <= cfg.start) warn(`"due.${part}" is ${date}, which is not after the plan's start (${cfg.start}). Nothing can be done before it, so that part sits on the first day.`);
  });
  const limitFor = (part) => {
    if (!isValidYmd(due[part]) || !isConfigured) return N;
    const n = study.filter((d) => d.ymd < due[part]).length;
    return Math.max(1, Math.min(N, n));
  };
  if (isConfigured && Array.isArray(cfg.restDays)) {
    const outside = cfg.restDays.filter((r) => !isValidYmd(r) || r < cfg.start || r > cfg.end);
    if (outside.length) warn(`"restDays" has ${outside.join(', ')}, outside the plan's dates or not a date. Ignored.`);
  }

  // ---- the lists ----
  // Each problem's range is the first attempt (scaled by `pace`) plus the review of
  // the accepted solution with Claude, which takes six to twelve minutes whoever you are.
  const REVIEW = [6, 12];
  const lc = keep(problems.slice(firstLc).map((p) => item(`lc:${p.id}`, 'lc', p.name, {
    range: [paced(p.range)[0] + REVIEW[0], paced(p.range)[1] + REVIEW[1]],
    review: true,
    href: p.freeUrl || p.url,
    rating: p.rating,
    section: sectionTitle[p.section],
    sectionId: p.section,
    position: positionOf[p.id],
  })));

  // How many ICA problems and codebase rounds the plan holds is a setting: `ica`
  // and `rounds` in plan.json are counts (0 leaves the part out). The ones marked
  // core in the manifest are taken first, then the rest in manifest order; `add`
  // puts in a specific one on top. Whatever is chosen is done easiest first.
  // a count may arrive as 7, "7" or 2.5 from a hand-edited file: read it as a whole
  // number, never below zero, and say so when it had to be corrected
  const count = (v, fallback, max, name) => {
    if (v === undefined || v === null || v === '') return fallback;
    const n = Number(v);
    if (!Number.isFinite(n)) { warn(`"${name}" is ${JSON.stringify(v)}, which is not a number. Using ${fallback}.`); return fallback; }
    const whole = Math.max(0, Math.floor(n));
    if (typeof v !== 'number' || whole !== v) warn(`"${name}" is ${JSON.stringify(v)}; read as ${Math.min(whole, max)}.`);
    else if (whole > max) warn(`"${name}" is ${v}, and there are only ${max}. Using ${max}.`);
    return Math.min(whole, max);
  };
  const take = (all, n, key) => {
    const ranked = [...all.filter((x) => x.core), ...all.filter((x) => !x.core)];
    const chosen = new Set(ranked.slice(0, n).map((x) => x.id));
    return all.filter((x) => chosen.has(x.id) || add.has(key(x)));
  };
  const icaWanted = count(cfg.ica, icaProblems.filter((q) => q.core).length, icaProblems.length, 'ica');
  const ica = keep(take(icaProblems, icaWanted, (q) => `ica:${q.id}`).map((q) => item(`ica:${q.id}`, 'ica', `ICA: ${q.title}`, {
    range: [100, 115], timed: icaApp?.minutes || 90, to: '/ica', rating: q.difficulty,
  })));

  const allRounds = engines.filter((e) => e.group !== 'ica');
  const roundsWanted = cfg.codebaseRounds === false ? 0
    : count(cfg.rounds, allRounds.filter((e) => e.core).length, allRounds.length, 'rounds');
  const picked = take(allRounds, roundsWanted, (e) => `ai:${e.id}`);
  const rounds = !picked.length ? [] : keep([
    item('ai:primer', 'round', 'Tools primer: terminal, git, pytest, reading a web app', { range: [40, 80], to: '/rounds' }),
    ...picked.map((e) => item(`ai:${e.id}`, 'round',
      `${e.group === 'ai-assisted' ? 'AI round' : 'No-AI round'}: ${e.title}`, {
        // setup, the timed part and the debrief; from the manifest when it has an estimate
        range: Array.isArray(e.totalMinutes) ? e.totalMinutes : [(e.minutes || 60) + 25, (e.minutes || 60) + 50],
        timed: e.minutes || null,
        rating: e.difficulty,
        to: '/rounds',
      })),
  ]);

  // The openers session: the answers about yourself, said to Claude and kept in
  // my/answers.json. Each one is said aloud and timed, and "why this company" is asked
  // once for each company already named.
  const openers = keep([item('open:answers', 'behavioral',
    'Openers: your answers about yourself (say "run my openers" to Claude)', { range: [25, 45], to: '/behavioral' })]);

  // One story for each theme, keyed by its Leadership Principle so check marks made
  // under the old wording still count. The range covers the interview and the timed
  // retelling that ends it.
  const principles = keep(planStories.map((t) => item(`lp:${t.lp}`, 'behavioral',
    `Story: ${storyLabel(t)}: tell it to Claude`, { range: [40, 80], to: '/behavioral' })));

  const sittings = keep(Array.from({ length: Math.ceil(HOT_QUESTIONS / 5) }, (_, k) => {
    const from = k * 5 + 1;
    const to = Math.min(HOT_QUESTIONS, from + 4);
    return item(`beh:${k}`, 'behavioral', `Behaviorals: most-asked questions ${from} to ${to}, out loud`, {
      range: [(to - from + 1) * 3, (to - from + 1) * 5], to: '/behavioral',
    });
  }));

  // Design rounds, if any were asked for. The order they are taken in mixes class
  // design and system design, easiest first, so a small count still covers both.
  const DESIGN_ORDER = ['parking-lot', 'scale-web-app', 'library-management', 'url-shortener', 'vending-machine',
    'rate-limiter', 'elevator', 'notification-service', 'chat-app', 'key-value-store',
    'web-crawler', 'news-feed', 'file-storage', 'ride-sharing'];
  const designRank = (p) => { const i = DESIGN_ORDER.indexOf(p.id); return i < 0 ? DESIGN_ORDER.length : i; };
  const designWanted = count(cfg.design, 0, designProblems.length, 'design');
  const designRanked = [...designProblems].sort((a, b) => designRank(a) - designRank(b));
  const designChosen = designRanked.filter((p, i) => i < designWanted || add.has(`design:${p.id}`));
  const designRounds = keep(designChosen.map((p) => item(`design:${p.id}`, 'design', `Design round: ${p.title}`, {
    range: p.totalMinutes, timed: p.minutes, rating: p.difficulty, to: '/design', needs: p.needs,
  })));
  const needed = new Set(designRounds.flatMap((r) => r.needs));
  const designBasics = keep(designBlocks.filter((b) => needed.has(b.id)).map((b) => item(`designblock:${b.id}`, 'design',
    `Design basics: ${b.title}`, { range: b.minutes, to: '/design', block: b.id })));

  // Systems fundamentals, if switched on: the building blocks a new graduate is asked
  // about, then an oral quiz on each area once its blocks are learned. `systems` covers
  // operating systems, memory, concurrency and networking; `cpp` adds the C++ part.
  // Stretch blocks and labs stay on the page unless `add` names one.
  const cppOn = cfg.systems === true && cfg.cpp === true; // the C++ part is a part of the systems track
  if (cfg.cpp === true && cfg.systems !== true) warn('"cpp" is on but "systems" is off. The C++ part belongs to the systems track, so it is left out.');
  const wantArea = (area) => (area === 'cpp' ? cppOn : cfg.systems === true);
  const sysBlocks = keep(systemsBlocks
    .filter((b) => (wantArea(b.area) && b.level !== 'stretch') || add.has(`sys:${b.id}`))
    .map((b) => item(`sys:${b.id}`, 'systems', `Systems basics: ${b.title}`, { range: b.minutes, to: '/systems', block: b.id })));
  const sysQuizzes = keep(systemsQuizzes
    .filter((q) => (q.id === 'cpp' ? cppOn : cfg.systems === true) || add.has(`sysquiz:${q.id}`))
    .map((q) => item(`sysquiz:${q.id}`, 'systems', `Systems quiz with Claude: ${q.title}`, {
      range: [q.minutes[0] + 10, q.minutes[1] + 15], timed: q.minutes[1], to: '/systems', needs: q.blocks,
    })));
  const sysLabs = keep(systemsLabs
    .filter((l) => add.has(`syslab:${l.id}`))
    .map((l) => item(`syslab:${l.id}`, 'systems', `Systems lab: ${l.title}`, { range: l.minutes, long: true, to: '/systems', needs: l.needs })));

  // ---- lay out everything except LeetCode ----
  const put = (i, it) => study[Math.max(0, Math.min(N - 1, i))].items.push(it);
  // A long item is anything sat against a clock or taking an hour or more in one go:
  // ICA sittings, rounds, the tools primer, design rounds, systems quizzes and labs.
  const isLong = (x) => Boolean(x.timed || x.long || x.key === 'ai:primer');
  const longCount = (d) => study[d].items.filter(isLong).length;
  // Put a long item on the day nearest to `want` inside [lo, hi) that has no other long
  // item. If every day in the window has one, take the day with the fewest, so they
  // spread out and never pile up on the last day.
  const placeLong = (it, want, lo, hi) => {
    const a = Math.max(0, Math.min(N - 1, lo));
    const b = Math.max(a + 1, Math.min(N, hi));
    const w = Math.max(a, Math.min(b - 1, want));
    let best = w;
    for (let d = a; d < b; d += 1) {
      const better = longCount(d) < longCount(best)
        || (longCount(d) === longCount(best) && Math.abs(d - w) < Math.abs(best - w));
      if (better) best = d;
    }
    put(best, it);
    return best;
  };

  // ICA sittings and rounds: spread evenly over the days before the part's deadline,
  // kept in their order (the tools primer stays ahead of the rounds)
  const spreadLong = (list, limit) => {
    let prev = -1;
    list.forEach((it, k) => {
      const want = Math.min(limit - 1, Math.floor(((k + 1) / (list.length + 1)) * limit));
      if (list.length > limit) {
        // more items than days before the deadline: share the days evenly, in order
        const d = Math.max(0, Math.min(N - 1, Math.floor((k / list.length) * limit)));
        put(d, it);
        prev = d;
        return;
      }
      const lo = Math.min(prev + 1, limit - 1);
      prev = placeLong(it, Math.max(want, lo), lo, limit);
    });
  };
  spreadLong(ica, limitFor('ica'));
  spreadLong(rounds, limitFor('rounds'));

  // The "what to expect" read comes on the day of the first sitting and of the
  // first round (the tools primer), ahead of it in the list.
  const dayOf = (key) => study.findIndex((d) => d.items.some((x) => x.key === key));
  if (ica.length && !skip.has('prep:ica')) {
    put(dayOf(ica[0].key), item('prep:ica', 'prep', 'ICA: read "Before your first sitting"', { range: [3, 6], to: '/ica' }));
  }
  if (rounds.length && !skip.has('prep:rounds')) {
    put(dayOf(rounds[0].key), item('prep:rounds', 'prep', 'Codebase rounds: read "Before your first round"', { range: [5, 10], to: '/rounds' }));
  }

  // Design: the building blocks go one or two a day over the first part of the
  // plan, and each round lands after the blocks it needs, on a day with no other
  // long block where there is one.
  const designLimit = limitFor('design');
  const blockDay = {};
  const basicsSpan = Math.max(1, Math.floor(designLimit * 0.6));
  designBasics.forEach((it, k) => {
    const d = Math.min(designLimit - 1, Math.floor((k * basicsSpan) / designBasics.length));
    blockDay[it.block] = d;
    put(d, it);
  });
  designRounds.forEach((it, k) => {
    const earliest = Math.max(0, ...it.needs.map((id) => (id in blockDay ? blockDay[id] + 1 : 0)));
    const want = Math.max(earliest, Math.floor(((k + 1) / (designRounds.length + 1)) * designLimit));
    placeLong(it, want, Math.min(earliest, designLimit - 1), designLimit);
  });

  // Systems: blocks spread evenly over the first four fifths of the plan; a quiz or a
  // lab lands after the blocks it needs.
  const sysLimit = limitFor('systems');
  const sysDay = {};
  const sysSpan = Math.max(1, Math.floor(sysLimit * 0.8));
  sysBlocks.forEach((it, k) => {
    const d = Math.min(sysLimit - 1, Math.floor((k * sysSpan) / sysBlocks.length));
    sysDay[it.block] = d;
    put(d, it);
  });
  [...sysQuizzes, ...sysLabs].forEach((it) => {
    const after = Math.max(0, ...it.needs.map((id) => (id in sysDay ? sysDay[id] + 1 : 0)));
    placeLong(it, after, Math.min(after, sysLimit - 1), sysLimit);
  });

  // The openers on the first day, then the stories, one a day
  const behLimit = limitFor('behaviorals');
  openers.forEach((it) => put(0, it));
  principles.forEach((it, k) => put(Math.min(k + openers.length, behLimit - 1), it));

  // Behaviorals: the most-asked questions, five at a time, after the stories
  const firstSitting = Math.min(principles.length + openers.length, Math.max(0, behLimit - sittings.length));
  sittings.forEach((it, k) => {
    const d = sittings.length > 1
      ? firstSitting + Math.round((k * (behLimit - 1 - firstSitting)) / (sittings.length - 1))
      : firstSitting;
    put(d, it);
  });

  // ---- LeetCode: every problem once, in list order ----
  // Each day gets the problems that bring it up to about the same total as every
  // other day: a day that already holds an ICA sitting or a round gets fewer.
  const mid = (it) => (it.range[0] + it.range[1]) / 2;
  const lcTotal = lc.reduce((n, it) => n + mid(it), 0);
  const other = study.map((d) => d.items.reduce((n, it) => n + mid(it), 0));
  const target = (lcTotal + other.reduce((a, b) => a + b, 0)) / N;
  const floor = (lcTotal / N) * 0.35; // every day keeps some problems, so the list never stalls
  const room = other.map((o) => Math.max(target - o, floor));
  const scale = lcTotal / room.reduce((a, b) => a + b, 0);
  const upTo = []; // cumulative minutes of problems that fit through day d
  room.reduce((sum, r, d) => { upTo[d] = sum + r * scale; return upTo[d]; }, 0);
  let before = 0;
  let day = 0;
  lc.forEach((it) => {
    const at = before + mid(it) / 2;
    while (day < N - 1 && at > upTo[day]) day += 1;
    before += mid(it);
    put(day, it);
  });

  // Nothing is read before a section: the user meets its problems cold (an optional
  // hint is on the page). After the section's last problem comes a short recap: the
  // notes that open once the section is solved, and saying the pattern to Claude.
  const lastDayOf = {};
  study.forEach((d, i) => d.items.filter((x) => x.kind === 'lc').forEach((x) => { lastDayOf[x.sectionId] = { i, name: x.section }; }));
  Object.entries(lastDayOf).forEach(([sectionId, { i, name }]) => {
    const key = `recap:${sectionId}`;
    if (!skip.has(key)) study[i].items.push(item(key, 'recap', `Section recap: ${name} (read the notes that have opened, then say the pattern to Claude)`, { range: [5, 10], to: '/leetcode' }));
  });

  // say so when long items had to share a day, and when a deadline left too few days
  const longsOn = (d) => d.items.filter(isLong).length;
  const crowded = study.filter((d) => longsOn(d) > 1);
  if (crowded.length) {
    const worst = Math.max(...crowded.map(longsOn));
    warn(`${crowded.length} ${crowded.length === 1 ? 'day holds' : 'days hold'} more than one timed item (up to ${worst} on one day), because there are more timed items than days to put them on. A later finish date, or fewer rounds, fixes it.`);
  }
  [['ica', ica], ['rounds', rounds], ['design', designRounds], ['systems', [...sysQuizzes, ...sysLabs]]].forEach(([part, list]) => {
    if (isValidYmd(due[part]) && isConfigured && list.length > limitFor(part)) {
      warn(`"due.${part}" (${due[part]}) leaves ${limitFor(part)} study ${limitFor(part) === 1 ? 'day' : 'days'} for ${list.length} timed items in that part.`);
    }
  });
  // a key in skip or add that names nothing
  const PREFIXES = ['lc:', 'ica:', 'ai:', 'prep:', 'guide:', 'recap:', 'open:', 'lp:', 'beh:', 'design:', 'designblock:', 'sys:', 'sysquiz:', 'syslab:', 'redo:', 'timed:'];
  [['skip', skip], ['add', add]].forEach(([name, set]) => {
    const bad = [...set].filter((k) => typeof k !== 'string' || !PREFIXES.some((pre) => k.startsWith(pre)));
    if (bad.length) warn(`"${name}" has ${bad.map((k) => JSON.stringify(k)).join(', ')}, which ${bad.length === 1 ? 'is not an item key' : 'are not item keys'}. Ignored.`);
  });
  const addable = new Set([
    ...icaProblems.map((q) => `ica:${q.id}`), ...allRounds.map((e) => `ai:${e.id}`),
    ...designProblems.map((q) => `design:${q.id}`), ...designBlocks.map((b) => `designblock:${b.id}`),
    ...systemsBlocks.map((b) => `sys:${b.id}`), ...systemsQuizzes.map((q) => `sysquiz:${q.id}`), ...systemsLabs.map((l) => `syslab:${l.id}`),
  ]);
  const noSuch = [...add].filter((k) => typeof k === 'string' && PREFIXES.some((pre) => k.startsWith(pre)) && !addable.has(k));
  if (noSuch.length) warn(`"add" has ${noSuch.join(', ')}, which ${noSuch.length === 1 ? 'does' : 'do'} not name anything that can be added. Ignored.`);

  // stable display order inside a day
  const ORDER = { prep: 0, lc: 1, recap: 1.5, ica: 2, round: 3, design: 4, systems: 5, behavioral: 6 };
  study.forEach((d) => d.items.sort((x, y) => ORDER[x.kind] - ORDER[y.kind]));

  return { calendar, study, N, warnings };
}

// middle-estimate minutes of work in a day
export function dayMinutes(day) {
  return day.items.reduce((n, i) => n + i.minutes, 0);
}

// [low, high] minutes of a day's work
export function dayRange(day) {
  return day.items.reduce(([lo, hi], i) => [lo + i.range[0], hi + i.range[1]], [0, 0]);
}

// keys of everything the plan schedules, for pages that mark what is in the plan
export function plannedKeys() {
  return new Set(buildPlan().study.flatMap((d) => d.items.map((it) => it.key)));
}

// ---- Hours for each part of the plan ----
// Every plan item belongs to exactly one part, decided by its key.
const PARTS = [
  { id: 'lc', label: 'LeetCode', what: (n, keys) => `${keys.filter((k) => k.startsWith('lc:')).length} problems, each reviewed with Claude, and a recap after each section`, to: '/leetcode', has: (k) => k.startsWith('lc:') || k.startsWith('recap:') },
  { id: 'ica', label: 'ICA', what: (n, keys) => {
      const c = keys.filter((k) => k.startsWith('ica:')).length;
      return `${c} four-level ${c === 1 ? 'problem' : 'problems'}`;
    }, to: '/ica', has: (k) => k.startsWith('ica:') || k === 'prep:ica' },
  { id: 'rounds', label: 'Codebase rounds', what: (n, keys) => {
      const primer = keys.includes('ai:primer');
      const r = keys.filter((k) => k.startsWith('ai:') && k !== 'ai:primer').length;
      return `${r} ${r === 1 ? 'round' : 'rounds'}${primer ? ' and the tools primer' : ''}`;
    }, to: '/rounds', has: (k) => k.startsWith('ai:') || k === 'prep:rounds' },
  { id: 'lp', label: 'Stories and openers', what: (n, keys) => {
      const s = keys.filter((k) => k.startsWith('lp:')).length;
      const told = `${s} Leadership Principle ${s === 1 ? 'story' : 'stories'}`;
      return keys.some((k) => k.startsWith('open:')) ? `your openers and ${told}` : told;
    }, to: '/behavioral', has: (k) => k.startsWith('lp:') || k.startsWith('open:') },
  { id: 'design', label: 'Design', what: (n, keys) => {
      const r = keys.filter((k) => k.startsWith('design:')).length;
      return `${r} ${r === 1 ? 'round' : 'rounds'} and ${n - r} building ${n - r === 1 ? 'block' : 'blocks'}`;
    }, to: '/design', has: (k) => k.startsWith('design:') || k.startsWith('designblock:') },
  { id: 'systems', label: 'Systems', what: (n, keys) => {
      const b = keys.filter((k) => k.startsWith('sys:')).length;
      const q = keys.filter((k) => k.startsWith('sysquiz:')).length;
      const l = keys.filter((k) => k.startsWith('syslab:')).length;
      return `${b} building blocks, ${q} ${q === 1 ? 'quiz' : 'quizzes'}${l ? `, ${l} ${l === 1 ? 'lab' : 'labs'}` : ''}`;
    }, to: '/systems', has: (k) => k.startsWith('sys:') || k.startsWith('sysquiz:') || k.startsWith('syslab:') },
  { id: 'beh', label: 'Behaviorals', what: (n, keys) => {
      // sitting k holds questions 5k+1 to 5k+5; the last one may hold fewer
      const q = keys.reduce((t, k) => t + Math.max(0, Math.min(5, HOT_QUESTIONS - 5 * Number(k.split(':')[1]))), 0);
      return q === HOT_QUESTIONS ? `the ${HOT_QUESTIONS} most-asked questions` : `${q} of the ${HOT_QUESTIONS} most-asked questions`;
    }, to: '/behavioral', has: (k) => k.startsWith('beh:') },
];

// One row per part: how many, the time range of one item, the total, and the
// keys (so a page can count check marks).
export function planParts(plan) {
  const items = plan.study.flatMap((d) => d.items);
  const rows = PARTS.map((part) => {
    const mine = items.filter((it) => part.has(it.key));
    return {
      ...part,
      what: part.what(mine.length, mine.map((it) => it.key)),
      keys: mine.map((it) => it.key),
      each: mine.length ? [Math.min(...mine.map((it) => it.range[0])), Math.max(...mine.map((it) => it.range[1]))] : [0, 0],
      // the clock-running part of an ICA sitting or a round, without setup and review
      timed: mine.some((it) => it.timed) ? [Math.min(...mine.filter((it) => it.timed).map((it) => it.timed)), Math.max(...mine.filter((it) => it.timed).map((it) => it.timed))] : null,
      range: mine.reduce(([lo, hi], it) => [lo + it.range[0], hi + it.range[1]], [0, 0]),
    };
  }).filter((r) => r.keys.length > 0);
  // behaviorals are scheduled five questions at a time; report the time per question
  const beh = rows.find((r) => r.id === 'beh');
  if (beh) beh.each = [3, 5];
  // the LeetCode row counts the section recaps too; report the time per problem
  const lcRow = rows.find((r) => r.id === 'lc');
  if (lcRow) {
    const probs = items.filter((it) => it.kind === 'lc');
    if (probs.length) lcRow.each = [Math.min(...probs.map((it) => it.range[0])), Math.max(...probs.map((it) => it.range[1]))];
  }
  return { rows, total: rows.reduce(([lo, hi], r) => [lo + r.range[0], hi + r.range[1]], [0, 0]) };
}

// "3.4 to 5.6 h"
export function fmtRange([lo, hi]) {
  const h = (m) => Math.round((m / 60) * 10) / 10;
  return h(lo) === h(hi) ? `${h(lo)} h` : `${h(lo)} to ${h(hi)} h`;
}

export function fmtHours(mins) {
  const h = mins / 60;
  return h >= 10 ? `${Math.round(h)} h` : `${Math.round(h * 10) / 10} h`;
}

// which calendar entry is "today": the matching date, else null (before start,
// after end, or not configured)
export function todayEntry(plan) {
  if (!isConfigured) return null;
  const t = ymd(today());
  return plan.calendar.find((d) => d.ymd === t) || null;
}

// where today falls relative to the plan: 'unset' | 'before' | 'during' | 'after'
export function planPhase() {
  if (!isConfigured) return 'unset';
  const t = ymd(today());
  if (t < cfg.start) return 'before';
  if (t > cfg.end) return 'after';
  return 'during';
}

// unchecked items from study days before today
export function carriedOver(plan, checks) {
  if (!isConfigured) return [];
  const t = ymd(today());
  const out = [];
  plan.study.forEach((d) => {
    if (d.ymd >= t) return;
    d.items.forEach((it) => {
      if (!checks[it.key]) out.push({ ...it, from: d });
    });
  });
  return out;
}
