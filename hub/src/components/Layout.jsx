import { useEffect, useRef, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useStore } from '../lib/store.jsx';

const LINKS = [
  { to: '/', label: 'Plan' },
  { to: '/leetcode', label: 'LeetCode' },
  { to: '/ica', label: 'ICA' },
  { to: '/rounds', label: 'Codebase rounds' },
  { to: '/design', label: 'Design' },
  { to: '/systems', label: 'Systems' },
  { to: '/behavioral', label: 'Behaviorals' },
];

export default function Layout({ children }) {
  const { exportData, importData, resetAll } = useStore();
  const fileRef = useRef(null);
  const [msg, setMsg] = useState('');

  // "On this page": the section headings of whatever page is showing
  const { pathname } = useLocation();
  const [sections, setSections] = useState([]);
  useEffect(() => {
    const t = setTimeout(() => {
      setSections([...document.querySelectorAll('main h2')].map((el) => ({ el, text: el.textContent.replace(/\s*\(.*$/, '') })));
    }, 60);
    return () => clearTimeout(t);
  }, [pathname]);

  function onImport(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    importData(file, (ok) => {
      setMsg(ok ? 'Backup imported.' : 'Import failed: not a valid backup file.');
      setTimeout(() => setMsg(''), 4000);
    });
    e.target.value = '';
  }

  function onReset() {
    if (window.confirm('Reset all progress? This wipes every check mark, grade and note on this site. Your plan and stories in the my folder are not touched. A backup downloads first.')) {
      exportData();
      setTimeout(resetAll, 400);
    }
  }

  return (
    <>
      <header className="header">
        <div className="topbar">
          <NavLink to="/" className="brand">SWE Prep</NavLink>
          <span className="tag">Interview practice that runs on your machine</span>
        </div>
        <nav className="tabs">
          {LINKS.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.to === '/'} className={({ isActive }) => (isActive ? 'active' : '')}>
              {l.label}
            </NavLink>
          ))}
        </nav>
      </header>
      <div className="frame">
        <main className="content">
          {children}

      <footer>
        <span>Check marks are saved in this browser and copied to my/backups as you go, while the site is running. {msg}</span>
        <span>
          <button onClick={exportData}>Export backup</button>{' '}
          <button onClick={() => fileRef.current?.click()}>Import</button>{' '}
          <button onClick={onReset}>Reset</button>
          <input ref={fileRef} type="file" accept="application/json,.json" onChange={onImport} style={{ display: 'none' }} />
        </span>
      </footer>
        </main>
        {sections.length > 1 && (
          <aside className="rail">
            <div className="label">On this page</div>
            {sections.map((h, i) => (
              <button key={i} onClick={() => h.el.scrollIntoView({ behavior: 'smooth' })}>{h.text}</button>
            ))}
          </aside>
        )}
      </div>
    </>
  );
}
