/* EDUPULSE question-bank helpers (development-time only; not needed on the hosted site). */
'use strict';

const D = { E: 'Easy', M: 'Medium', H: 'Hard' };

function fmt(n) {
  if (typeof n === 'string') return n;
  let x = Math.round(n * 1e6) / 1e6;
  if (Math.abs(x) >= 1e7 || (Math.abs(x) < 1e-3 && x !== 0)) {
    const e = x.toExponential(3).replace(/\.?0+e/, 'e');
    const [m, ex] = e.split('e');
    return `${m} × 10^${parseInt(ex, 10)}`;
  }
  return String(x);
}
function withUnit(n, unit) {
  const s = fmt(n);
  if (!unit) return s;
  return unit.startsWith('π') || unit.startsWith('%') ? s + unit : s + ' ' + unit;
}

/* H: handwritten question. opts[0] is the correct option. */
function H(ch, d, q, opts, e, extra) {
  return Object.assign({ ch, d: D[d] || d, q, c: opts[0], w: opts.slice(1, 4), e }, extra || {});
}

/* numq: numeric question with automatically generated distractors. */
function numq(ch, d, q, ans, unit, e, wrongs) {
  const isInt = Number.isInteger(ans);
  let cands = wrongs || [ans * 2, ans / 2, ans * 3, ans / 3, ans + 1, ans - 1, ans * 4, ans + 2, ans / 4, ans * 5, ans + 5];
  const seen = new Set([withUnit(ans, unit)]);
  const w = [];
  for (const c of cands) {
    if (c <= 0 && ans > 0) continue;
    if (isInt && !Number.isInteger(c) && !wrongs) continue;
    const s = withUnit(c, unit);
    if (seen.has(s)) continue;
    seen.add(s);
    w.push(s);
    if (w.length === 3) break;
  }
  if (w.length < 3) {
    for (const c of [ans * 6, ans * 7, ans * 1.5, ans * 0.75, ans + 10, ans * 8]) {
      const s = withUnit(c, unit);
      if (!seen.has(s)) { seen.add(s); w.push(s); if (w.length === 3) break; }
    }
  }
  return { ch, d: D[d] || d, q, c: withUnit(ans, unit), w, e };
}

/* strq: question with explicit string options (correct first). */
const strq = H;

/*
 pairs: build one MCQ per [key, answer] row. Distractors are other answers in the same table.
 tmpl(key) returns question text. extra = optional additional distractor strings.
*/
function pairs(ch, d, tmpl, table, expl, extra) {
  const answers = table.map(r => r[1]);
  const uniq = new Set(answers);
  if (uniq.size !== answers.length) throw new Error('Duplicate answers in pair table for ' + ch + ': ' + answers.join(' | '));
  const pool = answers.concat(extra || []);
  return table.map(([k, a], i) => {
    // deterministic distractor choice: seeded shuffle of the other answers
    const others = Array.from(new Set(pool.filter(x => x !== a)));
    const w = shuffle(others, rng(i * 977 + 13 + a.length * 31)).slice(0, 3);
    return { ch, d: D[d] || d, q: tmpl(k, a), c: a, w, e: expl ? expl(k, a) : `${k}: ${a}.` };
  });
}

/* Seeded random */
function rng(seed) {
  let s = seed >>> 0;
  return function () {
    s += 0x6D2B79F5; let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function shuffle(arr, r) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
function gcd(a, b) { return b ? gcd(b, a % b) : Math.abs(a); }
function frac(n, d) { const g = gcd(n, d); n /= g; d /= g; return d === 1 ? String(n) : `${n}/${d}`; }
function nCr(n, r) { let x = 1; for (let i = 1; i <= r; i++) x = x * (n - r + i) / i; return Math.round(x); }
function nPr(n, r) { let x = 1; for (let i = 0; i < r; i++) x *= (n - i); return x; }
function fact(n) { let x = 1; for (let i = 2; i <= n; i++) x *= i; return x; }

module.exports = { D, fmt, withUnit, H, numq, strq, pairs, rng, shuffle, gcd, frac, nCr, nPr, fact };
