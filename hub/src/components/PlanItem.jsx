import { Link } from 'react-router-dom';
import { useStore } from '../lib/store.jsx';

// One checkable line of the daily plan.
export default function PlanItem({ it, from = null }) {
  const { isChecked, toggle } = useStore();
  const on = isChecked(it.key);

  let label = it.text;
  if (it.href) label = <a href={it.href} target="_blank" rel="noreferrer">{it.text}</a>;
  else if (it.to) label = <Link to={it.to}>{it.text}</Link>;

  const [lo, hi] = it.range || [0, 0];
  const notes = [
    it.rating ? `difficulty ${it.rating}/5` : null,
    it.worked ? 'worked in the guide: write it from memory' : null,
    it.timed ? `${it.timed} min timed` : null,
    hi ? `${lo === hi ? `${lo} min` : `${lo} to ${hi} min`}${it.timed ? ' with setup and review' : it.review ? ' with the review' : ''}` : null,
    from ? `from ${from}` : null,
  ].filter(Boolean).join(', ');

  return (
    <li className={on ? 'done' : ''}>
      <input type="checkbox" checked={on} onChange={() => toggle(it.key)} aria-label={it.text} />
      {label}
      {notes && <span className="note"> ({notes})</span>}
    </li>
  );
}
