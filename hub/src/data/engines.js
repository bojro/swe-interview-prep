// The practice engines, read from engines/manifest.json at the kit root.
// That file is the single index of every drill: where it lives, how to run it,
// whether an AI assistant is allowed, and where its sealed key is.

// import.meta.glob (not a plain import) so the site still loads if the file is missing
const found = import.meta.glob('../../../engines/manifest.json', { eager: true, import: 'default' });
const manifest = Object.values(found)[0];

const all = Array.isArray(manifest) ? manifest : [];
const byOrder = (a, b) => (a.order ?? 999) - (b.order ?? 999);

export const engines = [...all].sort(byOrder);
export const engineById = Object.fromEntries(engines.map((e) => [e.id, e]));

// the four-level timed-problem app
export const icaApp = engines.find((e) => e.group === 'ica') || null;
export const icaProblems = icaApp?.problems || [];

// repo drills where an AI assistant is part of the round
export const aiDrills = engines.filter((e) => e.group === 'ai-assisted');

// repo and talk-through drills done with AI off
export const liveDrills = engines.filter((e) => e.group === 'live-codebase');

export const AI_POLICY = {
  off: { label: 'AI off', note: 'No AI on the task and no autocomplete. Docs and search are fine. Claude stays open only as the interviewer.' },
  guarded: { label: 'AI guarded', note: 'Claude is the assistant, and it is limited: it explains code and helps you find where to look. It will not write the fix.' },
  agent: { label: 'AI agent', note: 'You direct a full AI coding agent in a second Claude Code session while the first one, as interviewer, watches how you direct and check it.' },
  open: { label: 'AI open', note: 'Any AI assistance is allowed. You are graded on what you ship and how well you understand it.' },
};
