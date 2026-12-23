// Tiny single-pass Python tokenizer for pattern guide code blocks.
// Produces an array of { type, text } tokens. Token types:
//   k = keyword, b = builtin, s = string, c = comment, n = number,
//   d = function def name, t = text (default)
//
// Not a full parser - misses f-strings, multi-line strings, decorators.
// Good enough for the NeetCode-style templates we render.

const KEYWORDS = new Set([
  'def', 'class', 'if', 'else', 'elif', 'for', 'while', 'return', 'import',
  'from', 'as', 'in', 'not', 'and', 'or', 'is', 'True', 'False', 'None',
  'break', 'continue', 'pass', 'lambda', 'try', 'except', 'with', 'yield',
  'finally', 'raise', 'global', 'nonlocal', 'self',
]);

const BUILTINS = new Set([
  'len', 'range', 'enumerate', 'zip', 'map', 'filter', 'print', 'sum',
  'min', 'max', 'abs', 'sorted', 'reversed', 'set', 'dict', 'list', 'tuple',
  'int', 'str', 'float', 'bool', 'isinstance', 'type', 'all', 'any',
  'open', 'input', 'iter', 'next', 'hash', 'repr',
]);

export function tokenizePython(src) {
  const tokens = [];
  const n = src.length;
  let i = 0;

  while (i < n) {
    const c = src[i];

    // Comment: # to end of line
    if (c === '#') {
      let j = src.indexOf('\n', i);
      if (j === -1) j = n;
      tokens.push({ type: 'c', text: src.slice(i, j) });
      i = j;
      continue;
    }

    // String: single or double quoted, single line
    if (c === '"' || c === "'") {
      const q = c;
      let j = i + 1;
      while (j < n && src[j] !== q && src[j] !== '\n') {
        if (src[j] === '\\') j++;
        j++;
      }
      // include closing quote if present
      const end = src[j] === q ? j + 1 : j;
      tokens.push({ type: 's', text: src.slice(i, end) });
      i = end;
      continue;
    }

    // Identifier / keyword / builtin
    if (/[A-Za-z_]/.test(c)) {
      let j = i;
      while (j < n && /[A-Za-z0-9_]/.test(src[j])) j++;
      const word = src.slice(i, j);

      // Check whether this word follows `def ` (becomes function name)
      let isFnDef = false;
      // walk backward over whitespace, see if previous token was `def`
      const last = tokens.length > 0 ? tokens[tokens.length - 1] : null;
      if (last && last.text.trimEnd() === '' && tokens.length >= 2) {
        const prev = tokens[tokens.length - 2];
        if (prev.type === 'k' && prev.text === 'def') isFnDef = true;
      }

      if (KEYWORDS.has(word)) tokens.push({ type: 'k', text: word });
      else if (isFnDef) tokens.push({ type: 'd', text: word });
      else if (BUILTINS.has(word)) tokens.push({ type: 'b', text: word });
      else tokens.push({ type: 't', text: word });

      i = j;
      continue;
    }

    // Number
    if (/[0-9]/.test(c)) {
      let j = i;
      while (j < n && /[0-9.]/.test(src[j])) j++;
      tokens.push({ type: 'n', text: src.slice(i, j) });
      i = j;
      continue;
    }

    // Default: collect a run of whitespace OR a run of punctuation
    if (/\s/.test(c)) {
      let j = i;
      while (j < n && /\s/.test(src[j])) j++;
      tokens.push({ type: 't', text: src.slice(i, j) });
      i = j;
      continue;
    }

    // Single punctuation char
    tokens.push({ type: 't', text: c });
    i++;
  }

  return tokens;
}
