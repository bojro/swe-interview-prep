import { useStore } from '../lib/store.jsx';
import { Box, Check } from '../components/ui.jsx';
import { icaProblems } from '../data/engines.js';
import { plannedKeys } from '../lib/plan.js';

const PLANNED = plannedKeys();

// npm start passes the port it put the engine on; 3000 unless that was taken
const ICA_URL = `http://localhost:${import.meta.env.VITE_ICA_PORT || 3000}`;

const EXPECT = [
  ['One problem, four levels, ninety minutes.', 'You build one Python class. Each level adds methods or changes rules for the class you already have. There is no pause and no second sitting.'],
  ['Levels unlock in order.', 'You see the next level only when the current one passes its tests, so there is nothing to gain by reading ahead and no way to skip a level.'],
  ['The tests decide.', 'Each level has its own tests. You can run them as often as you like. A failed test shows what was called and what came back; some tests are hidden until you run them.'],
  ['Your code carries forward.', 'Only the level you are on is graded, and its tests still call the methods from earlier levels to set things up. A shortcut at Level 1 that breaks at Level 3 costs more than the minutes it saved.'],
  ['No input parsing, no libraries to install.', 'Methods are called for you with plain values. The standard library is all you need: dicts, lists, sorting, a heap now and then.'],
  ['Stopping at Level 3 is a normal result.', 'Many companies set their bar around Level 3 passing. Finishing Level 4 on a first sitting is uncommon.'],
];

const LEVELS = [
  ['Level 1, core operations.', 'Create, read, update and delete the main thing in the system. Reject duplicates and unknown ids. Ten to fifteen minutes.'],
  ['Level 2, queries.', 'Rank, filter and summarize what Level 1 stored, with exact tie-breaks. Done by about minute 30.'],
  ['Level 3, a new dimension.', 'Usually time: scheduled work, expiry, a trailing window. It cuts across everything you wrote. Done by about minute 55.'],
  ['Level 4, history or merging.', 'Merge two entities, roll back, or answer "what was the value at time T". Whatever time is left.'],
];

const PLAY = [
  ['Read the whole level before typing.', 'The statement and its tests name the edge cases.'],
  ['Design Level 1 for Level 3.', 'Entities in a dict keyed by id, every event stored with its timestamp, one method per operation. The classic failure is a Level 1 that keeps a single number per account and has to be rewritten.'],
  ['Refactor in place, never rewrite.', 'Later tests still call your earlier methods, so each one has to keep working. Change the storage underneath and keep what each method takes and returns. A later level may change what an earlier method does, and when it does its statement says so; follow the newest statement.'],
  ['There is no clock.', 'Scheduled work has no timer to fire it. Keep pending items in a heap or sorted list and call one flush(timestamp) helper at the top of every public method.'],
  ['Return types are exact.', 'True versus None, a list of strings versus a list of ids, ties broken the stated way.'],
  ['Passing tests beat elegance.', 'You are scored on levels reached, completeness and time. Keep five minutes at the end for debugging.'],
];

const MECHANICS = [
  'A dict of entities plus a dict of running totals.',
  'Top-N queries with an explicit tie-break: value descending, then id ascending.',
  'Deferred work with no clock: a heap of pending items, flushed at the top of every method.',
  'A trailing-window rule, using a deque you trim on each call.',
  'Merging two entities, and snapshot or rollback by timestamp.',
];

export default function Ica() {
  const { checks, getNote, setNote } = useStore();
  const done = icaProblems.filter((p) => checks[`ica:${p.id}`]).length;

  return (
    <>
      <h1>ICA: one problem, four levels</h1>
      <p className="note">
        The format of CodeSignal's Industry Coding Assessment: ninety minutes, one small system that grows
        level by level, tests that gate each step. {done} of {icaProblems.length} done.
      </p>
      <p>
        Open the engine at <a href={ICA_URL} target="_blank" rel="noreferrer">{ICA_URL}</a>, pick a problem, and
        the clock starts. AI off, one sitting, no pausing, stop when the clock stops. Afterwards tell Claude
        "review my ICA".
      </p>
      <p className="note">If that link does not load, run <code>npm start</code> in the kit folder.</p>

      <h2>Before your first sitting</h2>
      <p className="note">What to expect and how to play it. Three to six minutes to read, once.</p>
      <h3>What to expect</h3>
      <ul>{EXPECT.map(([h, d]) => <li key={h}><b>{h}</b> {d}</li>)}</ul>
      <h3>What each level asks for, and when to be done with it</h3>
      <ul>{LEVELS.map(([h, d]) => <li key={h}><b>{h}</b> {d}</li>)}</ul>
      <h3>How to play the ninety minutes</h3>
      <ul>{PLAY.map(([h, d]) => <li key={h}><b>{h}</b> {d}</li>)}</ul>
      <h3>Five mechanics that keep coming back</h3>
      <p className="note">The story changes every time (rooms, lockers, a job queue). These do not.</p>
      <ol>{MECHANICS.map((m) => <li key={m}>{m}</li>)}</ol>
      <p><Check ck="prep:ica" label="I have read this" /></p>

      <h2>Problems</h2>
      {icaProblems.length === 0 ? <p className="note">No problems found in engines/manifest.json.</p> : (
        <table>
          <thead>
            <tr><th className="c">Done</th><th>Problem</th><th className="c">Difficulty</th><th>First-sitting target</th><th className="c">Level reached</th><th className="c">Minutes</th></tr>
          </thead>
          <tbody>
            {icaProblems.map((p) => (
              <tr key={p.id}>
                <td className="c"><Box ck={`ica:${p.id}`} title={`Done: ${p.title}`} /></td>
                <td>{p.title}{PLANNED.has(`ica:${p.id}`) ? <span className="note"> (in the plan)</span> : null}{p.hardPart && <><br /><span className="note">Hard part: {p.hardPart}.</span></>}</td>
                <td className="c">{p.difficulty ? `${p.difficulty}/5` : ''}</td>
                <td>{p.firstSittingTarget || ''}</td>
                <td className="c">
                  <select value={getNote(`ica:level:${p.id}`)} onChange={(e) => setNote(`ica:level:${p.id}`, e.target.value)} aria-label="Level reached">
                    <option value="">-</option><option value="1">1</option><option value="2">2</option><option value="3">3</option><option value="4">4</option>
                  </select>
                </td>
                <td className="c">
                  <input type="text" inputMode="numeric" style={{ width: '3.5em' }} aria-label="Minutes"
                    value={getNote(`ica:min:${p.id}`)} onChange={(e) => setNote(`ica:min:${p.id}`, e.target.value.replace(/[^0-9]/g, ''))} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <p className="note">
        Listed easiest first. Your plan schedules the ones marked (how many is a setting); the rest are extra practice. Every sitting is
        a fixed ninety minutes plus ten to twenty-five of review. Level 3 passing inside ninety minutes is the
        bar most companies use. The targets are what a first sitting of each problem usually reaches, so early
        sittings that stop at Level 2 are normal.
      </p>

      <p className="note">The engine is Open Gauntlet, an open-source project, bundled under its MIT license (engines/ica).</p>
    </>
  );
}
