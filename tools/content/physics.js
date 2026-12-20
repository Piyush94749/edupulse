'use strict';
const { H, numq, pairs, fmt } = require('../lib');

/* ---------- parametric generators (answers computed, not typed) ---------- */
const g = 10;
const P = {
  vel: (u, a, t) => numq('Kinematics', 'Easy', `A body moving at ${u} m/s accelerates uniformly at ${a} m/s² for ${t} s. Its final velocity is`, u + a * t, 'm/s', `v = u + at = ${u} + ${a}×${t} = ${u + a * t} m/s.`),
  dist: (u, a, t) => numq('Kinematics', 'Medium', `A particle starts with speed ${u} m/s and has uniform acceleration ${a} m/s². Distance covered in ${t} s is`, u * t + 0.5 * a * t * t, 'm', `s = ut + ½at² = ${u}×${t} + ½×${a}×${t}² = ${u * t + 0.5 * a * t * t} m.`),
  force: (m, a) => numq('Laws of Motion', 'Easy', `The force needed to give a mass of ${m} kg an acceleration of ${a} m/s² is`, m * a, 'N', `F = ma = ${m}×${a} = ${m * a} N.`),
  ke: (m, v) => numq('Work, Energy and Power', 'Easy', `Kinetic energy of a ${m} kg body moving at ${v} m/s is`, 0.5 * m * v * v, 'J', `KE = ½mv² = ½×${m}×${v}² = ${0.5 * m * v * v} J.`),
  work: (F, d) => numq('Work, Energy and Power', 'Easy', `Work done by a constant force of ${F} N moving a body ${d} m along the force is`, F * d, 'J', `W = Fd = ${F}×${d} = ${F * d} J.`),
  power: (W, t) => numq('Work, Energy and Power', 'Easy', `A machine does ${W} J of work in ${t} s. Its power is`, W / t, 'W', `P = W/t = ${W}/${t} = ${W / t} W.`),
  mom: (m, v) => numq('Laws of Motion', 'Easy', `The linear momentum of a ${m} kg body moving at ${v} m/s is`, m * v, 'kg m/s', `p = mv = ${m}×${v} = ${m * v} kg m/s.`),
  free: (t) => numq('Kinematics', 'Medium', `A stone is dropped from rest. Taking g = 10 m/s², the distance fallen in ${t} s is`, 0.5 * g * t * t, 'm', `h = ½gt² = ½×10×${t}² = ${0.5 * g * t * t} m.`),
  cent: (v, r) => numq('Circular Motion', 'Medium', `A body moves at ${v} m/s on a circle of radius ${r} m. Its centripetal acceleration is`, v * v / r, 'm/s²', `a = v²/r = ${v}²/${r} = ${v * v / r} m/s².`),
  heat: (m, c, dT) => numq('Heat and Thermodynamics', 'Medium', `Heat required to raise the temperature of ${m} kg of a substance (c = ${c} J/kg K) by ${dT} K is`, m * c * dT, 'J', `Q = mcΔT = ${m}×${c}×${dT} = ${m * c * dT} J.`),
  pressure: (F, A) => numq('Properties of Matter', 'Easy', `A force of ${F} N acts normally on an area of ${A} m². The pressure is`, F / A, 'Pa', `P = F/A = ${F}/${A} = ${F / A} Pa.`),
  pe: (m, h) => numq('Work, Energy and Power', 'Easy', `Gravitational potential energy of ${m} kg at height ${h} m (g = 10 m/s²) is`, m * g * h, 'J', `PE = mgh = ${m}×10×${h} = ${m * g * h} J.`),
  spe: (k, x) => numq('Work, Energy and Power', 'Medium', `A spring of constant ${k} N/m is stretched by ${x} m. The energy stored is`, 0.5 * k * x * x, 'J', `E = ½kx² = ½×${k}×${x}² = ${0.5 * k * x * x} J.`),
  torque: (F, r) => numq('Rotational Motion', 'Easy', `The torque of a ${F} N force acting perpendicular to a lever arm of ${r} m is`, F * r, 'N m', `τ = F r = ${F}×${r} = ${F * r} N m.`),
  pend: (l) => { const k = Math.sqrt(l / g); return numq('Oscillations', 'Medium', `Time period of a simple pendulum of length ${l} m (g = 10 m/s²) is`, Math.round(2 * k * 1e6) / 1e6, 'π s', `T = 2π√(l/g) = 2π√(${l}/10) = ${fmt(2 * k)}π s.`); },
  springT: (m, k) => { const x = Math.sqrt(m / k); return numq('Oscillations', 'Medium', `A mass of ${m} kg hangs from a spring of constant ${k} N/m. Its time period of oscillation is`, Math.round(2 * x * 1e6) / 1e6, 'π s', `T = 2π√(m/k) = 2π√(${m}/${k}) = ${fmt(2 * x)}π s.`); },
  latent: (m, L) => numq('Heat and Thermodynamics', 'Medium', `Heat needed to melt ${m} kg of ice at 0 °C (L = ${L} J/kg) is`, m * L, 'J', `Q = mL = ${m}×${L} = ${m * L} J.`),
  boyle: (P1, V1, V2) => numq('Heat and Thermodynamics', 'Medium', `A gas at ${P1} atm occupies ${V1} L. At constant temperature its pressure when the volume becomes ${V2} L is`, P1 * V1 / V2, 'atm', `P₁V₁ = P₂V₂, so P₂ = ${P1}×${V1}/${V2} = ${P1 * V1 / V2} atm.`),
  charles: (V1, T1, T2) => numq('Heat and Thermodynamics', 'Medium', `A gas has volume ${V1} L at ${T1} K. At constant pressure its volume at ${T2} K is`, V1 * T2 / T1, 'L', `V₁/T₁ = V₂/T₂, so V₂ = ${V1}×${T2}/${T1} = ${V1 * T2 / T1} L.`),
  density: (m, V) => numq('Properties of Matter', 'Easy', `A block of mass ${m} kg has volume ${V} m³. Its density is`, m / V, 'kg/m³', `ρ = m/V = ${m}/${V} = ${m / V} kg/m³.`),
  wave: (f, l) => numq('Waves', 'Easy', `A wave of frequency ${f} Hz has wavelength ${l} m. Its speed is`, f * l, 'm/s', `v = fλ = ${f}×${l} = ${f * l} m/s.`),
  impulse: (F, t) => numq('Laws of Motion', 'Easy', `A force of ${F} N acts for ${t} s. The impulse delivered is`, F * t, 'N s', `Impulse = F×Δt = ${F}×${t} = ${F * t} N s.`),
  inel: (m1, u1, m2, u2) => numq('Laws of Motion', 'Hard', `A ${m1} kg body moving at ${u1} m/s collides and sticks to a ${m2} kg body moving at ${u2} m/s in the same direction. The common velocity is`, (m1 * u1 + m2 * u2) / (m1 + m2), 'm/s', `Momentum conservation: v = (${m1}×${u1} + ${m2}×${u2})/(${m1}+${m2}) = ${(m1 * u1 + m2 * u2) / (m1 + m2)} m/s.`),
  vfall: (h) => numq('Work, Energy and Power', 'Medium', `A body falls freely from rest through ${h} m. Using g = 10 m/s², the speed just before it hits the ground is`, Math.sqrt(2 * g * h), 'm/s', `v = √(2gh) = √(2×10×${h}) = ${Math.sqrt(2 * g * h)} m/s.`),
  projR: (u) => numq('Projectile Motion', 'Hard', `A projectile is launched at ${u} m/s at 45° to the horizontal (g = 10 m/s²). Its horizontal range is`, u * u / g, 'm', `R = u² sin2θ / g = ${u}²×1/10 = ${u * u / g} m.`),
  projH: (u) => numq('Projectile Motion', 'Hard', `A ball is projected at ${u} m/s at 30° to the horizontal (g = 10 m/s²). Maximum height reached is`, u * u / 80, 'm', `H = u² sin²θ / 2g = ${u}²×(1/4)/20 = ${u * u / 80} m.`),
  shmV: (A, w) => numq('Oscillations', 'Medium', `A particle executes SHM with amplitude ${A} m and angular frequency ${w} rad/s. Its maximum speed is`, A * w, 'm/s', `v_max = Aω = ${A}×${w} = ${A * w} m/s.`),
  shmA: (w, x) => numq('Oscillations', 'Medium', `In SHM with ω = ${w} rad/s, the magnitude of acceleration at displacement ${x} m is`, w * w * x, 'm/s²', `a = ω²x = ${w}²×${x} = ${w * w * x} m/s².`),
  carnot: (Tc, Th) => numq('Heat and Thermodynamics', 'Hard', `A Carnot engine works between ${Tc} K and ${Th} K. Its efficiency is`, (1 - Tc / Th) * 100, '%', `η = 1 − Tc/Th = 1 − ${Tc}/${Th} = ${(1 - Tc / Th) * 100}%.`),
  ohm: (I, R) => numq('Current Electricity', 'Easy', `A current of ${I} A flows through a ${R} Ω resistor. The potential difference across it is`, I * R, 'V', `V = IR = ${I}×${R} = ${I * R} V.`),
  ser: (a, b, c) => numq('Current Electricity', 'Easy', `Resistors of ${a} Ω, ${b} Ω and ${c} Ω are joined in series. The equivalent resistance is`, a + b + c, 'Ω', `R = ${a}+${b}+${c} = ${a + b + c} Ω.`),
  par: (a, b) => numq('Current Electricity', 'Medium', `Resistors of ${a} Ω and ${b} Ω are connected in parallel. The equivalent resistance is`, a * b / (a + b), 'Ω', `R = ${a}×${b}/(${a}+${b}) = ${a * b / (a + b)} Ω.`),
  pel: (V, R) => numq('Current Electricity', 'Medium', `A heater of resistance ${R} Ω is connected to a ${V} V supply. The power consumed is`, V * V / R, 'W', `P = V²/R = ${V}²/${R} = ${V * V / R} W.`),
  coul: (q1, q2, r) => numq('Electrostatics', 'Hard', `Two point charges of ${q1} µC and ${q2} µC are ${r} m apart in vacuum (k = 9×10⁹ N m²/C²). The force between them is`, Math.round(9e9 * q1 * q2 * 1e-12 / (r * r) * 1e6) / 1e6, 'N', `F = kq₁q₂/r² = 9×10⁹×${q1}×10⁻⁶×${q2}×10⁻⁶/${r}².`),
  cap: (C, V) => numq('Electrostatics', 'Medium', `A ${C} µF capacitor is charged to ${V} V. The energy stored is`, 0.5 * C * V * V / 1000, 'mJ', `U = ½CV² = ½×${C}×10⁻⁶×${V}² J = ${0.5 * C * V * V / 1000} mJ.`),
  kwh: (P, h) => numq('Current Electricity', 'Easy', `Electrical energy used by a ${P} W appliance running for ${h} hours is`, P * h / 1000, 'kWh', `E = P×t = ${P}×${h}/1000 = ${P * h / 1000} kWh.`),
  lens: (u, f) => numq('Optics', 'Medium', `An object is placed ${u} cm from a convex lens of focal length ${f} cm. The image distance is`, u * f / (u - f), 'cm', `1/v = 1/f − 1/u gives v = uf/(u−f) = ${u}×${f}/${u - f} = ${u * f / (u - f)} cm.`),
  lensP: (f) => numq('Optics', 'Easy', `The power of a lens of focal length ${f} cm is`, 100 / f, 'D', `P = 1/f(m) = 100/${f} = ${100 / f} D.`),
  mirror: (R) => numq('Optics', 'Easy', `A concave mirror has radius of curvature ${R} cm. Its focal length is`, R / 2, 'cm', `f = R/2 = ${R}/2 = ${R / 2} cm.`),
  refr: (v8) => numq('Optics', 'Medium', `Light travels at ${v8}×10⁸ m/s in a medium (c = 3×10⁸ m/s). The refractive index of the medium is`, 3 / v8, '', `n = c/v = 3/${v8} = ${3 / v8}.`),
  trans: (Vp, Np, Ns) => numq('Electromagnetic Induction', 'Medium', `A transformer has ${Np} primary turns and ${Ns} secondary turns. With ${Vp} V on the primary, the secondary voltage is`, Vp * Ns / Np, 'V', `Vs/Vp = Ns/Np, so Vs = ${Vp}×${Ns}/${Np} = ${Vp * Ns / Np} V.`),
  half: (N0, T, t, u) => numq('Nuclear Physics', 'Medium', `A sample has ${N0} active nuclei and a half-life of ${T} ${u}. The number remaining after ${t} ${u} is`, N0 / Math.pow(2, t / T), '', `n = t/T = ${t / T} half-lives, so N = ${N0}/2^${t / T} = ${N0 / Math.pow(2, t / T)}.`),
  photon: (l) => numq('Modern Physics', 'Medium', `Energy of a photon of wavelength ${l} nm (use hc = 1240 eV nm) is`, 1240 / l, 'eV', `E = hc/λ = 1240/${l} = ${1240 / l} eV.`),
  pho: (E, phi) => numq('Modern Physics', 'Medium', `Photons of energy ${E} eV fall on a metal of work function ${phi} eV. The maximum kinetic energy of photoelectrons is`, E - phi, 'eV', `KEmax = hf − φ = ${E} − ${phi} = ${E - phi} eV.`),
  BIL: (B, I, L) => numq('Magnetism', 'Medium', `A ${L} m wire carrying ${I} A is placed perpendicular to a magnetic field of ${B} T. The force on it is`, B * I * L, 'N', `F = BIL = ${B}×${I}×${L} = ${B * I * L} N.`),
  emf: (B, l, v) => numq('Electromagnetic Induction', 'Hard', `A ${l} m rod moves at ${v} m/s perpendicular to a ${B} T field. The induced emf is`, B * l * v, 'V', `ε = Blv = ${B}×${l}×${v} = ${B * l * v} V.`),
  cell: (E, R, r) => numq('Current Electricity', 'Medium', `A cell of emf ${E} V and internal resistance ${r} Ω drives a ${R} Ω external resistor. The current is`, E / (R + r), 'A', `I = E/(R+r) = ${E}/(${R}+${r}) = ${E / (R + r)} A.`),
  fringe: (l, D, d) => numq('Optics', 'Hard', `In Young's experiment, λ = ${l} nm, D = ${D} m, d = ${d} mm. The fringe width is`, l * D / d * 1e-3, 'mm', `β = λD/d = ${l}×10⁻⁹×${D}/(${d}×10⁻³) m = ${l * D / d * 1e-3} mm.`),
  efield: (V, d) => numq('Electrostatics', 'Medium', `A potential difference of ${V} V is applied across plates ${d} cm apart. The uniform field between them is`, V / (d / 100), 'V/m', `E = V/d = ${V}/${d / 100} = ${V / (d / 100)} V/m.`),
  massE: (dm) => numq('Nuclear Physics', 'Hard', `A mass defect of ${dm} u is converted to energy (1 u = 931.5 MeV/c²). The energy released is`, dm * 931.5, 'MeV', `E = Δm×931.5 = ${dm}×931.5 = ${fmt(dm * 931.5)} MeV.`)
};

const bohr = (n, v) => numq('Modern Physics', 'Medium', `Energy of the electron in the n = ${n} orbit of hydrogen (Eₙ = −13.6/n² eV) is`, v, 'eV', `Eₙ = −13.6/${n}² = ${v} eV.`, [-13.6, -6.8, -1.51, -0.85, -3.4].filter(x => x !== v).slice(0, 3));

/* ---------- CLASS 11 ---------- */
const c11 = [
  P.vel(5, 2, 6), P.vel(0, 3, 8), P.dist(0, 4, 5), P.dist(10, 2, 3), P.force(5, 4), P.force(1200, 2.5),
  P.ke(2, 10), P.work(50, 6), P.power(1200, 20), P.mom(0.5, 12), P.free(3), P.free(4), P.cent(10, 5),
  P.heat(2, 4200, 10), P.heat(0.5, 900, 40), P.pressure(500, 0.25), P.pe(5, 10), P.spe(200, 0.1), P.torque(20, 0.5),
  P.pend(0.9), P.springT(1, 100), P.latent(2, 334000), P.boyle(2, 6, 4), P.density(540, 0.2), P.wave(500, 0.68), P.impulse(20, 0.5),
  ...pairs('Units and Measurements', 'Easy', k => `The SI unit of ${k} is`, [
    ['force', 'newton (N)'], ['pressure', 'pascal (Pa)'], ['energy', 'joule (J)'], ['power', 'watt (W)'], ['frequency', 'hertz (Hz)'],
    ['impulse', 'N s'], ['torque', 'N m'], ['surface tension', 'N/m'], ['specific heat capacity', 'J/(kg K)'], ['momentum', 'kg m/s']
  ], (k, a) => `The SI unit of ${k} is ${a}.`),
  H('Laws of Motion', 'E', "Newton's first law of motion is also known as the law of", ['inertia', 'momentum', 'action and reaction', 'gravitation'], 'A body continues in its state of rest or uniform motion unless an external force acts; this property is inertia.'),
  H('Units and Measurements', 'M', 'The dimensional formula of force is', ['[M L T⁻²]', '[M L² T⁻²]', '[M L T⁻¹]', '[M L⁻¹ T⁻²]'], 'F = ma, so dimensions are M × L T⁻² = [M L T⁻²].'),
  H('Kinematics', 'M', 'At the highest point of a body thrown vertically upward', ['velocity is zero and acceleration is g downward', 'velocity and acceleration are both zero', 'velocity is zero and acceleration is g upward', 'acceleration is zero but velocity is maximum'], 'Gravity still acts, so acceleration remains g downward even though the velocity is momentarily zero.'),
  H('Work, Energy and Power', 'E', 'The work done by the centripetal force on a body in uniform circular motion is', ['zero', 'positive and maximum', 'negative', 'equal to the kinetic energy'], 'The force is always perpendicular to displacement, so W = Fd cos90° = 0.'),
  H('Units and Measurements', 'E', 'Which of the following is a scalar quantity?', ['Speed', 'Velocity', 'Displacement', 'Acceleration'], 'Speed has magnitude only; the others are vectors.'),
  H('Projectile Motion', 'M', 'For a given speed of projection, the horizontal range of a projectile is maximum when the angle of projection is', ['45°', '30°', '60°', '90°'], 'R = u² sin2θ / g is maximum when sin2θ = 1, i.e. θ = 45°.'),
  H('Rotational Motion', 'M', 'An ice skater spinning with arms outstretched pulls her arms in. Her angular speed', ['increases', 'decreases', 'remains constant', 'becomes zero'], 'Angular momentum Iω is conserved. I decreases, so ω increases.'),
  H('Gravitation', 'M', 'The escape velocity from the surface of the Earth is approximately', ['11.2 km/s', '7.9 km/s', '9.8 km/s', '3 × 10⁵ km/s'], 'v_e = √(2gR) ≈ 11.2 km/s. 7.9 km/s is the orbital velocity near the surface.'),
  H('Heat and Thermodynamics', 'E', 'Heat from the Sun reaches the Earth mainly by', ['radiation', 'conduction', 'convection', 'conduction and convection'], 'Radiation needs no material medium, so it can cross empty space.'),
  H('Properties of Matter', 'M', "Bernoulli's theorem is a statement of conservation of", ['energy', 'momentum', 'mass', 'angular momentum'], "For steady, non-viscous flow, P + ½ρv² + ρgh is constant, an energy statement."),
  H('Oscillations', 'M', 'In simple harmonic motion the acceleration is', ['proportional to displacement and directed towards the mean position', 'constant in magnitude', 'proportional to velocity', 'maximum at the mean position'], 'a = −ω²x: restoring and proportional to displacement.'),
  H('Waves', 'E', 'Sound waves cannot travel through', ['vacuum', 'water', 'steel', 'air'], 'Sound is a mechanical wave and needs a material medium.'),
  H('Heat and Thermodynamics', 'M', 'The first law of thermodynamics is a statement of conservation of', ['energy', 'momentum', 'charge', 'mass'], 'ΔU = Q − W.'),
  H('Properties of Matter', 'M', "Hooke's law is obeyed up to the", ['proportional (elastic) limit', 'breaking point', 'yield point only', 'plastic region'], 'Stress is proportional to strain only up to the proportional limit.'),
  H('Properties of Matter', 'M', 'Small liquid drops are spherical mainly because of', ['surface tension', 'viscosity', 'gravity', 'density'], 'Surface tension minimises surface area for a given volume; a sphere has the least area.'),
  H('Gravitation', 'H', "Kepler's second law (equal areas in equal times) follows from conservation of", ['angular momentum', 'linear momentum', 'energy', 'mass'], 'The central gravitational force exerts no torque about the Sun, so angular momentum is conserved.'),
  H('Properties of Matter', 'H', 'A sphere falling through a viscous fluid reaches terminal velocity when', ['net force on it becomes zero', 'its weight becomes zero', 'viscous force becomes zero', 'buoyant force exceeds weight'], 'Weight = buoyancy + viscous drag, so acceleration is zero.'),
  H('Heat and Thermodynamics', 'M', 'In an isothermal process for an ideal gas', ['the temperature remains constant', 'no heat is exchanged', 'the pressure remains constant', 'the volume remains constant'], 'Isothermal means constant temperature; internal energy of an ideal gas is unchanged.')
];

/* ---------- CLASS 12 ---------- */
const c12 = [
  P.ohm(3, 8), P.ohm(0.5, 40), P.ser(4, 6, 10), P.par(6, 3), P.par(12, 4), P.pel(220, 110), P.pel(12, 6), P.coul(2, 2, 0.2), P.coul(4, 5, 0.6),
  P.cap(100, 10), P.cap(50, 20), P.kwh(100, 10), P.kwh(2000, 3), P.lens(30, 15), P.lens(60, 20), P.lensP(25), P.mirror(40), P.refr(2), P.trans(220, 1000, 50), P.trans(110, 500, 2000),
  P.half(800, 5, 20, 'days'), P.half(640, 3, 12, 'hours'), P.photon(310), P.photon(620), P.BIL(0.5, 4, 0.2), P.emf(0.4, 0.5, 10), P.cell(12, 5, 1), P.efield(500, 2),
  bohr(2, -3.4),
  ...pairs('Modern Physics', 'Easy', k => `Who is credited with ${k}?`, [
    ['the discovery of the electron', 'J. J. Thomson'], ['the nuclear model of the atom', 'Ernest Rutherford'], ['the discovery of the neutron', 'James Chadwick'],
    ['explaining the photoelectric effect', 'Albert Einstein'], ['the idea of matter waves', 'Louis de Broglie'], ['electromagnetic induction', 'Michael Faraday'],
    ['the theory of electromagnetic waves', 'James Clerk Maxwell'], ['the quantised orbits in hydrogen', 'Niels Bohr'], ['the discovery of radioactivity', 'Henri Becquerel']
  ], (k, a) => `${a} is credited with ${k}.`),
  H('Electrostatics', 'E', 'The SI unit of electric charge is', ['coulomb', 'ampere', 'volt', 'farad'], '1 C = 1 A s.'),
  H('Electrostatics', 'M', 'Electric field lines', ['start from positive charges and end on negative charges', 'form closed loops', 'can cross each other', 'start from negative charges'], 'Field lines never intersect and are not closed loops for static charges.'),
  H('Current Electricity', 'M', 'On increasing the temperature, the resistance of a metallic conductor', ['increases', 'decreases', 'stays the same', 'becomes zero'], 'More lattice vibrations increase collisions of electrons.'),
  H('Current Electricity', 'M', 'The resistivity of a wire depends on', ['the material and temperature of the wire', 'its length', 'its cross-sectional area', 'the current through it'], 'Resistivity ρ is a material property (at a given temperature); R = ρL/A depends on size too.'),
  H('Magnetism', 'M', 'The force on a charged particle moving parallel to a uniform magnetic field is', ['zero', 'maximum', 'equal to qvB', 'dependent on mass'], 'F = qvB sinθ, with θ = 0° giving F = 0.'),
  H('Electromagnetic Induction', 'M', "Lenz's law is a consequence of conservation of", ['energy', 'charge', 'momentum', 'mass'], 'The induced current opposes the change causing it, otherwise energy would be created.'),
  H('Alternating Current', 'M', 'The rms value of an alternating current of peak value I₀ is', ['I₀/√2', 'I₀√2', 'I₀/2', '2I₀/π'], 'I_rms = I₀/√2 ≈ 0.707 I₀.'),
  H('Alternating Current', 'H', 'In a series LCR circuit at resonance the impedance is', ['equal to R (minimum)', 'maximum', 'infinite', 'zero'], 'At resonance X_L = X_C so Z = R, the minimum value.'),
  H('Optics', 'M', 'The phenomenon responsible for the blue colour of the sky is', ['scattering', 'diffraction', 'total internal reflection', 'polarisation'], 'Shorter blue wavelengths are scattered much more strongly (Rayleigh scattering).'),
  H('Optics', 'M', 'Total internal reflection occurs when light travels from', ['a denser to a rarer medium at an angle greater than the critical angle', 'a rarer to a denser medium', 'a denser to a rarer medium at any angle', 'air to glass'], 'Both conditions are required: denser to rarer and incidence beyond critical angle.'),
  H('Modern Physics', 'M', 'The minimum frequency of light that can eject electrons from a metal is called the', ['threshold frequency', 'cut-off voltage', 'stopping potential', 'Rydberg frequency'], 'Below threshold frequency no photoemission occurs whatever the intensity.'),
  H('Nuclear Physics', 'M', 'Nuclear fusion is the process of', ['combining light nuclei to form a heavier nucleus', 'splitting a heavy nucleus', 'emission of electrons from a nucleus', 'ionising an atom'], 'The Sun is powered by hydrogen fusion into helium.'),
  H('Nuclear Physics', 'M', 'Which radiation has the highest penetrating power?', ['gamma rays', 'alpha particles', 'beta particles', 'all are equal'], 'Gamma rays are uncharged photons and need thick lead or concrete to stop.'),
  H('Semiconductors', 'M', 'In a p-type semiconductor the majority charge carriers are', ['holes', 'electrons', 'protons', 'neutrons'], 'Trivalent impurities create holes.'),
  H('Semiconductors', 'M', 'A p-n junction diode conducts when it is', ['forward biased', 'reverse biased', 'unbiased', 'connected to a.c. only'], 'Forward bias lowers the barrier so majority carriers cross the junction.')
];

/* ---------- IOE ---------- */
const ioe = [
  P.projR(20), P.projR(30), P.projR(50), P.projH(40), P.projH(60), P.vfall(20), P.vfall(45), P.inel(2, 6, 4, 0), P.inel(3, 8, 1, 0),
  P.shmV(0.1, 20), P.shmA(5, 0.2), P.springT(4, 100), P.pend(1.6), P.carnot(300, 500), P.carnot(450, 600), P.carnot(200, 500), P.charles(2, 300, 450),
  P.fringe(500, 2, 1), P.fringe(600, 1.5, 0.9), P.photon(248), P.pho(5, 2), P.pho(6.5, 4.5), P.massE(0.01), P.half(2000, 10, 30, 'minutes'), P.half(96, 2, 6, 'years'),
  P.coul(1, 1, 0.3), P.coul(3, 6, 0.9), P.emf(0.8, 0.25, 5), P.cell(10, 4, 1), P.par(30, 20), P.lens(24, 8), P.cap(200, 5),
  bohr(1, -13.6),
  ...pairs('Mechanics', 'Medium', k => `Which of the following is the SI unit of ${k}?`, [
    ['magnetic flux', 'weber (Wb)'], ['magnetic flux density', 'tesla (T)'], ['inductance', 'henry (H)'], ['capacitance', 'farad (F)'], ['electric field', 'N/C (V/m)'], ['conductance', 'siemens (S)'], ['luminous intensity', 'candela (cd)']
  ], (k, a) => `${k.charAt(0).toUpperCase() + k.slice(1)} is measured in ${a}.`),
  H('Mechanics', 'H', 'A body is projected with speed u at angle θ. The ratio of maximum height to range is', ['tanθ / 4', 'tanθ / 2', '4 tanθ', 'cotθ / 4'], 'H = u²sin²θ/2g, R = u² 2sinθcosθ/g, so H/R = tanθ/4.'),
  H('Mechanics', 'H', 'The dimensional formula of the gravitational constant G is', ['[M⁻¹ L³ T⁻²]', '[M L³ T⁻²]', '[M⁻¹ L² T⁻²]', '[M⁻¹ L³ T⁻¹]'], 'G = F r²/(m₁m₂) = [MLT⁻²][L²]/[M²] = [M⁻¹L³T⁻²].'),
  H('Mechanics', 'H', 'A satellite orbits very close to the Earth. Its orbital speed is v_o and escape speed is v_e. They are related by', ['v_e = √2 v_o', 'v_e = v_o/√2', 'v_e = 2 v_o', 'v_e = v_o'], 'v_o = √(gR), v_e = √(2gR), so v_e = √2 v_o.'),
  H('Heat and Thermodynamics', 'H', 'The slope of an adiabatic curve compared with an isothermal curve on a P–V diagram is', ['γ times steeper', 'equal', 'γ times smaller', 'zero'], 'Adiabatic slope = −γP/V while isothermal slope = −P/V.'),
  H('Heat and Thermodynamics', 'M', 'The root mean square speed of gas molecules is proportional to', ['√T', 'T', 'T²', '1/T'], 'v_rms = √(3RT/M).'),
  H('Oscillations', 'H', 'The time period of a simple pendulum inside a freely falling lift is', ['infinite', 'zero', 'unchanged', 'half'], 'Effective g is zero, so T = 2π√(l/g) → ∞.'),
  H('Waves', 'M', 'In a stationary wave the distance between two consecutive nodes is', ['λ/2', 'λ', 'λ/4', '2λ'], 'Nodes are separated by half a wavelength.'),
  H('Waves', 'H', 'A closed organ pipe of length L has fundamental frequency proportional to', ['v/4L', 'v/2L', 'v/L', '2v/L'], 'A closed pipe has a node at one end and an antinode at the other: L = λ/4.'),
  H('Electrostatics', 'H', 'Capacitance of a parallel plate capacitor if the plate separation is doubled (area unchanged) becomes', ['half', 'double', 'four times', 'unchanged'], 'C = ε₀A/d, so doubling d halves C.'),
  H('Current Electricity', 'H', 'The Wheatstone bridge is balanced when', ['P/Q = R/S', 'P = Q only', 'P + Q = R + S', 'PQ = RS'], 'No galvanometer current flows when the ratio of resistances in two arms are equal.'),
  H('Magnetism', 'M', 'The magnetic field at the centre of a circular coil of radius r carrying current I (one turn) is', ['μ₀I/2r', 'μ₀I/2πr', 'μ₀I/4πr', 'μ₀I r/2'], 'Biot–Savart law for a circular loop gives B = μ₀I/2r.'),
  H('Electromagnetic Induction', 'H', 'The self-inductance of a coil is increased by', ['inserting a soft iron core', 'reducing the number of turns', 'increasing resistance', 'reducing area'], 'L = μN²A/l; a high-permeability core raises μ.'),
  H('Optics', 'H', 'In Young\'s double slit experiment if the whole apparatus is immersed in water, the fringe width', ['decreases', 'increases', 'remains same', 'becomes zero'], 'Wavelength decreases to λ/μ, so β = λD/d decreases.'),
  H('Optics', 'M', 'The angle of incidence at which reflected light is completely plane polarised is given by', ['tan θ = μ (Brewster\'s law)', 'sin θ = μ', 'cos θ = μ', 'θ = 45° always'], 'Brewster\'s angle: tan θ_B = μ.'),
  H('Modern Physics', 'H', 'The de Broglie wavelength of a particle of momentum p is', ['h/p', 'hp', 'p/h', 'h/p²'], 'λ = h/p.'),
  H('Nuclear Physics', 'M', 'The ratio of the radii of nuclei with mass numbers 8 and 64 is', ['1 : 2', '1 : 8', '1 : 4', '2 : 1'], 'R ∝ A^(1/3), so R₁/R₂ = (8/64)^(1/3) = 1/2.'),
  H('Semiconductors', 'M', 'Which logic gate gives output 1 only when both inputs are 1?', ['AND', 'OR', 'NAND', 'XOR'], 'AND is high only when all inputs are high.')
];

/* ---------- CEE ---------- */
const cee = [
  P.vel(12, 3, 4), P.vel(0, 5, 6), P.dist(5, 2, 4), P.force(8, 3), P.force(0.5, 20), P.ke(4, 5), P.ke(0.2, 30), P.work(40, 5), P.power(900, 30), P.mom(1500, 20),
  P.free(2), P.pe(20, 5), P.density(2700, 0.5), P.pressure(1000, 0.5), P.heat(1, 4200, 5), P.latent(0.5, 2260000), P.wave(1000, 0.34), P.mirror(30), P.lensP(50), P.lensP(20),
  P.ohm(2, 15), P.ser(5, 7, 8), P.par(10, 10), P.kwh(500, 4), P.pel(24, 12), P.trans(230, 100, 10), P.half(400, 1, 3, 'days'), P.photon(124),
  ...pairs('Heat and Thermodynamics', 'Easy', k => `The SI unit of ${k} is`, [
    ['electric current', 'ampere (A)'], ['electric potential', 'volt (V)'], ['electrical resistance', 'ohm (Ω)'], ['heat energy', 'joule (J)'], ['temperature', 'kelvin (K)'], ['power of a lens', 'dioptre (D)'], ['pressure', 'pascal (Pa)']
  ], (k, a) => `${a} is the SI unit of ${k}.`),
  H('Mechanics', 'E', 'Which law explains why passengers fall forward when a moving bus brakes suddenly?', ["Newton's first law (inertia)", "Newton's second law", "Newton's third law", "Law of gravitation"], 'The body tends to remain in motion, which is inertia.'),
  H('Mechanics', 'E', 'The acceleration due to gravity on the Earth\'s surface is about', ['9.8 m/s²', '8.9 m/s²', '1.6 m/s²', '98 m/s²'], 'Standard value g ≈ 9.8 m/s².'),
  H('Mechanics', 'E', 'The rocket works on the principle of conservation of', ['linear momentum', 'energy only', 'charge', 'mass only'], 'Gas ejected backward gives the rocket forward momentum.'),
  H('Mechanics', 'M', 'The SI unit of moment of inertia is', ['kg m²', 'kg m', 'kg m²/s', 'N m'], 'I = Σmr².'),
  H('Mechanics', 'M', 'Two bodies of different masses fall freely in a vacuum from the same height. They reach the ground', ['at the same time', 'earlier for the heavier one', 'earlier for the lighter one', 'with different speeds'], 'Acceleration g is independent of mass.'),
  H('Heat and Thermodynamics', 'E', 'The temperature 0 °C in kelvin is', ['273 K', '0 K', '373 K', '100 K'], 'T(K) = t(°C) + 273.'),
  H('Heat and Thermodynamics', 'M', 'Water has maximum density at', ['4 °C', '0 °C', '100 °C', '−4 °C'], 'Water shows anomalous expansion between 0 °C and 4 °C.'),
  H('Heat and Thermodynamics', 'E', 'A good conductor of heat is', ['copper', 'wood', 'glass', 'rubber'], 'Metals have free electrons which transfer thermal energy rapidly.'),
  H('Waves', 'E', 'Echo is heard when the reflecting surface is at least about how far from the source (speed of sound 340 m/s)?', ['17 m', '5 m', '34 m', '1 m'], 'Sound must return after at least 0.1 s: d = 340×0.1/2 = 17 m.'),
  H('Waves', 'M', 'The human audible range of frequency is', ['20 Hz to 20 000 Hz', '2 Hz to 200 Hz', '200 Hz to 2 000 Hz', '20 kHz to 200 kHz'], 'Below 20 Hz is infrasonic and above 20 kHz is ultrasonic.'),
  H('Optics', 'E', 'The mirror used by a dentist is', ['concave', 'convex', 'plane only', 'cylindrical'], 'A concave mirror gives an enlarged, erect image when the object is close.'),
  H('Optics', 'E', 'The lens used to correct short-sightedness (myopia) is', ['concave', 'convex', 'cylindrical', 'bifocal convex'], 'A concave lens diverges rays so the image falls on the retina.'),
  H('Optics', 'M', 'The speed of light in vacuum is approximately', ['3 × 10⁸ m/s', '3 × 10⁶ m/s', '3 × 10¹⁰ m/s', '3 × 10⁵ m/s'], 'c = 2.998 × 10⁸ m/s.'),
  H('Current Electricity', 'E', 'The device used to measure electric current is', ['ammeter', 'voltmeter', 'galvanometer only', 'wattmeter'], 'An ammeter is connected in series.'),
  H('Current Electricity', 'M', 'The fuse wire should have', ['low melting point and high resistance', 'high melting point', 'zero resistance', 'low resistance and high melting point'], 'It must melt quickly when excessive current flows.'),
  H('Magnetism', 'M', 'The direction of force on a current-carrying conductor in a magnetic field is given by', ["Fleming's left-hand rule", "Fleming's right-hand rule", "Lenz's law", "Ampere's swimming rule"], 'Left-hand rule is for the motor effect.'),
  H('Modern Physics', 'M', 'X-rays were discovered by', ['W. C. Röntgen', 'Marie Curie', 'J. J. Thomson', 'Max Planck'], 'Röntgen discovered X-rays in 1895.')
];

module.exports = { c11, c12, ioe, cee };
