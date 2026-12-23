import { patternGuides } from '../data/patternGuides.js';

// The notes for one section of the list, in two parts.
//   Before: an optional hint for the whole section (what the pattern is, when to suspect
//   it, the Python it tends to need). Closed by default, and safe to skip.
//   After: variants, edge cases, mistakes and a summary. These name approaches, so they
//   open only when every problem in the section is checked off (`done`).
// Neither part holds code that solves a problem.
export default function PatternGuide({ sectionId, tips, done }) {
  const g = patternGuides[sectionId];
  if (!g) return null;

  return (
    <>
      <details className="pattern-guide">
        <summary className="pattern-guide-summary">
          <span className="pattern-guide-eyebrow">Optional hint for this section:</span>
          <span className="pattern-guide-title">{g.pattern}</span>
          <span className="pattern-guide-meta">2 min, no solutions</span>
        </summary>
        <div className="pattern-guide-body">
          <p className="note">
            Skip this if you want to meet the problems cold. It says what the pattern is and when to
            suspect it, and nothing about any one problem.
          </p>
          <div className="pattern-guide-block">
            <h4 className="pattern-guide-h4">What it is</h4>
            <p className="pattern-guide-prose">{g.definition}</p>
          </div>
          <div className="pattern-guide-block">
            <h4 className="pattern-guide-h4">When to suspect it</h4>
            <ul className="pattern-guide-list">
              {g.signals.map((s) => <li key={s}>{s}</li>)}
            </ul>
          </div>
          {tips && (
            <div className="pattern-guide-block">
              <h4 className="pattern-guide-h4">Python you may need</h4>
              <p className="pattern-guide-prose">{tips}</p>
            </div>
          )}
        </div>
      </details>

      {done ? (
        <details className="pattern-guide">
          <summary className="pattern-guide-summary">
            <span className="pattern-guide-eyebrow">After the section:</span>
            <span className="pattern-guide-title">notes on {g.pattern}</span>
            <span className="pattern-guide-meta">5 to 10 min</span>
          </summary>
          <div className="pattern-guide-body">
            <p className="note">
              You have solved this section, so compare these with what you found yourself. Then say the
              pattern, two of its signals and your most common mistake to Claude, without looking.
            </p>
            <div className="pattern-guide-block">
              <h4 className="pattern-guide-h4">Variants</h4>
              <ul className="pattern-guide-list">{g.variants.map((v) => <li key={v}>{v}</li>)}</ul>
            </div>
            <div className="pattern-guide-block">
              <h4 className="pattern-guide-h4">Edge cases</h4>
              <ul className="pattern-guide-list">{g.edgeCases.map((e) => <li key={e}>{e}</li>)}</ul>
            </div>
            <div className="pattern-guide-block">
              <h4 className="pattern-guide-h4">Common mistakes</h4>
              <ul className="pattern-guide-list">{g.mistakes.map((m) => <li key={m}>{m}</li>)}</ul>
            </div>
            <div className="pattern-guide-block">
              <h4 className="pattern-guide-h4">Complexity</h4>
              <div className="pattern-guide-complexity">
                <span><strong>Time</strong> {g.complexity.time}</span>
                <span><strong>Space</strong> {g.complexity.space}</span>
              </div>
            </div>
            <div className="pattern-guide-block pattern-guide-cheat">
              <h4 className="pattern-guide-h4">In one paragraph</h4>
              <p className="pattern-guide-prose">{g.cheatSheet}</p>
            </div>
          </div>
        </details>
      ) : (
        <p className="note">
          Notes on this pattern's variants, edge cases and common mistakes open here once every problem in
          the section is checked off.
        </p>
      )}
    </>
  );
}
