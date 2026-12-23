import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../lib/store.jsx';
import PlanItem from '../components/PlanItem.jsx';
import {
  buildPlan, planConfig, planPhase, planParts, todayEntry, carriedOver,
  dayMinutes, dayRange, fmtRange, fmtHours,
} from '../lib/plan.js';
import { dayLabel, shortDate } from '../lib/dates.js';
import { companyPrep } from '../data/companyPrep.js';

const RULES = [
  ['AI off for LeetCode and ICA.', 'No assistant and no autocomplete while you solve. Claude reviews your solution after it is accepted.'],
  ['The 45-minute stuck rule.', 'Forty-five minutes with no progress: read a solution, close it, and write it again from memory.'],
  ['Out loud.', 'Say the approach and its time and space cost before you type. Speak every behavioral answer.'],
];

const mins = ([lo, hi]) => (lo === hi ? `${lo} min` : `${lo} to ${hi} min`);

// "3 problems (Trees), ICA: Job Queue, AI round"
function contents(day) {
  const out = [];
  const lc = day.items.filter((it) => it.kind === 'lc');
  if (lc.length) out.push(`${lc.length} ${lc.length === 1 ? 'problem' : 'problems'} (${[...new Set(lc.map((it) => it.section))].join(', ')})`);
  day.items.filter((it) => it.kind === 'ica').forEach((it) => out.push(it.text));
  day.items.filter((it) => it.kind === 'round').forEach((it) => out.push(it.text.split(':')[0]));
  if (day.items.some((it) => it.key.startsWith('open:'))) out.push('openers');
  day.items.filter((it) => it.key.startsWith('lp:')).forEach((it) => out.push(it.text.split(' (')[0]));
  if (day.items.some((it) => it.key.startsWith('beh:'))) out.push('behaviorals');
  const count = (test, one, many) => {
    const n = day.items.filter(test).length;
    if (n) out.push(n === 1 ? one : `${n} ${many}`);
  };
  count((it) => it.key.startsWith('designblock:'), '1 design block', 'design blocks');
  count((it) => it.key.startsWith('design:'), 'design round', 'design rounds');
  count((it) => it.key.startsWith('sys:'), '1 systems block', 'systems blocks');
  count((it) => it.key.startsWith('sysquiz:'), 'systems quiz', 'systems quizzes');
  count((it) => it.key.startsWith('syslab:'), 'systems lab', 'systems labs');
  return out.join(', ');
}

export default function Plan() {
  const { checks } = useStore();
  const plan = useMemo(buildPlan, []);
  const parts = useMemo(() => planParts(plan), [plan]);
  const phase = planPhase();
  const entry = todayEntry(plan);
  const carried = useMemo(() => carriedOver(plan, checks), [plan, checks]);
  const [openAll, setOpenAll] = useState(false);

  if (plan.N === 0) {
    return (
      <>
        <h1>Plan</h1>
        <div className="box">
          <b>Nothing can be scheduled.</b> {(plan.warnings || []).join(' ')} Tell Claude, and it will fix the
          dates in <code>my/plan.json</code>.
        </div>
      </>
    );
  }

  const first = plan.study[0];
  const last = plan.study[plan.N - 1];
  let where = `A ${plan.N}-day preview. Nothing is dated until the plan is set up.`;
  if (phase === 'before') where = `${plan.N} study days, ${dayLabel(first.date)} to ${dayLabel(last.date)}. It has not started yet.`;
  if (phase === 'during') where = `${plan.N} study days, ${dayLabel(first.date)} to ${dayLabel(last.date)}. ${entry && !entry.rest ? `This is day ${entry.n}.` : 'This is a rest day.'}`;
  if (phase === 'after') where = `${plan.N} study days, ${dayLabel(first.date)} to ${dayLabel(last.date)}. The plan has ended.`;

  const done = (keys) => keys.filter((k) => checks[k]).length;
  // Items done in a part, and out of how many. A re-flow can leave finished items out of
  // the plan (they are in `skip`), so count every ticked key that belongs to the part.
  const tally = (r) => {
    // count what the row names: problems for LeetCode, and not the two "read first" items
    const mine = r.id === 'lc' ? (k) => k.startsWith('lc:') : (k) => r.has(k) && !k.startsWith('prep:');
    const planned = r.keys.filter(mine);
    const ticked = Object.keys(checks).filter((k) => checks[k] && mine(k));
    const all = new Set([...planned, ...ticked]);
    return `${ticked.length}/${all.size}${r.id === 'lc' ? ' problems' : r.id === 'beh' ? ' sittings' : ''}`;
  };
  const plannedNow = new Set(parts.rows.flatMap((r) => r.keys));
  const leftOut = Object.keys(checks).filter((k) => checks[k] && !plannedNow.has(k) && parts.rows.some((r) => r.has(k))).length;
  const average = plan.study.reduce((n, d) => n + dayMinutes(d), 0) / plan.N;
  const heaviest = Math.max(...plan.study.map(dayMinutes));
  const budget = Number(planConfig.hoursPerDay) || 0;

  return (
    <>
      <h1>Plan</h1>
      <p className="note">{where}</p>
      {(plan.warnings || []).length > 0 && (
        <div className="box">
          <b>Check the plan's settings.</b> Tell Claude about these:
          <ul>{plan.warnings.map((w) => <li key={w}>{w}</li>)}</ul>
        </div>
      )}
      <p className="note">
        Optional tracks: design {Number(planConfig.design) > 0 ? 'on' : 'off'}, systems {planConfig.systems ? 'on' : 'off'}
        {planConfig.systems ? `, C++ ${planConfig.cpp ? 'on' : 'off'}` : ''}. To switch one, or to change how
        long the plan runs, tell Claude.
      </p>

      {phase === 'unset' && (
        <div className="box">
          <b>Not set up yet.</b> Open this folder in Claude Code and say <b>set me up</b>. Claude asks which
          optional tracks you want and when you want to finish, then writes the plan
          to <code>my/plan.json</code>.
        </div>
      )}
      {phase === 'after' && (
        <p>Anything unchecked is listed below. To keep going, ask Claude to extend the dates in <code>my/plan.json</code>.</p>
      )}

      <h2>Hours</h2>
      <table>
        <thead>
          <tr><th>Part</th><th>What</th><th className="c">Items done</th><th className="c">Each</th><th className="c">Total</th></tr>
        </thead>
        <tbody>
          {parts.rows.map((r) => (
            <tr key={r.id}>
              <td><Link to={r.to}><b>{r.label}</b></Link></td>
              <td>{r.what}</td>
              <td className="c" style={{ whiteSpace: 'nowrap' }}>{tally(r)}</td>
              <td className="c" style={{ whiteSpace: 'nowrap' }}>{r.timed ? `${mins(r.timed)} timed` : mins(r.each)}</td>
              <td className="c" style={{ whiteSpace: 'nowrap' }}>{fmtRange(r.range)}</td>
            </tr>
          ))}
          <tr><td colSpan="4"><b>Total</b></td><td className="c" style={{ whiteSpace: 'nowrap' }}><b>{fmtRange(parts.total)}</b></td></tr>
        </tbody>
      </table>
      {leftOut > 0 && (
        <p className="note">
          {leftOut} finished {leftOut === 1 ? 'item is' : 'items are'} no longer in the plan, because it was re-flowed around
          what you had done. They still count as done above; the totals are for what is in the plan now.
        </p>
      )}
      <p className="note">
        The low end is a clean run and the high end includes getting stuck. ICA sittings and codebase
        rounds are timed like the real thing (45 to 90 minutes); their totals add the setup beforehand and
        going over it with Claude afterwards. In the middle of the estimate
        that is {fmtHours(average)} a day on average and {fmtHours(heaviest)} on the heaviest day
        {budget ? `, against your ${budget} hours a day` : ''}. Each LeetCode time includes six to twelve
        minutes to review the solution with Claude. Not counted: redoing a problem that did not stick (ten to
        fifteen minutes each) and the one-time setup. People differ by about a factor of two; Claude
        rescales the LeetCode times to your pace after your first ten problems.
      </p>

      {carried.length > 0 && (
        <>
          <h2>Carried over from earlier days ({carried.length})</h2>
          <ul className="checks">
            {carried.slice(0, 40).map((it) => <PlanItem key={it.key} it={it} from={shortDate(it.from.date)} />)}
          </ul>
          {carried.length > 40 && <p className="note">And {carried.length - 40} more. Tell Claude you are behind and it will re-flow the plan.</p>}
        </>
      )}

      <h2>Day by day</h2>
      <p className="note">
        Generated from <code>my/plan.json</code>. Change a date there and everything re-flows; check marks
        stay with the items. <button onClick={() => setOpenAll(!openAll)}>{openAll ? 'Close all days' : 'Open all days'}</button>
      </p>
      {plan.calendar.map((d, i) => {
        const isToday = entry === d;
        return (
          <details key={`${i}-${openAll}`} open={openAll || isToday || (!entry && i === 0)}>
            <summary>
              {d.rest ? 'Rest' : `Day ${d.n}`}{d.date ? `, ${dayLabel(d.date)}` : ''}{isToday ? ' (today)' : ''}
              {!d.rest && (
                <span className="tries">
                  {done(d.items.map((x) => x.key))}/{d.items.length} done, {fmtRange(dayRange(d))}
                </span>
              )}
              {!d.rest && <><br /><span className="tries">{contents(d)}</span></>}
            </summary>
            {!d.rest && (
              <div className="body">
                <ul className="checks">{d.items.map((it) => <PlanItem key={it.key} it={it} />)}</ul>
              </div>
            )}
          </details>
        );
      })}

      <h2>When you get an interview</h2>
      <p className="note">
        The plan is for interviews in general. Once a company gives you a date, do these. The longer
        version is <code>guides/company-prep.md</code>.
      </p>
      <ol>
        {companyPrep.map(([h, d]) => <li key={h}><b>{h}</b> {d}</li>)}
      </ol>

      <h2>Rules</h2>
      <ol>
        {RULES.map(([h, d]) => <li key={h}><b>{h}</b> {d}</li>)}
      </ol>
    </>
  );
}
