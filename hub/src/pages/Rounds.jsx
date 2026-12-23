import { useStore } from '../lib/store.jsx';
import { Check } from '../components/ui.jsx';
import { aiDrills, liveDrills, AI_POLICY } from '../data/engines.js';
import { plannedKeys } from '../lib/plan.js';
import { roundBasics, roundFormats, roundReferences } from '../data/roundsGuide.js';

const PLANNED = plannedKeys();

function Commands({ label, lines }) {
  if (!lines || !lines.length) return null;
  return (<><p className="note">{label}</p><pre>{lines.join('\n')}</pre></>);
}

function Round({ e }) {
  const policy = AI_POLICY[e.aiPolicy] || { label: e.aiPolicy, note: '' };
  return (
    <details>
      <summary>
        {e.title}
        <span className="chips">
          {PLANNED.has(`ai:${e.id}`) ? <span className="chip">in the plan</span> : null}
          <span className="chip">{policy.label}</span>
          {e.difficulty ? <span className="chip">difficulty {e.difficulty}/5</span> : null}
          {e.minutes ? <span className="chip">{e.minutes} min timed</span> : null}
          {Array.isArray(e.totalMinutes) ? <span className="chip">{e.totalMinutes[0]} to {e.totalMinutes[1]} min in all</span> : null}
          {e.stack ? <span className="chip lp">{e.stack}</span> : null}
        </span>
      </summary>
      <div className="body">
        <p>{e.summary}</p>
        <p className="note">{policy.note}</p>
        {e.hardPart && <p className="note">Hard part: {e.hardPart}. The total time includes setup and the debrief.</p>}
        <p>To start, in Claude Code at the kit root, say: <b>run the {e.id} round</b></p>
        {Array.isArray(e.problems) && e.problems.length > 0 && (
          <p className="note">Inside: {e.problems.map((p) => p.title).join(', ')}.</p>
        )}
        <details>
          <summary>Commands, to run it by hand</summary>
          <div className="body">
            <p className="note">Folder: <code>{e.path}</code>{e.pristine ? `. Starting state: ${e.pristine}.` : ''}</p>
            <Commands label="Set up (first time)" lines={e.setup} />
            <Commands label="Run the tests" lines={e.test} />
            <Commands label="Start the app" lines={e.serve} />
            <Commands label="Reset to the starting state" lines={e.reset} />
          </div>
        </details>
        <p><Check ck={`ai:${e.id}`} label="Done, and the debrief is in my/debriefs" /></p>
      </div>
    </details>
  );
}

export default function Rounds() {
  const { checks } = useStore();
  const n = (list) => list.filter((e) => checks[`ai:${e.id}`]).length;
  return (
    <>
      <h1>Codebase rounds</h1>
      <p className="note">
        Interview rounds that are not LeetCode: you are given a small real codebase and asked to fix it,
        extend it or build something. Some companies let you use an AI assistant in the round and grade how
        you use it. Others allow none. Both kinds are here.
      </p>
      <p className="note">
        The ones your plan schedules are marked "in the plan"; how many is a setting Claude chose with
        you at setup and can change. The rest are there for extra practice. Answer keys are in
        the <code>keys</code> folder: a round whose key you have read is used up, so do not open one before
        you have attempted it.
      </p>

      <h2>Before your first round</h2>
      <p className="note">
        What to expect and how to play it. Read this once before the first round; it takes five to ten
        minutes. None of it gives a round away.
      </p>
      <ol>
        {roundBasics.map(([h, d]) => <li key={h}><b>{h}</b> {d}</li>)}
      </ol>
      <h3>The five formats</h3>
      {roundFormats.map((f) => (
        <details key={f.id}>
          <summary>{f.title}<span className="tries">{f.minutes} min. {f.ai}</span></summary>
          <div className="body">
            <p>{f.what}</p>
            <p><b>How the time goes:</b> {f.hour}</p>
            <ul>{f.play.map((x) => <li key={x}>{x}</li>)}</ul>
            <p className="note">Rounds in this format: {f.rounds.join(', ')}.</p>
          </div>
        </details>
      ))}
      <p><Check ck="prep:rounds" label="I have read this" /></p>

      <h2>Learn the basics</h2>
      <p className="note">
        The rounds assume some Python, a test runner, how a web request works and a little SQL. If any of
        that is new, these are the shortest good places to learn it. The two primers in the kit
        (<code>engines/live-codebase/ORM-PRIMER.md</code> and the Django primer inside the bug-fix round)
        cover the same ground more briefly.
      </p>
      {roundReferences.map((g) => (
        <div key={g.title}>
          <h3>{g.title}</h3>
          <ul>
            {g.items.map((r) => (
              <li key={r.url}>
                <a href={r.url} target="_blank" rel="noreferrer">{r.label}</a> <span className="note">({r.time})</span>. {r.why}
              </li>
            ))}
          </ul>
        </div>
      ))}

      <h2>Tools primer</h2>
      <details>
        <summary>Tools primer: do this first<span className="tries">about an hour</span></summary>
        <div className="body">
          <p>
            The terminal, virtual environments, pytest, reading a small web app, and git status and diff.
            Every round below assumes them. The written version is <code>guides/tools-primer.md</code>.
          </p>
          <p>To start, in Claude Code at the kit root, say: <b>run the tools primer</b></p>
          <p><Check ck="ai:primer" label="Primer done" /></p>
        </div>
      </details>

      <h2>AI rounds ({n(aiDrills)}/{aiDrills.length})</h2>
      <p className="note">An assistant is part of the round. Each one says exactly what the assistant may do.</p>
      {aiDrills.length === 0 && <p className="note">None found in engines/manifest.json.</p>}
      {aiDrills.map((e) => <Round key={e.id} e={e} />)}

      <h2>No-AI rounds ({n(liveDrills)}/{liveDrills.length})</h2>
      <p className="note">
        No assistant on the task; Claude is the interviewer. To put a round that is not in the plan into
        it, ask Claude to add it.
      </p>
      {liveDrills.length === 0 && <p className="note">None found in engines/manifest.json.</p>}
      {liveDrills.map((e) => <Round key={e.id} e={e} />)}
    </>
  );
}
