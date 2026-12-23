// The user's own files, from the my/ folder at the kit root.
//
// my/ is not in git: it is created from templates/my the first time `npm start`
// runs, and it holds personal things (dates, a profile, stories), so it must
// never be committed. import.meta.glob (not a plain import) lets the site load
// with sensible defaults even if a file is missing.
const plans = import.meta.glob('../../../my/plan.json', { eager: true, import: 'default' });
const storyFiles = import.meta.glob('../../../my/stories.json', { eager: true, import: 'default' });
const answerFiles = import.meta.glob('../../../my/answers.json', { eager: true, import: 'default' });
const owedFiles = import.meta.glob('../../../my/owed.json', { eager: true, import: 'default' });

// `npm run plan -- summary --set key=value` passes what-if settings this way, so a
// question like "what would six weeks cost" never has to rewrite my/plan.json.
const whatIf = typeof globalThis !== 'undefined' && globalThis.__PLAN_WHAT_IF__ ? globalThis.__PLAN_WHAT_IF__ : {};
const saved = Object.values(plans)[0] || {};
export const planConfig = { ...saved, ...whatIf, due: { ...(saved.due || {}), ...(whatIf.due || {}) } };
// my/kit-id.json is written once when my/ is created. The browser keeps check marks
// under it, so two copies of the kit on one machine do not share them, and a copy of
// my/ carried to a newer download of the kit keeps its own.
const idFiles = import.meta.glob('../../../my/kit-id.json', { eager: true, import: 'default' });
export const kitId = String(Object.values(idFiles)[0]?.id || '');
const s = Object.values(storyFiles)[0];
export const myStories = Array.isArray(s) ? s : [];
// the answers about themselves (the openers session), and the stories still owed
const a = Object.values(answerFiles)[0];
export const myAnswers = a && typeof a === 'object' && !Array.isArray(a) ? a : {};
const o = Object.values(owedFiles)[0];
export const myOwed = Array.isArray(o) ? o : [];
