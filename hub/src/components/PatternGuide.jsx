import { patternGuides } from '../data/patternGuides.js';
import { tokenizePython } from '../lib/pyHighlight.js';

// Collapsible pattern guide block. Rendered above each NeetCode section.
// Default closed; the section title + "Read pattern guide" summary is the affordance.
export default function PatternGuide({ sectionId }) {
  const g = patternGuides[sectionId];
  if (!g) return null;
  const tokens = tokenizePython(g.pythonTemplate);

  return (
    <details className="pattern-guide">
      <summary className="pattern-guide-summary">
        <span className="pattern-guide-eyebrow">Pattern guide:</span>
        <span className="pattern-guide-title">{g.pattern}</span>
        <span className="pattern-guide-meta">10 to 20 min</span>
        <span className="pattern-guide-toggle">expand</span>
      </summary>

      <div className="pattern-guide-body">
        <div className="pattern-guide-block">
          <h4 className="pattern-guide-h4">What it is</h4>
          <p className="pattern-guide-prose">{g.definition}</p>
        </div>

        <div className="pattern-guide-block">
          <h4 className="pattern-guide-h4">Signals &mdash; when to reach for it</h4>
          <ul className="pattern-guide-list">
            {g.signals.map((s, i) => <li key={i}>{s}</li>)}
          </ul>
        </div>

        <div className="pattern-guide-block">
          <h4 className="pattern-guide-h4">Python template</h4>
          <pre className="pattern-guide-code"><code>{tokens.map((t, i) => (
            <span key={i} className={`tok-${t.type}`}>{t.text}</span>
          ))}</code></pre>
        </div>

        <div className="pattern-guide-block">
          <h4 className="pattern-guide-h4">Variants</h4>
          <ul className="pattern-guide-list">
            {g.variants.map((v, i) => <li key={i}>{v}</li>)}
          </ul>
        </div>

        <div className="pattern-guide-block">
          <h4 className="pattern-guide-h4">Edge cases &amp; gotchas</h4>
          <ul className="pattern-guide-list">
            {g.edgeCases.map((e, i) => <li key={i}>{e}</li>)}
          </ul>
        </div>

        <div className="pattern-guide-block">
          <h4 className="pattern-guide-h4">Complexity</h4>
          <div className="pattern-guide-complexity">
            <span><strong>Time</strong> {g.complexity.time}</span>
            <span><strong>Space</strong> {g.complexity.space}</span>
          </div>
        </div>

        <div className="pattern-guide-block">
          <h4 className="pattern-guide-h4">Common mistakes</h4>
          <ul className="pattern-guide-list">
            {g.mistakes.map((m, i) => <li key={i}>{m}</li>)}
          </ul>
        </div>

        <div className="pattern-guide-block pattern-guide-cheat">
          <h4 className="pattern-guide-h4">Cheat sheet</h4>
          <p className="pattern-guide-prose">{g.cheatSheet}</p>
        </div>
      </div>
    </details>
  );
}
