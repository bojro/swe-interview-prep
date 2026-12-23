import { useEffect, useMemo, useRef, useState } from 'react';
import { useStore } from '../lib/store.jsx';
import {
  lps, lpById, LP_OFFICIAL_URL, universalProbes, lpTop, lpRubric, lpLoop, lpWorkStyle, lpWorkSim, lpSources,
} from '../data/lp.js';
import { answerRules, questionsToAsk, gradeRules, noStoryRule, openerSlots } from '../data/behavioral.js';
import {
  themes, themeById, storyThemes, storyCount, storyLabel, orderedQuestions as Q, questionById, HOT_COUNT,
  takesStory, offersFor, coverage, coveredThemes, reuse,
} from '../data/questions.js';
import { myStories as stories, myAnswers as answers, myOwed as owed, planConfig } from '../lib/my.js';
import { today, ymd } from '../lib/dates.js';

// The story themes in this user's plan (`stories` in my/plan.json), each with its
// Leadership Principle, then the Leadership Principles that have no story item.
const PLAN_THEMES = storyThemes.slice(0, storyCount(planConfig.stories));
const CORE = storyThemes.map((t) => lpById[t.lp]);
const REST = lps.filter((l) => !CORE.includes(l));
const THEME_FILTERS = themes.map((t) => [`theme:${t.id}`, t.name]);
const LP_FILTERS = [...lps.map((l) => [l.id, l.name]), ['gen', 'General']];
const SESSIONS = [
  ['run my openers', 'Claude asks for the answers that are about you (tell me about yourself, your resume, why this role, a weakness, a strength, your questions, why each company) and keeps your words in my/answers.json.'],
  ['my story for a mistake I owned', 'Claude asks about one real experience, saves it to my/stories.json in your words, then has you tell it aloud against the clock. It never writes a story for you. Naming the Leadership Principle works too: "my story for Earn Trust".'],
  ['rehearse story 3', 'You tell one saved story aloud, timed. Claude says how long it ran and which part was thin.'],
  ['update story 3', 'Close an open question on a story, or correct it.'],
  ['ask me questions 6 to 10', 'A practice sitting in chat. Claude asks five of the most-asked questions and grades each one the way the buttons on this page do.'],
  ['review my practice answers', 'Claude reads the answers you graded on this page and tells you where its grade differs from yours.'],
  ['run a behavioral mock', 'Thirty minutes with follow-ups, then a scored debrief in my/debriefs. Add "for [company]" and it asks about what that company says it values.'],
  ['grill story 3', 'Ten minutes of follow-ups on one story, to find its holes.'],
  ['run a recruiter screen for [company]', 'Fifteen minutes: tell me about yourself, why this company, your questions.'],
  ['run a recorded interview', 'For a one-way video interview: thirty seconds to prepare, two minutes to answer, no follow-ups.'],
  ['run my intake', 'Claude reads your resume, your GitHub and anything else you point it at, quizzes you, and writes my/profile.md. Optional. "Run the short intake" is the five-minute version.'],
];
const STAR = [['s', 'S = Situation'], ['t', 'T = Task'], ['a', 'A = Action'], ['r', 'R = Result'], ['l', 'L = What I learned']];

const lpName = (id) => (id === 'gen' ? 'General' : lpById[id]?.name || id);
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const fmt = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const matches = (q, f) => (f.startsWith('theme:') ? q.theme === f.slice(6) : q.lp === f || (q.also || []).includes(f));
// "A mistake you owned (Earn Trust)" for a Leadership Principle that has a story theme,
// "Your work in depth (Dive Deep)" for one that does not
const themed = (l) => {
  const t = themeById[l.theme];
  return `${cap(t.lp === l.id ? t.story : t.name)} (${l.name})`;
};
const said = (a) => (a && typeof a.said === 'string' ? a.said.trim() : '');
const companies = Object.entries(answers.companies || {});

// How long a story ran the last time it was told aloud, and whether that is in range.
const spoken = (secs) => {
  if (!secs) return { text: 'not told aloud yet', off: false };
  const off = secs < 90 || secs > 210;
  return { text: `told aloud in ${fmt(secs)}${off ? ' (aim for 2:00 to 3:00)' : ''}`, off };
};

function Principle({ l, n }) {
  return (
    <div className="principle">
      <h3>{n}. {themed(l)}</h3>
      <p>{l.simple}</p>
      <p className="note"><b>A good answer:</b> {l.good}</p>
      <details>
        <summary className="small">How it is asked, and Amazon's wording</summary>
        <div className="body">
          {l.official
            ? <p><i>{l.official}</i> <span className="note">(Amazon's wording, from <a href={LP_OFFICIAL_URL} target="_blank" rel="noreferrer">its Leadership Principles page</a>)</span></p>
            : <p><a href={LP_OFFICIAL_URL} target="_blank" rel="noreferrer">Amazon's own wording</a> (on Amazon's site).</p>}
          <p><b>At your level:</b> {l.plain}</p>
          <p><b>How it comes up:</b> {l.howProbed}</p>
          <p><b>Strong:</b> {l.strong}</p>
          <p><b>Weak:</b> {l.weak}</p>
          <p><b>The trap:</b> {l.trap}</p>
        </div>
      </details>
    </div>
  );
}

// One saved story. `fit` is set when it is shown under a question: 'fits' if the user
// confirmed it answers that question, 'could' if only the subject matches.
function Story({ s, fit = null }) {
  const lead = fit === 'fits' ? 'Fits' : fit === 'could' ? 'Could fit' : 'Story';
  const rows = (label, items) => Array.isArray(items) && items.length > 0 && (
    <tr><th>{label}</th><td><ul>{items.map((x, i) => <li key={i}>{typeof x === 'string' ? x : <><i>{x.line}</i> {x.heard}</>}</li>)}</ul></td></tr>
  );
  const told = spoken(s.spokenSecs);
  return (
    <>
      <h3>{lead}: {s.title}{s.context ? ` (${s.context})` : ''}</h3>
      <p className={`note ${told.off ? 'warn' : ''}`}>{cap(told.text)}.</p>
      {s.oneLiner && <p className="gist"><b>In one sentence:</b> {s.oneLiner}</p>}
      <table className="star">
        <tbody>
          {s.opening && <tr><th>Opening line</th><td>{s.opening}</td></tr>}
          {STAR.map(([k, label]) => s[k] && <tr key={k}><th>{label}</th><td>{s[k]}</td></tr>)}
          {s.short && <tr><th>Short version</th><td>{s.short}</td></tr>}
          {Array.isArray(s.numbers) && s.numbers.length > 0 && <tr><th>Numbers</th><td>{s.numbers.join('; ')}</td></tr>}
          {rows('Find out', s.findOut)}
          {rows('Decide', s.decide)}
          {rows('Could not answer yet', s.gaps)}
          {rows('How a line may be heard', s.flags)}
          {!fit && rows('Fits', (s.fits || []).map((id) => questionById[id]?.q).filter(Boolean))}
        </tbody>
      </table>
    </>
  );
}

// The user's own answer to a question that is about them, from my/answers.json.
function SavedAnswer({ k }) {
  const none = <p className="note">No answer saved yet. Say "run my openers" to Claude: it asks, you answer, and your words are kept here.</p>;
  const one = (a, who = null) => (
    <p className="gist" key={who || k}>
      <b>{who ? `${who}, as you said it:` : 'Your answer, as you said it:'}</b> {said(a)}
      {a.spokenSecs ? <span className="note"> ({fmt(a.spokenSecs)} aloud)</span> : null}
    </p>
  );
  const slot = openerSlots.find((x) => x.key === k);
  if (k === 'questions') {
    const mine = [
      ...(answers.questions || []),
      ...companies.flatMap(([name, c]) => (c.questions || []).map((x) => `${x} (for ${name})`)),
    ];
    return mine.length ? <><p className="note"><b>Your questions, as you said them:</b></p><List items={mine} /></> : none;
  }
  // the general answer if there is one, then each company's own
  const mine = [
    ...(!slot?.perCompany && said(answers[k]) ? [one(answers[k])] : []),
    ...companies.filter(([, c]) => said(c[k])).map(([name, c]) => one(c[k], name)),
  ];
  return mine.length ? mine : none;
}

function List({ items }) {
  return <ul>{items.map((x, i) => <li key={i}>{typeof x === 'string' ? x : <><b>{x.h}.</b> {x.d}</>}</li>)}</ul>;
}

export default function Behavioral() {
  const { scores, addScore } = useStore();
  const logs = scores.drill || [];

  const [hotOnly, setHotOnly] = useState(true); // the most-asked set only
  const [sel, setSel] = useState([]);          // active topic filters; empty means every topic
  const [open, setOpen] = useState({});        // qid -> true while its row is open
  const [texts, setTexts] = useState({});      // qid -> what was said
  const [active, setActive] = useState(null);  // qid being timed
  const [secs, setSecs] = useState(0);
  const [lastSecs, setLastSecs] = useState({});
  const [micNote, setMicNote] = useState('');
  const t0 = useRef(0);
  const rec = useRef(null);
  const lpRef = useRef(null);

  useEffect(() => {
    if (active === null) return undefined;
    const t = setInterval(() => setSecs(Math.round((Date.now() - t0.current) / 1000)), 250);
    return () => clearInterval(t);
  }, [active]);

  const byQ = useMemo(() => {
    const m = {};
    logs.forEach((e) => { (m[e.qid] = m[e.qid] || []).push(e); });
    return m;
  }, [logs]);

  const shown = Q.map((q, i) => [q, i]).filter(([q]) => (!hotOnly || q.hot) && (!sel.length || sel.some((f) => matches(q, f))));
  const toggleFilter = (f) => setSel((cur) => (cur.includes(f) ? cur.filter((x) => x !== f) : [...cur, f]));

  // where the user stands, for the lines above the story list
  const cover = useMemo(() => coverage(stories), []);
  const covered = coveredThemes(stories, PLAN_THEMES);
  const missing = PLAN_THEMES.filter((t) => !covered.includes(t));
  const repeated = reuse(stories);

  // dictation, where the browser has it (Chrome); the timer works everywhere
  function startMic(qid) {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { setMicNote('Dictation is not available in this browser. The timer works; type a summary.'); return; }
    try {
      const r = new SR();
      r.continuous = true; r.interimResults = false; r.lang = 'en-US';
      r.onresult = (e) => {
        let fin = '';
        for (let k = e.resultIndex; k < e.results.length; k += 1) if (e.results[k].isFinal) fin += e.results[k][0].transcript;
        if (fin) setTexts((t) => ({ ...t, [qid]: `${t[qid] ? `${t[qid]} ` : ''}${fin.trim()}` }));
      };
      r.onerror = (x) => setMicNote(`Mic: ${x.error}. The timer still runs; type a summary.`);
      r.start();
      rec.current = r;
    } catch { setMicNote('The mic did not start. The timer still runs.'); }
  }
  function stopTimer() {
    if (active === null) return 0;
    const s = Math.round((Date.now() - t0.current) / 1000);
    if (rec.current) { try { rec.current.stop(); } catch { /* already stopped */ } rec.current = null; }
    setLastSecs((m) => ({ ...m, [active]: s }));
    setActive(null);
    return s;
  }
  function toggleTimer(qid) {
    if (active === qid) { stopTimer(); return; }
    stopTimer();
    t0.current = Date.now(); setSecs(0); setActive(qid); startMic(qid);
  }
  function grade(q, g) {
    const s = active === q.qid ? stopTimer() : (lastSecs[q.qid] || 0);
    addScore('drill', { date: ymd(today()), at: Date.now(), qid: q.qid, lp: q.lp, grade: g, secs: s, text: (texts[q.qid] || '').trim() });
    setTexts((t) => ({ ...t, [q.qid]: '' }));
    setLastSecs((m) => ({ ...m, [q.qid]: 0 }));
  }

  // "your story fits", "a story could fit", "no story yet", or the same for a saved answer
  function standing(q) {
    if (q.answer) {
      const have = q.answer === 'questions' ? (answers.questions || []).length > 0
        : Boolean(said(answers[q.answer])) || companies.some(([, c]) => said(c[q.answer]));
      return have ? 'your answer is saved' : 'no answer saved';
    }
    if (!takesStory(q)) return '';
    const offers = offersFor(q, stories);
    if (offers.some((o) => o.fit === 'fits')) return 'your story fits';
    if (offers.some((o) => o.n === 2)) return 'a story could fit';
    return offers.length ? 'no story yet (one is a stretch)' : 'no story yet';
  }

  return (
    <>
      <h1>Behaviorals</h1>
      <p className="note">
        Questions 1 to {HOT_COUNT} are the ones asked most, the most reported first; drill those first. Open one,
        press Start, answer it out loud (two to three minutes; about one for an opener), then grade it. Each
        question shows its plain subject, then the Leadership Principles it tests;{' '}
        <a href="#lp" onClick={(e) => { e.preventDefault(); lpRef.current?.scrollIntoView(); }}>read those first</a>.
        Under a question, a story marked Fits is one you told Claude answers it. Could fit means only the
        subject matches, and a stretch means it would take work to make the story answer the question.
        Start answer runs a timer. In Chrome it also asks for the microphone so it can type what you say;
        decline and the timer still works.
      </p>
      <p className="note">
        {gradeRules.map((g) => <span key={g.h}><b>{g.h}:</b> {g.d} </span>)}
      </p>

      <div className="bar">
        <button className="chip" aria-pressed={hotOnly} onClick={() => setHotOnly((v) => !v)}>Most asked only</button>
        <button className="chip" aria-pressed={!sel.length} onClick={() => setSel([])}>Every subject</button>
        {THEME_FILTERS.map(([id, label]) => (
          <button key={id} className="chip" aria-pressed={sel.includes(id)} onClick={() => toggleFilter(id)}>{label}</button>
        ))}
      </div>
      <details>
        <summary className="small">Filter by Leadership Principle</summary>
        <div className="bar">
          {LP_FILTERS.map(([id, label]) => (
            <button key={id} className="chip" aria-pressed={sel.includes(id)} onClick={() => toggleFilter(id)}>{label}</button>
          ))}
        </div>
      </details>
      <p className="note">{shown.length} questions. {logs.length} answers graded so far. {micNote}</p>

      {shown.map(([q, i]) => {
        const lp = q.lp === 'gen' ? null : lpById[q.lp];
        const past = byQ[q.qid] || [];
        const offers = open[q.qid] ? offersFor(q, stories) : [];
        const confirmed = offers.filter((o) => o.fit === 'fits');
        // every confirmed story, then at most three that could fit
        const mine = [...confirmed, ...offers.filter((o) => o.fit !== 'fits').slice(0, 3)];
        const t = active === q.qid ? secs : (lastSecs[q.qid] || 0);
        const where = standing(q);
        return (
          <details key={q.qid} onToggle={(e) => { const isOpen = e.currentTarget.open; setOpen((o) => ({ ...o, [q.qid]: isOpen })); }}>
            <summary>
              {i + 1}. {q.q}
              {where && <span className="tries">{where}</span>}
              {past.length > 0 && <span className="tries">{past.length} {past.length === 1 ? 'try' : 'tries'}, last {past[past.length - 1].grade}</span>}
              <span className="chips">
                <span className="chip">{themeById[q.theme].name}</span>
                {lp && <span className="chip lp">{lp.name}</span>}
                {(q.also || []).map((a) => <span key={a} className="chip lp">{lpName(a)}</span>)}
              </span>
            </summary>
            {open[q.qid] && (
              <div className="body">
                {lp
                  ? <p className="gist"><b>Testing {themeById[lp.theme].name.toLowerCase()} ({lp.name}):</b> {lp.simple}</p>
                  : <p className="gist"><b>Listening for:</b> {q.listen}</p>}

                {q.answer && <SavedAnswer k={q.answer} />}
                {mine.map((o) => <Story key={o.s.id} s={o.s} fit={o.fit} />)}
                {!mine.length && takesStory(q) && (
                  <p className="note">
                    {stories.length
                      ? `None of your stories lines up with this yet. ${noStoryRule}`
                      : 'No stories yet. They come from the story sessions with Claude in the first week.'}
                  </p>
                )}

                {takesStory(q) && (
                  <>
                    <h3>If they ask</h3>
                    <ul>{(lp ? lp.probes : universalProbes.slice(0, 4)).map((p) => <li key={p}>{p}</li>)}</ul>
                  </>
                )}
                {lp && <p className="note"><b>Strong:</b> {lp.strong} <b>Trap:</b> {lp.trap}</p>}

                <div className="rec">
                  <button className={active === q.qid ? 'on' : ''} onClick={() => toggleTimer(q.qid)}>{active === q.qid ? 'Stop' : 'Start answer'}</button>
                  <span className={`timer ${t > 180 ? 'over' : ''}`}>{fmt(t)}</span>
                  <button onClick={() => grade(q, 'nailed')}>Nailed</button>
                  <button onClick={() => grade(q, 'shaky')}>Shaky</button>
                  <button onClick={() => grade(q, 'missed')}>Missed</button>
                </div>
                <textarea placeholder="What you said (dictation fills this in Chrome, or type a summary)"
                  value={texts[q.qid] || ''} onChange={(e) => setTexts((x) => ({ ...x, [q.qid]: e.target.value }))} />
                {past.length > 0 && (
                  <div className="past">
                    {[...past].reverse().slice(0, 5).map((l, k) => (
                      <div key={k}>{l.date} · {fmt(l.secs || 0)} · {l.grade}{l.text ? `: ${l.text}` : ''}</div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </details>
        );
      })}

      <h2>Your stories</h2>
      {stories.length === 0 ? (
        <p>
          Empty on purpose. A story only survives follow-up questions if it happened to you and is in your
          words, so nothing here is ever written for you. Claude interviews you for one story at a time in the
          first week, starting from your resume and projects.
        </p>
      ) : (
        <>
          <p>
            {covered.length} of the {PLAN_THEMES.length} Leadership Principles in your plan {covered.length === 1 ? 'has' : 'have'} a story.
            {missing.length > 0 && ` Still without one: ${missing.map(storyLabel).join('; ')}.`}
          </p>
          <p className="note">
            Of the {cover.storyQuestions} most-asked questions that take a story: {cover.fits} with a story you
            confirmed fits, {cover.could} with one that could fit, {cover.none} with none.
          </p>
          {repeated.map(([context, n]) => (
            <p className="note" key={context}>
              {n} of your {stories.length} stories come from {context}. An interviewer who has heard two from one
              place asks for a different example.
            </p>
          ))}
        </>
      )}
      {stories.map((s) => (
        <details key={s.id}>
          <summary>
            {s.id}. {s.title}<span className="tries">{s.status || 'draft'}, {spoken(s.spokenSecs).text}</span>
            <span className="chips">
              {(s.themes || []).map((a) => <span key={a} className="chip">{themeById[a]?.name || a}</span>)}
              {(s.lps || []).map((a) => <span key={a} className="chip lp">{lpName(a)}</span>)}
              {(s.also || []).map((a) => <span key={a} className="chip lp">{lpName(a)}</span>)}
            </span>
          </summary>
          <div className="body"><Story s={s} /></div>
        </details>
      ))}
      {owed.length > 0 && (
        <>
          <h3>Stories you still owe</h3>
          <p className="note">{noStoryRule}</p>
          <ul>
            {owed.map((x) => {
              const l = lpById[x.lp];
              if (!l) return null;
              return (
                <li key={x.lp}>
                  <b>{themed(l)}.</b> Look for: {l.find}
                  {x.nearest ? <> The nearest thing you said: <i>{x.nearest}</i></> : ' Nothing near it yet.'}
                </li>
              );
            })}
          </ul>
        </>
      )}

      <h2 ref={lpRef}>Leadership Principles</h2>
      <p>
        Each story in your plan is for one of these, and is named here by what happened. Amazon grades every
        behavioral answer against its Leadership Principles, and other companies look for the same things under
        other names. Learn the first {CORE.length}: they are the ones asked most. For each, be able to say what
        it means in your own words, then tell Claude your story for it.
      </p>
      {CORE.map((l, i) => <Principle key={l.id} l={l} n={i + 1} />)}
      <details>
        <summary>The other {REST.length} Leadership Principles, asked less often</summary>
        <div className="body">
          {REST.map((l, i) => <Principle key={l.id} l={l} n={CORE.length + i + 1} />)}
        </div>
      </details>

      <h2>Sessions with Claude</h2>
      <p className="note">Say these in Claude Code, opened in the kit folder.</p>
      <ul>{SESSIONS.map(([say, what]) => <li key={say}><b>{say}</b>: {what}</li>)}</ul>

      <h2>The shape of an answer</h2>
      <List items={answerRules} />

      <h2>How answers are scored</h2>
      <details><summary>How interviewers take notes and vote</summary><div className="body"><List items={lpRubric.mechanics} /></div></details>
      <details><summary>How they probe</summary><div className="body"><List items={lpRubric.probing} /></div></details>
      <details><summary>Follow-ups every story must survive</summary><div className="body"><List items={universalProbes} /></div></details>
      <details><summary>Red flags</summary><div className="body"><List items={lpRubric.redFlags} /></div></details>
      <details><summary>Facts worth knowing</summary><div className="body"><List items={lpRubric.keyFacts} /></div></details>
      <details>
        <summary>The most reported questions, and the point of each</summary>
        <div className="body"><ul>{lpTop.map((x) => <li key={x.q}><b>{x.q}</b> {x.note}</li>)}</ul></div>
      </details>

      <h2>Questions to ask them</h2>
      {(answers.questions || []).length > 0 && (
        <>
          <p className="note"><b>Yours, as you said them:</b></p>
          <List items={answers.questions} />
          <p className="note">More to choose from:</p>
        </>
      )}
      <List items={questionsToAsk} />

      <h2>Amazon only</h2>
      <p className="note">Skip this if Amazon is not on your list. Formats change every cycle; your own invite email is the authority.</p>
      <details><summary>The stages of the intern process</summary><div className="body"><List items={lpLoop.stages} /></div></details>
      <details><summary>Rules that bite</summary><div className="body"><List items={lpLoop.rules} /></div></details>
      <details>
        <summary>The work style survey</summary>
        <div className="body"><List items={lpWorkStyle.format} /><h3>Strategy</h3><List items={lpWorkStyle.strategy} /></div>
      </details>
      <details>
        <summary>The work simulation</summary>
        <div className="body"><p className="note">{lpWorkSim.caveat}</p><List items={lpWorkSim.format} /><List items={lpWorkSim.heuristics} /></div>
      </details>

      <h2>Sources</h2>
      <ul>{lpSources.map((s) => <li key={s.url}><a href={s.url} target="_blank" rel="noreferrer">{s.label}</a></li>)}</ul>
    </>
  );
}
