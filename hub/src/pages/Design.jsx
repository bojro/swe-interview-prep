import { useStore } from '../lib/store.jsx';
import { Box, Check } from '../components/ui.jsx';
import { plannedKeys, planConfig } from '../lib/plan.js';
import {
  designIntro, designSteps, designOoSteps, designBlocks, designProblems, designSources,
  designReading, designCompare, designFrameworks,
} from '../data/systemDesign.js';

const PLANNED = plannedKeys();
const KIND = { oo: 'class design', system: 'system design', both: 'both kinds' };

function Rounds({ list }) {
  const { checks } = useStore();
  return (
    <table>
      <thead>
        <tr><th className="c">Done</th><th>Round</th><th className="c">Difficulty</th><th className="c">Time</th></tr>
      </thead>
      <tbody>
        {list.map((p) => (
          <tr key={p.id}>
            <td className="c"><Box ck={`design:${p.id}`} title={`Done: ${p.title}`} /></td>
            <td>
              {p.title}
              {PLANNED.has(`design:${p.id}`) ? <span className="note"> (in the plan)</span> : null}
              {p.level === 'stretch' ? <span className="note"> (mostly asked of experienced candidates)</span> : null}
              <br /><span className="note">Hard part: {p.hardPart}. To start, say: <b>run the {p.id} design round</b></span>
              {designCompare[p.id] && checks[`design:${p.id}`] ? (
                <><br /><span className="note">After the round, compare with: {designCompare[p.id].map((c, i) => (
                  <span key={c.url}>{i ? '; ' : ''}<a href={c.url} target="_blank" rel="noreferrer">{c.label}</a></span>
                ))}</span></>
              ) : null}
            </td>
            <td className="c">{p.difficulty}/5</td>
            <td className="c" style={{ whiteSpace: 'nowrap' }}>{p.minutes} min timed<br /><span className="note">{p.totalMinutes[0]} to {p.totalMinutes[1]} in all</span></td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function Credit({ list }) {
  return (
    <p className="note">
      The order and the minutes follow frameworks that are free to read in the original:{' '}
      {list.map((c, i) => (
        <span key={c.url}>{i ? '; ' : ''}<a href={c.url} target="_blank" rel="noreferrer">{c.label}</a></span>
      ))}.
    </p>
  );
}

function Steps({ steps }) {
  return (
    <ol>
      {steps.map((s) => (
        <li key={s.id}>
          <b>{s.title}</b> ({s.minutes[0]} to {s.minutes[1]} min). {s.what} <span className="note">Usual mistake: {s.mistake}</span>
        </li>
      ))}
    </ol>
  );
}

export default function Design() {
  const { checks } = useStore();
  const done = designProblems.filter((p) => checks[`design:${p.id}`]).length;
  const learned = designBlocks.filter((b) => checks[`designblock:${b.id}`]).length;
  const oo = designProblems.filter((p) => p.kind === 'oo');
  const system = designProblems.filter((p) => p.kind === 'system');

  return (
    <>
      <h1>Design (optional)</h1>
      <p>{designIntro}</p>
      <p className="note">
        {done} of {designProblems.length} rounds done, {learned} of {designBlocks.length} building blocks learned.
        Read <code>guides/system-design.md</code> first: it says who should skip this.{' '}
        {Number(planConfig.design) > 0
          ? 'The design track is on: the rounds and blocks marked "in the plan" are scheduled.'
          : 'The design track is off, so nothing here is in your plan unless you ask Claude to add it.'} In a round, Claude is the interviewer and you talk through
        your design; the interviewer notes are sealed in <code>keys</code>.
      </p>

      <h2>Class design rounds</h2>
      <p className="note">Design the classes for a small system, then absorb changes to the requirements. The kind most often reported at this level.</p>
      <Rounds list={oo} />
      <details>
        <summary>How a class design round goes</summary>
        <div className="body"><Steps steps={designOoSteps} /><Credit list={designFrameworks.oo} /></div>
      </details>

      <h2>System design rounds</h2>
      <p className="note">
        Design a service that many people use at once: what the parts are, how data moves, and what it costs you.
        Once a round is checked off, links to other people's full write-ups of the same problem appear under
        it, to compare with your own. They are written for experienced candidates and go further than a
        round at this level.
      </p>
      <Rounds list={system} />
      <details>
        <summary>How a system design round goes</summary>
        <div className="body"><Steps steps={designSteps} /><Credit list={designFrameworks.system} /></div>
      </details>

      <h2>Building blocks</h2>
      <p className="note">
        Learn the ones your rounds need before you sit them. For each: read the summary and the linked
        pages, then answer the check question out loud without looking. Say "quiz me on design basics" and
        Claude will ask them. The links were free to read in full when checked; two of the sites also sell
        a paid tier.
      </p>
      {designBlocks.map((b) => (
        <details key={b.id}>
          <summary>
            {b.title}
            <span className="tries">{KIND[b.kind] || b.kind}, {b.minutes[0]} to {b.minutes[1]} min{checks[`designblock:${b.id}`] ? ', learned' : ''}</span>
          </summary>
          <div className="body">
            <p>{b.plain}</p>
            <p><b>When you reach for it:</b> {b.use}</p>
            <p><b>What it costs:</b> {b.cost}</p>
            {b.number && <p><b>A number to remember:</b> {b.number}</p>}
            {designReading[b.id] ? (
              <>
                <p><b>Read:</b></p>
                <ul>
                  {designReading[b.id].map((r) => (
                    <li key={r.url}>
                      <a href={r.url} target="_blank" rel="noreferrer">{r.label}</a> <span className="note">({r.minutes} min)</span>. {r.what}
                    </li>
                  ))}
                </ul>
              </>
            ) : null}
            <p className="gist"><b>Check yourself:</b> {b.check}</p>
            <p><Check ck={`designblock:${b.id}`} label="Learned: I answered the check question out loud" /></p>
          </div>
        </details>
      ))}

      <h2>Sources</h2>
      <p className="note">Most are interview-prep publishers. Where they disagree, the guide says so.</p>
      <ul>
        {designSources.map((s) => (
          <li key={s.url}><a href={s.url} target="_blank" rel="noreferrer">{s.title}</a></li>
        ))}
      </ul>
    </>
  );
}
