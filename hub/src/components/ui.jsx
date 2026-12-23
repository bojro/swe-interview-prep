import { useStore } from '../lib/store.jsx';

// one checkbox bound to the store by key
export function Check({ ck, label }) {
  const { isChecked, toggle } = useStore();
  return (
    <label>
      <input type="checkbox" checked={isChecked(ck)} onChange={() => toggle(ck)} /> {label}
    </label>
  );
}

// a bare checkbox for table cells
export function Box({ ck, title }) {
  const { isChecked, toggle } = useStore();
  return <input type="checkbox" checked={isChecked(ck)} onChange={() => toggle(ck)} title={title} aria-label={title} />;
}
