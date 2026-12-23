import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { ymd, today } from './dates.js';
import { kitId } from './my.js';

// one store for each copy of the kit (see kitId in my.js)
const KEY = kitId ? `swePrep:${kitId}` : 'swePrep';
const StoreCtx = createContext(null);

// module-level guard: survives React StrictMode's double effect invocation

const EMPTY = {
  version: 1,
  meta: { lastBackup: null, created: null },
  checks: {},     // generic boolean map - "lc:p1", "redo:p1", "ica:job-queue", "ai:bugfix-repo", etc.
  notes: {},       // freeform text keyed by string
  scores: {},      // { drill: [{date, qid, lp, grade, secs}] }
  pipeline: {},    // unused, kept so old backups import cleanly
};

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { ...EMPTY, meta: { lastBackup: null, created: ymd(today()) } };
    const parsed = JSON.parse(raw);
    return {
      ...EMPTY,
      ...parsed,
      meta: { ...EMPTY.meta, ...(parsed.meta || {}) },
      checks: parsed.checks || {},
      notes: parsed.notes || {},
      scores: parsed.scores || {},
      pipeline: parsed.pipeline || {},
    };
  } catch {
    return { ...EMPTY, meta: { lastBackup: null, created: ymd(today()) } };
  }
}

function downloadJson(obj, filename) {
  try {
    const blob = new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return true;
  } catch {
    return false;
  }
}

export function StoreProvider({ children }) {
  const [state, setState] = useState(load);

  // persist on every change
  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* quota */ }
  }, [state]);

  // Backup: a few seconds after any change, the whole state is POSTed to the dev
  // server's /__backup endpoint, which writes it to my/backups/progress-<date>.json
  // (see vite.config.js; one file per day, overwritten as the day goes on, newest 30
  // kept). So the newest file always holds the latest check marks. In a static build
  // there is no endpoint, the fetch fails quietly, and localStorage stays the record.
  const firstRun = useRef(true);
  useEffect(() => {
    if (firstRun.current) { firstRun.current = false; return undefined; }
    const hasData =
      Object.keys(state.checks).length ||
      Object.keys(state.notes).length ||
      Object.keys(state.scores).length;
    if (!hasData) return undefined;
    const timer = setTimeout(() => {
      fetch('/__backup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Backup-Date': ymd(today()) },
        body: JSON.stringify(state, null, 2),
      }).catch(() => {});
    }, 4000);
    return () => clearTimeout(timer);
  }, [state]);

  const toggle = useCallback((k) => {
    setState((s) => {
      const checks = { ...s.checks };
      if (checks[k]) delete checks[k];
      else checks[k] = true;
      return { ...s, checks };
    });
  }, []);

  const setCheck = useCallback((k, val) => {
    setState((s) => {
      const checks = { ...s.checks };
      if (val) checks[k] = true;
      else delete checks[k];
      return { ...s, checks };
    });
  }, []);

  const setNote = useCallback((k, v) => {
    setState((s) => ({ ...s, notes: { ...s.notes, [k]: v } }));
  }, []);

  const addScore = useCallback((type, entry) => {
    setState((s) => {
      const list = [...(s.scores[type] || []), entry].sort((a, b) => a.date.localeCompare(b.date));
      return { ...s, scores: { ...s.scores, [type]: list } };
    });
  }, []);

  const deleteScore = useCallback((type, idx) => {
    setState((s) => {
      const list = (s.scores[type] || []).filter((_, i) => i !== idx);
      return { ...s, scores: { ...s.scores, [type]: list } };
    });
  }, []);

  const setPipeline = useCallback((firmId, patch) => {
    setState((s) => ({
      ...s,
      pipeline: { ...s.pipeline, [firmId]: { ...(s.pipeline[firmId] || {}), ...patch } },
    }));
  }, []);

  const exportData = useCallback(() => {
    downloadJson(state, `swe-prep-export-${ymd(today())}.json`);
  }, [state]);

  const importData = useCallback((file, onDone) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        setState({
          ...EMPTY,
          ...parsed,
          meta: { ...EMPTY.meta, ...(parsed.meta || {}) },
          checks: parsed.checks || {},
          notes: parsed.notes || {},
          scores: parsed.scores || {},
          pipeline: parsed.pipeline || {},
        });
        onDone && onDone(true);
      } catch {
        onDone && onDone(false);
      }
    };
    reader.onerror = () => onDone && onDone(false);
    reader.readAsText(file);
  }, []);

  const resetAll = useCallback(() => {
    setState({ ...EMPTY, meta: { lastBackup: ymd(today()), created: ymd(today()) } });
  }, []);

  const value = {
    state,
    checks: state.checks,
    isChecked: (k) => !!state.checks[k],
    toggle,
    setCheck,
    notes: state.notes,
    getNote: (k) => state.notes[k] || '',
    setNote,
    scores: state.scores,
    addScore,
    deleteScore,
    pipeline: state.pipeline,
    setPipeline,
    exportData,
    importData,
    resetAll,
  };

  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreCtx);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}

// count helper: how many of `keys` are checked
export function countChecked(checks, keys) {
  return keys.reduce((n, k) => n + (checks[k] ? 1 : 0), 0);
}
