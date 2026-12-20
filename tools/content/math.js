'use strict';
const { H, numq, pairs, fmt, frac, gcd, nCr, nPr, fact } = require('../lib');
const r2 = x => Math.round(x * 1e4) / 1e4;

function fracq(ch, d, q, num, den, e) {
  const g = gcd(num, den);
  const correct = frac(num, den);
  const cands = [frac(num + 1, den), frac(num, den + 1), frac(Math.max(den - num, 1), den), frac(num * 2, den), frac(num + 1, den + 1), frac(num, den * 2), frac(num + 2, den), frac(den, num || 1)];
  const w = [];
  for (const c of cands) if (c !== correct && !w.includes(c)) w.push(c);
  return { ch, d, q, c: correct, w: w.slice(0, 3), e };
}

const trigPool = ['0', '1/2', '1/√2', '√3/2', '1', '√3', '1/√3', '2', '2/√3', '√2'];
function tv(d, expr, correct, why) {
  const w = trigPool.filter(x => x !== correct);
  const k = (expr.length * 3 + correct.length) % (w.length - 3);
  return { ch: 'Trigonometry', d, q: `The value of ${expr} is`, c: correct, w: [w[k], w[k + 1], w[k + 3]], e: why || `Standard value: ${expr} = ${correct}.` };
}

const M = {
  apn: (a, d, n) => numq('Sequences and Series', 'Easy', `The ${n}th term of the arithmetic progression with first term ${a} and common difference ${d} is`, a + (n - 1) * d, '', `aₙ = a + (n−1)d = ${a} + ${n - 1}×${d} = ${a + (n - 1) * d}.`),
  aps: (a, d, n) => numq('Sequences and Series', 'Medium', `The sum of the first ${n} terms of the AP ${a}, ${a + d}, ${a + 2 * d}, … is`, n / 2 * (2 * a + (n - 1) * d), '', `S = n/2 [2a + (n−1)d] = ${n}/2 [${2 * a} + ${(n - 1) * d}] = ${n / 2 * (2 * a + (n - 1) * d)}.`),
  gpn: (a, r, n) => numq('Sequences and Series', 'Medium', `The ${n}th term of the GP ${a}, ${a * r}, ${a * r * r}, … is`, a * Math.pow(r, n - 1), '', `aₙ = a rⁿ⁻¹ = ${a}×${r}^${n - 1} = ${a * Math.pow(r, n - 1)}.`),
  gpinf: (a, rn, rd) => numq('Sequences and Series', 'Medium', `The sum to infinity of the GP with first term ${a} and common ratio ${rn}/${rd} is`, a / (1 - rn / rd), '', `S∞ = a/(1−r) = ${a}/(1 − ${rn}/${rd}) = ${a / (1 - rn / rd)}.`),
  sumN: (n) => numq('Sequences and Series', 'Easy', `The sum of the first ${n} natural numbers is`, n * (n + 1) / 2, '', `n(n+1)/2 = ${n}×${n + 1}/2 = ${n * (n + 1) / 2}.`),
  sumSq: (n) => numq('Sequences and Series', 'Medium', `1² + 2² + … + ${n}² equals`, n * (n + 1) * (2 * n + 1) / 6, '', `n(n+1)(2n+1)/6 = ${n * (n + 1) * (2 * n + 1) / 6}.`),
  nPr: (n, r) => numq('Permutations and Combinations', 'Medium', `The value of ${n}P${r} is`, nPr(n, r), '', `${n}P${r} = ${n}!/${n - r}! = ${nPr(n, r)}.`),
  nCr: (n, r) => numq('Permutations and Combinations', 'Medium', `The value of ${n}C${r} is`, nCr(n, r), '', `${n}C${r} = ${n}!/(${r}!×${n - r}!) = ${nCr(n, r)}.`),
  arrange: (w, n, rep) => numq('Permutations and Combinations', 'Hard', `The number of distinct arrangements of the letters of the word ${w} is`, fact(n) / rep, '', `${n}!/${rep === 1 ? '1' : rep} = ${fact(n) / rep}.`),
  binom: (n, k) => numq('Binomial Theorem', 'Medium', `The coefficient of x^${k} in the expansion of (1 + x)^${n} is`, nCr(n, k), '', `Coefficient = ${n}C${k} = ${nCr(n, k)}.`),
  dist: (a, b, c, d) => numq('Coordinate Geometry', 'Easy', `The distance between the points (${a}, ${b}) and (${c}, ${d}) is`, Math.hypot(c - a, d - b), 'units', `d = √[(${c}−${a})² + (${d}−${b})²] = √${(c - a) ** 2 + (d - b) ** 2} = ${Math.hypot(c - a, d - b)}.`),
  mid: (a, b, c, d) => ({ ch: 'Coordinate Geometry', d: 'Easy', q: `The midpoint of the segment joining (${a}, ${b}) and (${c}, ${d}) is`, c: `(${(a + c) / 2}, ${(b + d) / 2})`, w: [`(${(a + c)}, ${(b + d)})`, `(${(c - a) / 2}, ${(d - b) / 2})`, `(${(a + c) / 2}, ${(b + d) / 2 + 1})`], e: `Midpoint = ((${a}+${c})/2, (${b}+${d})/2).` }),
  slope: (a, b, c, d) => fracq('Coordinate Geometry', 'Medium', `The slope of the line through (${a}, ${b}) and (${c}, ${d}) is`, d - b, c - a, `m = (${d}−${b})/(${c}−${a}) = ${frac(d - b, c - a)}.`),
  sect: (a, c, m, n) => numq('Coordinate Geometry', 'Hard', `A point divides the segment from x = ${a} to x = ${c} internally in the ratio ${m}:${n}. Its x-coordinate is`, (m * c + n * a) / (m + n), '', `x = (m x₂ + n x₁)/(m+n) = (${m}×${c} + ${n}×${a})/${m + n} = ${(m * c + n * a) / (m + n)}.`),
  ld: (a, b, c, x, y) => numq('Coordinate Geometry', 'Hard', `The perpendicular distance of (${x}, ${y}) from the line ${a}x + ${b}y ${c < 0 ? '−' : '+'} ${Math.abs(c)} = 0 is`, r2(Math.abs(a * x + b * y + c) / Math.hypot(a, b)), 'units', `d = |ax₁+by₁+c|/√(a²+b²) = ${Math.abs(a * x + b * y + c)}/${Math.hypot(a, b)}.`),
  circ: (g, f, c) => numq('Coordinate Geometry', 'Hard', `The radius of the circle x² + y² ${g < 0 ? '−' : '+'} ${Math.abs(2 * g)}x ${f < 0 ? '−' : '+'} ${Math.abs(2 * f)}y ${c < 0 ? '−' : '+'} ${Math.abs(c)} = 0 is`, Math.sqrt(g * g + f * f - c), 'units', `r = √(g² + f² − c) = √(${g * g} + ${f * f} − ${c}) = ${Math.sqrt(g * g + f * f - c)}.`),
  logq: (b, k) => numq('Logarithms', 'Medium', `The value of log_${b}(${Math.pow(b, k)}) is`, k, '', `${b}^${k} = ${Math.pow(b, k)}, so the logarithm is ${k}.`),
  sets: (a, b, c) => numq('Sets', 'Easy', `If n(A) = ${a}, n(B) = ${b} and n(A ∩ B) = ${c}, then n(A ∪ B) is`, a + b - c, '', `n(A∪B) = n(A) + n(B) − n(A∩B) = ${a}+${b}−${c} = ${a + b - c}.`),
  roots: (b, c) => numq('Quadratic Equations', 'Easy', `The sum of the roots of x² ${b < 0 ? '−' : '+'} ${Math.abs(b)}x + ${c} = 0 is`, -b, '', `Sum = −b/a = ${-b}.`),
  prod: (a, b, c) => numq('Quadratic Equations', 'Medium', `The product of the roots of ${a}x² ${b < 0 ? '−' : '+'} ${Math.abs(b)}x ${c < 0 ? '−' : '+'} ${Math.abs(c)} = 0 is`, c / a, '', `Product = c/a = ${c}/${a} = ${c / a}.`),
  disc: (a, b, c) => numq('Quadratic Equations', 'Medium', `The discriminant of ${a}x² ${b < 0 ? '−' : '+'} ${Math.abs(b)}x ${c < 0 ? '−' : '+'} ${Math.abs(c)} = 0 is`, b * b - 4 * a * c, '', `D = b² − 4ac = ${b * b} − ${4 * a * c} = ${b * b - 4 * a * c}.`),
  minq: (b, c) => numq('Quadratic Equations', 'Hard', `The minimum value of x² ${b < 0 ? '−' : '+'} ${Math.abs(b)}x + ${c} is`, c - b * b / 4, '', `Minimum = c − b²/4a = ${c} − ${b * b / 4} = ${c - b * b / 4}.`),
  lim: (a) => numq('Limits', 'Medium', `The limit of (x² − ${a * a})/(x − ${a}) as x → ${a} is`, 2 * a, '', `(x²−${a * a})/(x−${a}) = x + ${a} → ${2 * a}.`),
  d1: (n, a) => numq('Differentiation', 'Easy', `If f(x) = x^${n}, then f′(${a}) equals`, n * Math.pow(a, n - 1), '', `f′(x) = ${n}x^${n - 1}, so f′(${a}) = ${n * Math.pow(a, n - 1)}.`),
  dp: (a, b, c, x) => numq('Differentiation', 'Medium', `If f(x) = ${a}x³ + ${b}x² + ${c}x, then f′(${x}) is`, 3 * a * x * x + 2 * b * x + c, '', `f′(x) = ${3 * a}x² + ${2 * b}x + ${c}; at x = ${x} it equals ${3 * a * x * x + 2 * b * x + c}.`),
  int1: (n, a) => numq('Integration', 'Medium', `The value of ∫₀^${a} ${n === 1 ? 'x' : 'x^' + n} dx is`, Math.pow(a, n + 1) / (n + 1), '', `[x^${n + 1}/${n + 1}] from 0 to ${a} = ${Math.pow(a, n + 1) / (n + 1)}.`),
  int2: (p, q, a) => numq('Integration', 'Hard', `The value of ∫₀^${a} (${p}x² + ${q}x) dx is`, p * a ** 3 / 3 + q * a * a / 2, '', `= [${p / 3}x³ + ${q / 2}x²] from 0 to ${a} = ${p * a ** 3 / 3 + q * a * a / 2}.`),
  det: (a, b, c, d) => numq('Matrices and Determinants', 'Medium', `The determinant of the matrix [[${a}, ${b}], [${c}, ${d}]] is`, a * d - b * c, '', `|A| = ad − bc = ${a}×${d} − ${b}×${c} = ${a * d - b * c}.`),
  detk: (k, d) => numq('Matrices and Determinants', 'Hard', `A 2×2 matrix A has |A| = ${d}. The value of |${k}A| is`, k * k * d, '', `|kA| = k²|A| for a 2×2 matrix = ${k * k}×${d} = ${k * k * d}.`),
  dot: (a, b) => numq('Vectors', 'Medium', `The dot product of a = (${a.join(', ')}) and b = (${b.join(', ')}) is`, a.reduce((s, x, i) => s + x * b[i], 0), '', `a·b = ${a.map((x, i) => x * b[i]).join(' + ')} = ${a.reduce((s, x, i) => s + x * b[i], 0)}.`),
  mag: (a) => numq('Vectors', 'Easy', `The magnitude of the vector (${a.join(', ')}) is`, Math.sqrt(a.reduce((s, x) => s + x * x, 0)), 'units', `|a| = √(${a.map(x => x * x).join(' + ')}) = ${Math.sqrt(a.reduce((s, x) => s + x * x, 0))}.`),
  dice: (s) => { let c = 0; for (let i = 1; i <= 6; i++) for (let j = 1; j <= 6; j++) if (i + j === s) c++; return fracq('Probability', 'Medium', `Two fair dice are thrown. The probability that the sum is ${s} is`, c, 36, `${c} favourable outcomes out of 36, so P = ${frac(c, 36)}.`); },
  coin: (n, k) => fracq('Probability', 'Hard', `A fair coin is tossed ${n} times. The probability of getting exactly ${k} heads is`, nCr(n, k), Math.pow(2, n), `P = ${n}C${k}/2^${n} = ${nCr(n, k)}/${Math.pow(2, n)}.`),
  cond: (ab, b) => numq('Probability', 'Hard', `If P(A ∩ B) = ${ab} and P(B) = ${b}, then P(A | B) is`, r2(ab / b), '', `P(A|B) = P(A∩B)/P(B) = ${ab}/${b} = ${r2(ab / b)}.`),
  modz: (a, b) => numq('Complex Numbers', 'Easy', `The modulus of the complex number ${a} + ${b}i is`, Math.hypot(a, b), '', `|z| = √(${a}² + ${b}²) = ${Math.hypot(a, b)}.`),
  ipow: (n) => { const r = ((n % 4) + 4) % 4; const v = ['1', 'i', '−1', '−i'][r]; const w = ['1', 'i', '−1', '−i'].filter(x => x !== v); return { ch: 'Complex Numbers', d: 'Medium', q: `The value of i^${n} is`, c: v, w, e: `i⁴ = 1, so i^${n} = i^${r} = ${v}.` }; },
  ecc: (a, b) => { const c = Math.sqrt(a * a - b * b); return fracq('Conic Sections', 'Hard', `The eccentricity of the ellipse x²/${a * a} + y²/${b * b} = 1 is`, c, a, `c = √(a²−b²) = ${c}, e = c/a = ${frac(c, a)}.`); },
  para: (a) => ({ ch: 'Conic Sections', d: 'Medium', q: `The focus of the parabola y² = ${4 * a}x is`, c: `(${a}, 0)`, w: [`(0, ${a})`, `(${4 * a}, 0)`, `(${-a}, 0)`], e: `y² = 4ax with a = ${a}, so the focus is (${a}, 0).` })
};

const c11 = [
  M.apn(3, 4, 10), M.apn(100, -5, 8), M.apn(7, 3, 25), M.aps(2, 3, 10), M.aps(5, 5, 12), M.gpn(2, 3, 5), M.gpn(5, 2, 7), M.gpinf(4, 1, 2), M.gpinf(6, 1, 3), M.sumN(20), M.sumSq(10),
  M.nPr(6, 2), M.nPr(8, 3), M.nCr(10, 3), M.nCr(7, 4), M.nCr(12, 2), M.arrange('LEVEL', 5, 4), M.binom(8, 3),
  M.dist(0, 0, 3, 4), M.dist(1, 2, 4, 6), M.dist(-2, 1, 4, 9), M.mid(2, 4, 8, 10), M.slope(1, 2, 5, 10), M.slope(2, 5, 6, 8), M.sect(2, 10, 3, 1), M.ld(3, 4, -10, 0, 0), M.circ(3, 4, 0), M.circ(1, 2, -4),
  M.logq(2, 6), M.logq(3, 4), M.logq(10, 3), M.sets(20, 15, 5), M.sets(40, 25, 10), M.roots(-7, 12), M.prod(2, -5, 6), M.disc(1, -6, 9), M.minq(-4, 5), M.minq(-6, 13),
  M.lim(3), M.d1(4, 2), M.ipow(7), M.ipow(10), M.modz(3, 4), M.modz(5, 12),
  tv('Easy', 'sin 30°', '1/2'), tv('Easy', 'cos 60°', '1/2'), tv('Easy', 'tan 45°', '1'), tv('Easy', 'sin 60°', '√3/2'), tv('Medium', 'tan 30°', '1/√3'), tv('Medium', 'cos 45°', '1/√2'), tv('Medium', 'sec 60°', '2'), tv('Hard', 'cosec 30°', '2'),
  H('Sets', 'E', 'The number of subsets of a set with 4 elements is', ['16', '8', '4', '12'], '2ⁿ = 2⁴ = 16.'),
  H('Trigonometry', 'M', 'The period of sin 2x is', ['π', '2π', 'π/2', '4π'], 'Period of sin(kx) is 2π/k = π.'),
  H('Trigonometry', 'M', 'sin²θ + cos²θ equals', ['1', '0', '2', 'sin 2θ'], 'Pythagorean identity.'),
  H('Functions', 'M', 'The domain of f(x) = √(x − 2) is', ['x ≥ 2', 'x ≤ 2', 'x > 0', 'all real numbers'], 'The expression under a square root must be non-negative.'),
  H('Quadratic Equations', 'M', 'If the discriminant of a quadratic equation is negative, the roots are', ['complex conjugates', 'real and equal', 'real and distinct', 'rational'], 'Square root of a negative number is imaginary.'),
  H('Coordinate Geometry', 'E', 'The slope of a line parallel to the x-axis is', ['0', '1', '∞ (undefined)', '−1'], 'A horizontal line has zero rise.'),
  H('Permutations and Combinations', 'E', 'The value of 0! is', ['1', '0', 'undefined', '∞'], 'By definition 0! = 1.'),
  H('Limits', 'M', 'The value of lim (x → 0) sin x / x is', ['1', '0', '∞', 'does not exist'], 'A standard limit.')
];

const c12 = [
  M.d1(3, 4), M.d1(5, 1), M.d1(2, 7), M.dp(2, 3, 4, 1), M.dp(2, 5, 2, 2), M.dp(4, 1, 3, 1), M.int1(3, 2), M.int1(2, 3), M.int1(1, 4), M.int2(3, 2, 2), M.int2(6, 4, 1), M.int2(3, 6, 3),
  M.det(3, 2, 1, 4), M.det(5, 3, 2, 4), M.det(2, -1, 4, 3), M.detk(3, 4), M.detk(2, 5),
  M.dot([1, 2, 3], [4, 5, 6]), M.dot([2, 0, -1], [3, 4, 5]), M.dot([1, -2], [3, 6]), M.mag([3, 4]), M.mag([2, 3, 6]), M.mag([1, 2, 2]), M.mag([4, 4, 7]),
  M.dice(7), M.dice(5), M.dice(10), M.coin(3, 2), M.coin(4, 2), M.coin(5, 1), M.cond(0.2, 0.5), M.cond(0.15, 0.6),
  M.modz(8, 15), M.modz(6, 8), M.ipow(15), M.ipow(22), M.para(3), M.para(2), M.ecc(5, 4), M.ecc(13, 12), M.lim(5), M.logq(5, 3),
  fracq('Probability', 'Easy', 'A card is drawn from a well-shuffled deck of 52 cards. The probability that it is a king is', 4, 52, '4 kings in 52 cards: 4/52 = 1/13.'),
  fracq('Probability', 'Easy', 'A card is drawn from a pack of 52 cards. The probability that it is a red card is', 26, 52, '26 red cards: 26/52 = 1/2.'),
  H('Differentiation', 'M', 'The derivative of sin x with respect to x is', ['cos x', '−cos x', 'sin x', '−sin x'], 'd(sin x)/dx = cos x.'),
  H('Differentiation', 'M', 'The derivative of eˣ is', ['eˣ', 'x eˣ⁻¹', 'ln x', '1/x'], 'The exponential function is its own derivative.'),
  H('Integration', 'M', '∫ (1/x) dx equals', ['ln|x| + C', 'x⁻² + C', '1/x² + C', 'eˣ + C'], 'The derivative of ln|x| is 1/x.'),
  H('Integration', 'M', '∫ cos x dx equals', ['sin x + C', '−sin x + C', 'cos x + C', '−cos x + C'], 'd(sin x)/dx = cos x.'),
  H('Matrices and Determinants', 'M', 'If A is a square matrix with |A| = 0, then A is', ['singular (no inverse)', 'invertible', 'an identity matrix', 'orthogonal'], 'A matrix has an inverse only when its determinant is non-zero.'),
  H('Vectors', 'M', 'Two non-zero vectors are perpendicular when their', ['dot product is zero', 'cross product is zero', 'magnitudes are equal', 'sum is zero'], 'a·b = |a||b| cosθ = 0 when θ = 90°.'),
  H('Vectors', 'M', 'The cross product of two parallel vectors is', ['the zero vector', 'a unit vector', 'their dot product', 'undefined'], '|a×b| = |a||b| sinθ = 0 for θ = 0°.'),
  H('Complex Numbers', 'M', 'The conjugate of 3 − 4i is', ['3 + 4i', '−3 + 4i', '−3 − 4i', '4 − 3i'], 'Change the sign of the imaginary part.'),
  H('Probability', 'E', 'The probability of a sure event is', ['1', '0', '0.5', '∞'], 'The sample space itself has probability 1.'),
  H('Probability', 'M', 'If A and B are mutually exclusive events, P(A ∪ B) equals', ['P(A) + P(B)', 'P(A)P(B)', 'P(A) − P(B)', 'P(A|B)'], 'Since P(A ∩ B) = 0.'),
  H('Conic Sections', 'M', 'The eccentricity of a parabola is', ['1', '0', 'less than 1', 'greater than 1'], 'Every parabola has e = 1.')
];

const ioe = [
  M.d1(6, 2), M.d1(4, 3), M.dp(3, 4, 5, 2), M.dp(2, 1, 7, 3), M.int1(4, 2), M.int1(3, 4), M.int2(9, 4, 2), M.int2(12, 6, 1), M.det(7, 2, 5, 3), M.detk(4, 3),
  M.nCr(15, 2), M.nCr(9, 4), M.nPr(7, 4), M.nPr(10, 3), M.arrange('MATHEMATICS', 11, 8), M.arrange('BANANA', 6, 12), M.binom(10, 4), M.binom(9, 2),
  M.apn(-4, 6, 15), M.aps(7, 4, 15), M.gpn(3, 2, 8), M.gpinf(9, 2, 3), M.gpinf(10, 1, 5), M.sumN(50), M.sumSq(12), M.logq(2, 10), M.logq(5, 4), M.logq(7, 3),
  M.dist(2, 3, 14, 8), M.dist(-3, -1, 5, 5), M.mid(-4, 6, 10, -2), M.slope(-1, 4, 5, -2), M.sect(-3, 12, 2, 3), M.ld(3, 4, 12, 1, 1), M.ld(5, 12, -20, 2, 3), M.circ(4, 3, 0), M.circ(2, 3, -12),
  M.lim(7), M.minq(-10, 30), M.minq(-8, 20), M.roots(-9, 20), M.prod(3, -7, 6), M.disc(2, -7, 3),
  M.dot([2, 3, 4], [1, -2, 2]), M.dot([5, -1, 2], [1, 3, 4]), M.mag([6, 2, 3]), M.mag([8, 9, 12]), M.modz(20, 21), M.ipow(33), M.ipow(-3),
  M.dice(9), M.dice(4), M.coin(6, 3), M.coin(4, 1), M.cond(0.3, 0.75), M.ecc(5, 3), M.para(5),
  H('Functions', 'H', 'If f(x) = 2x + 3 and g(x) = x², then (f ∘ g)(2) is', ['11', '49', '14', '7'], 'g(2) = 4, f(4) = 11.'),
  H('Trigonometry', 'H', 'The principal value of sin⁻¹(1/2) is', ['π/6', 'π/3', 'π/4', 'π/2'], 'sin(π/6) = 1/2 and π/6 lies in [−π/2, π/2].'),
  H('Trigonometry', 'M', 'If sin θ = 3/5 and θ is acute, cos θ equals', ['4/5', '3/4', '5/4', '5/3'], 'cos θ = √(1 − 9/25) = 4/5.'),
  H('Differentiation', 'H', 'The derivative of ln(sin x) is', ['cot x', 'tan x', '1/sin x', '−cot x'], 'Chain rule: (1/sin x)·cos x = cot x.'),
  H('Differentiation', 'H', 'The function f(x) = x³ − 3x has a local maximum at x =', ['−1', '1', '0', '3'], 'f′ = 3x² − 3 = 0 gives x = ±1 and f″(−1) = −6 < 0.'),
  H('Integration', 'H', '∫ x eˣ dx equals', ['eˣ(x − 1) + C', 'eˣ(x + 1) + C', 'x eˣ + C', 'x² eˣ/2 + C'], 'Integration by parts: x eˣ − ∫ eˣ dx.'),
  H('Matrices and Determinants', 'H', 'If A is a 3×3 matrix and |A| = 5, then |2A| is', ['40', '10', '20', '25'], '|kA| = kⁿ|A| = 2³ × 5 = 40.'),
  H('Vectors', 'M', 'If |a| = 3, |b| = 4 and a ⟂ b, then |a + b| is', ['5', '7', '1', '25'], '√(9 + 16) = 5.'),
  H('Sets', 'M', 'If A ⊂ B, then A ∪ B equals', ['B', 'A', 'A ∩ B', 'empty set'], 'Every element of A is already in B.'),
  H('Limits', 'H', 'lim (x → ∞) (1 + 1/x)ˣ equals', ['e', '1', '0', '∞'], 'This is the standard definition of e.'),
  H('Sequences and Series', 'M', 'If a, b, c are in AP, then b equals', ['(a + c)/2', '√(ac)', '2ac/(a + c)', 'a + c'], 'The middle term of three AP terms is their arithmetic mean.'),
  H('Probability', 'M', 'If P(A) = 0.4, then P(A′) equals', ['0.6', '0.4', '1.4', '0.2'], 'P(A′) = 1 − P(A).')
];

module.exports = { c11, c12, ioe };
