import { useStore } from '../lib/store.jsx';
import { Box, Check } from '../components/ui.jsx';
import { planConfig, plannedKeys } from '../lib/plan.js';
import {
  systemsIntro, systemsBlocks, systemsLabs, systemsQuizzes, systemsSources,
} from '../data/systems.js';

const PLANNED = plannedKeys();
const AREAS = [
  ['os', 'Operating systems'],
  ['memory', 'Memory and CPU caches'],
  ['concurrency', 'Concurrency'],
  ['network', 'Networking'],
  ['cpp', 'C++'],
];
const LANG = { python: 'Python', cpp: 'C++', either: 'Python or C++' };
const blockTitle = Object.fromEntries(systemsBlocks.map((b) => [b.id, b.title]));
const levelOf = Object.fromEntries(systemsBlocks.map((b) => [b.id, b.level]));

export default function Systems() {
  const { checks } = useStore();
  const learned = systemsBlocks.filter((b) => checks[`sys:${b.id}`]).length;

  return (
    <>
      <h1>Systems (optional)</h1>
      <p>{systemsIntro}</p>
      <p className="note">
        In your plan: systems {planConfig.systems ? 'on' : 'off'}, C++ {planConfig.cpp ? 'on' : 'off'}. To switch
        either, tell Claude. {learned} of {systemsBlocks.length} building blocks learned.
        Read <code>guides/systems-fundamentals.md</code> first: it says who should skip this and how to use
        the readings without reading whole textbooks. The answers to the check questions are sealed
        in <code>keys</code>; Claude asks them in a quiz.
      </p>

      {AREAS.map(([area, title]) => {
        const blocks = systemsBlocks.filter((b) => b.area === area);
        if (!blocks.length) return null;
        return (
          <div key={area}>
            <h2>{title}</h2>
            {blocks.map((b) => (
              <details key={b.id}>
                <summary>
                  {b.title}
                  <span className="tries">
                    {b.minutes[0]} to {b.minutes[1]} min
                    {b.level === 'stretch' ? ', mostly asked of experienced candidates' : ''}
                    {PLANNED.has(`sys:${b.id}`) ? ', in the plan' : ''}
                    {checks[`sys:${b.id}`] ? ', learned' : ''}
                  </span>
                </summary>
                <div className="body">
                  <p>{b.plain}</p>
                  <p><b>How it comes up:</b> {b.asked}</p>
                  <p><b>Read:</b></p>
                  <ul>
                    {b.read.map((r) => (
                      <li key={r.url}>
                        <a href={r.url} target="_blank" rel="noreferrer">{r.label}</a> <span className="note">({r.minutes} min)</span>. {r.what}
                      </li>
                    ))}
                  </ul>
                  <p><b>Check yourself, out loud:</b></p>
                  <ol>{b.check.map((q) => <li key={q}>{q}</li>)}</ol>
                  <p><Check ck={`sys:${b.id}`} label="Learned: I answered these without looking" /></p>
                </div>
              </details>
            ))}
          </div>
        );
      })}

      <h2>Quizzes with Claude</h2>
      <p className="note">
        An oral quiz on one area, with follow-up questions, then a scored debrief that names the blocks to
        go back to. Do one after you have learned its blocks.
      </p>
      <table>
        <thead>
          <tr><th className="c">Done</th><th>Quiz</th><th>Covers</th><th className="c">Time</th></tr>
        </thead>
        <tbody>
          {systemsQuizzes.map((q) => (
            <tr key={q.id}>
              <td className="c"><Box ck={`sysquiz:${q.id}`} title={`Done: ${q.title}`} /></td>
              <td>
                {q.title}{PLANNED.has(`sysquiz:${q.id}`) ? <span className="note"> (in the plan)</span> : null}
                <br /><span className="note">To start, say: <b>run the {q.title.toLowerCase()} systems quiz</b>
                  {q.blocks.some((id) => levelOf[id] === 'stretch') ? '. It ends with one question from a block marked for experienced candidates, which you are not expected to have studied and which cannot lower your result' : ''}</span>
              </td>
              <td><span className="note">{q.blocks.map((id) => blockTitle[id]).join('; ')}</span></td>
              <td className="c">{q.minutes[0]} to {q.minutes[1]} min</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h2>Labs</h2>
      <p className="note">
        Small programs that make a block stick. None is in the plan unless you ask Claude to add it. Put
        your code in <code>my/labs</code>, then say "review my lab".
      </p>
      <table>
        <thead>
          <tr><th className="c">Done</th><th>Lab</th><th className="c">Language</th><th className="c">Time</th></tr>
        </thead>
        <tbody>
          {systemsLabs.map((l) => (
            <tr key={l.id}>
              <td className="c"><Box ck={`syslab:${l.id}`} title={`Done: ${l.title}`} /></td>
              <td>
                {l.title}{PLANNED.has(`syslab:${l.id}`) ? <span className="note"> (in the plan)</span> : null}
                <br /><span className="note">{l.build} Hard part: {l.hardPart}.</span>
              </td>
              <td className="c">{LANG[l.language] || l.language}</td>
              <td className="c">{l.minutes[0]} to {l.minutes[1]} min</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h2>Sources</h2>
      <ul>
        {systemsSources.map((s) => (
          <li key={s.url}><a href={s.url} target="_blank" rel="noreferrer">{s.title}</a></li>
        ))}
      </ul>
    </>
  );
}
