import { useStore } from '../lib/store.jsx';
import { Box, Check } from '../components/ui.jsx';
import PatternGuide from '../components/PatternGuide.jsx';
import { sections, problems, positionOf, timedSets, list, listSummaries } from '../data/problems.js';

function TimedSet({ set, ck }) {
  return (
    <details>
      <summary>{set.title}<span className="tries">{set.after ? `after ${set.after}` : 'after the whole list'}</span></summary>
      <div className="body">
        <p className="note">Start the timer before you open either problem.</p>
        <ul>
          {set.problems.map((p) => (
            <li key={p.lc}><a href={p.url} target="_blank" rel="noreferrer">{p.lc}. {p.name}</a></li>
          ))}
        </ul>
        <Check ck={ck} label="Done" />
      </div>
    </details>
  );
}

export default function LeetCode() {
  const { checks } = useStore();
  const solved = problems.filter((p) => checks[`lc:${p.id}`]).length;
  const redone = problems.filter((p) => checks[`redo:${p.id}`]).length;
  const hours = (k) => Math.round(problems.reduce((n, p) => n + p.range[k], 0) / 60);

  return (
    <>
      <h1>LeetCode: {list.title}, {problems.length} problems in order</h1>
      <p className="note">
        {solved} of {problems.length} solved, {redone} redone. {list.about} Ordered so each problem comes
        after the one it builds on. Solve them in Python, top to bottom.
      </p>
      <p className="note">
        Nothing here teaches a solution. Open a problem, try it, and learn from what goes wrong: that is
        the method. Two hints are there if you want them, and both are closed until you open them: one for
        each section (what the pattern is and when to suspect it) and one for each problem (where it gets
        hard). Notes on a pattern's variants and common mistakes open after you have solved its section.
        Start a timer when you open a problem and stop it when your solution is accepted. Check Solved when your own code is accepted,
        with no assistant. After an accepted solution, ask Claude to review it and say how many minutes
        it took; Claude uses the minutes to correct the plan's time estimates. Redo is for you: check it
        if you solve the problem again from an empty file a few days later. Claude keeps the list of
        problems that need a redo in my/redo.md.
      </p>
      <p className="note">
        <b>Difficulty</b> is rated 1 to 5 for where the problem sits in this list, which is not always
        LeetCode's label. <b>Time</b> is a first attempt, from opening the problem to an accepted
        submission: the low end is a clean run, the high end includes getting stuck and reading a
        solution. The whole list is about {hours(0)} to {hours(1)} hours of first attempts, and the plan
        adds six to twelve minutes to each for the review with Claude. The ranges were calibrated against
        published per-problem durations; people differ by about a factor of two, so Claude rescales them
        to your pace after your first ten problems.
      </p>

      {sections.map((s) => {
        const d = s.problems.filter((p) => checks[`lc:${p.id}`]).length;
        const h = (k) => Math.round((s.problems.reduce((n, p) => n + p.range[k], 0) / 60) * 10) / 10;
        return (
          <div key={s.id}>
            <h2>{s.num}. {s.title} ({d}/{s.problems.length}, {h(0)} to {h(1)} h)</h2>
            <PatternGuide sectionId={s.guide} tips={s.tips} done={d === s.problems.length} />
            <table>
              <thead>
                <tr><th className="c">Solved</th><th className="c">#</th><th>Problem</th><th className="c">Difficulty</th><th className="c">Time</th><th className="c">Redo</th></tr>
              </thead>
              <tbody>
                {s.problems.map((p) => (
                  <tr key={p.id} className={checks[`lc:${p.id}`] ? 'done' : ''}>
                    <td className="c"><Box ck={`lc:${p.id}`} title={`Solved: ${p.name}`} /></td>
                    <td className="c">{positionOf[p.id]}</td>
                    <td>
                      <a href={p.url} target="_blank" rel="noreferrer">{p.lc}. {p.name}</a>
                      {p.freeUrl && <span className="note"> (Premium on LeetCode; <a href={p.freeUrl} target="_blank" rel="noreferrer">free version</a>)</span>}
                      <details className="starting-hint">
                        <summary className="small">Optional hint before you start</summary>
                        <span className="note">Where it gets hard: {p.hardPart}.</span>
                      </details>
                    </td>
                    <td className="c">{p.rating}/5<br /><span className={`note ${p.difficulty}`}>{p.difficulty}</span></td>
                    <td className="c" style={{ whiteSpace: 'nowrap' }}>{p.range[0]} to {p.range[1]}<br /><span className="note">min</span></td>
                    <td className="c"><Box ck={`redo:${p.id}`} title={`Redone: ${p.name}`} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      })}

      <h2>Other lists</h2>
      <p className="note">
        The two lists share one order, so changing list keeps every check mark. To switch, tell Claude
        which one you want.
      </p>
      <ul>
        {listSummaries.map((l) => (
          <li key={l.id}>
            <b>{l.title}</b>{l.id === list.id ? ' (yours)' : ''}: {l.count} problems, about {l.hours[0]} to {l.hours[1]} hours
            of first attempts. {l.about}
          </li>
        ))}
      </ul>

      {timedSets.length > 0 && <h2>Extra: timed sets</h2>}
      {timedSets.length > 0 && (
        <p className="note">
          Not part of the plan. Two mediums that are not on the list, in seventy minutes with no hints, for
          practising under a clock. Each set needs only the patterns up to the problem named.
        </p>
      )}
      {timedSets.map((s) => <TimedSet key={s.id} set={s} ck={`timed:${s.id}`} />)}
    </>
  );
}
