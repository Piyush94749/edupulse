'use strict';
const { H, numq, pairs, fmt } = require('../lib');

const AM = { H: 1, C: 12, N: 14, O: 16, Na: 23, Mg: 24, Al: 27, S: 32, Cl: 35.5, K: 39, Ca: 40, Fe: 56, Cu: 63.5 };
const mm = comp => Object.entries(comp).reduce((s, [el, n]) => s + AM[el] * n, 0);

const C = {
  moles: (m, name, M) => numq('Mole Concept', 'Easy', `Number of moles in ${m} g of ${name} (molar mass ${M} g/mol) is`, m / M, 'mol', `n = m/M = ${m}/${M} = ${m / M} mol.`),
  mass: (n, name, M) => numq('Mole Concept', 'Easy', `Mass of ${n} mol of ${name} (molar mass ${M} g/mol) is`, n * M, 'g', `m = n×M = ${n}×${M} = ${n * M} g.`),
  mw: (name, formula, comp) => numq('Mole Concept', 'Easy', `The molecular mass of ${name} (${formula}) is (H = 1, C = 12, N = 14, O = 16, Na = 23, Al = 27, S = 32, Cl = 35.5, Ca = 40)`, mm(comp), 'u', `Add atomic masses of all atoms in ${formula} to get ${mm(comp)} u.`),
  molar: (n, V) => numq('Solutions', 'Medium', `${n} mol of solute is dissolved in ${V} L of solution. The molarity is`, n / V, 'M', `M = n/V = ${n}/${V} = ${n / V} mol/L.`),
  molarMass: (g, M, mL) => numq('Solutions', 'Medium', `${g} g of NaOH (M = 40 g/mol) is dissolved to make ${mL} mL of solution. Its molarity is`, (g / M) / (mL / 1000), 'M', `n = ${g}/40 = ${g / M} mol; M = ${g / M}/${mL / 1000} = ${(g / M) / (mL / 1000)} M.`),
  dil: (M1, V1, V2) => numq('Solutions', 'Medium', `${V1} mL of ${M1} M solution is diluted to ${V2} mL. The new molarity is`, M1 * V1 / V2, 'M', `M₁V₁ = M₂V₂, so M₂ = ${M1}×${V1}/${V2} = ${M1 * V1 / V2} M.`),
  pH: (n) => numq('Ionic Equilibrium', 'Medium', `The pH of a solution with [H⁺] = 10⁻${n} mol/L is`, n, '', `pH = −log[H⁺] = ${n}.`, [14 - n, n + 1, n - 1 > 0 ? n - 1 : n + 2, 7].filter(x => x !== n)),
  pOH: (n) => numq('Ionic Equilibrium', 'Medium', `A solution has [OH⁻] = 10⁻${n} mol/L at 25 °C. Its pH is`, 14 - n, '', `pOH = ${n}, so pH = 14 − ${n} = ${14 - n}.`, [n, 7, 14 - n + 1, 14 - n - 1].filter(x => x !== 14 - n)),
  stp: (n) => numq('Mole Concept', 'Easy', `Volume occupied by ${n} mol of an ideal gas at STP (22.4 L/mol) is`, n * 22.4, 'L', `V = n×22.4 = ${n}×22.4 = ${fmt(n * 22.4)} L.`),
  mol: (n) => numq('Mole Concept', 'Medium', `The number of molecules in ${n} mol of a substance (N_A = 6.022×10²³) is`, n * 6.022e23, '', `N = n×N_A = ${n}×6.022×10²³.`),
  neut: (Z, A, el) => numq('Atomic Structure', 'Easy', `The number of neutrons in the nuclide ${el} with atomic number ${Z} and mass number ${A} is`, A - Z, '', `Neutrons = A − Z = ${A} − ${Z} = ${A - Z}.`),
  pct: (el, name, part, whole) => numq('Mole Concept', 'Medium', `The mass percentage of ${el} in ${name} is`, part / whole * 100, '%', `% = ${part}/${whole}×100 = ${part / whole * 100}%.`),
  dG: (dH, T, dS) => numq('Thermodynamics', 'Hard', `For a reaction ΔH = ${dH} kJ, ΔS = ${dS} kJ/K at ${T} K. ΔG is`, Math.round((dH - T * dS) * 1e4) / 1e4, 'kJ', `ΔG = ΔH − TΔS = ${dH} − ${T}×(${dS}) = ${Math.round((dH - T * dS) * 1e4) / 1e4} kJ.`, [dH, dH + T * dS, -(dH - T * dS), (dH - T * dS) * 10]),
  E: (cat, an, ct, at) => numq('Electrochemistry', 'Medium', `E° of the cathode is ${cat} V and E° of the anode is ${an} V. The standard cell potential of the ${ct}|${at} cell is`, Math.round((cat - an) * 100) / 100, 'V', `E°cell = E°cathode − E°anode = ${cat} − (${an}) = ${Math.round((cat - an) * 100) / 100} V.`, [cat + an, (cat - an) * 2, Math.abs(an), cat]),
  half1: (k) => numq('Chemical Kinetics', 'Medium', `A first-order reaction has rate constant k = ${k} s⁻¹. Its half-life (0.693/k) is`, Math.round(0.693 / k * 100) / 100, 's', `t½ = 0.693/k = 0.693/${k} = ${Math.round(0.693 / k * 100) / 100} s.`),
  Kc: (C, A, B) => numq('Chemical Equilibrium', 'Hard', `For A + B ⇌ C at equilibrium, [A] = ${A} M, [B] = ${B} M and [C] = ${C} M. Kc is`, Math.round(C / (A * B) * 1e4) / 1e4, '', `Kc = [C]/([A][B]) = ${C}/(${A}×${B}) = ${Math.round(C / (A * B) * 1e4) / 1e4}.`),
  Kc2: (no2, n2o4) => numq('Chemical Equilibrium', 'Hard', `For N₂O₄ ⇌ 2NO₂, equilibrium concentrations are [NO₂] = ${no2} M and [N₂O₄] = ${n2o4} M. Kc is`, Math.round(no2 * no2 / n2o4 * 1e4) / 1e4, '', `Kc = [NO₂]²/[N₂O₄] = ${no2}²/${n2o4} = ${Math.round(no2 * no2 / n2o4 * 1e4) / 1e4}.`),
  buf: (pKa, ratio) => numq('Ionic Equilibrium', 'Hard', `A buffer has pKa = ${pKa} and [salt]/[acid] = ${ratio}. Its pH (Henderson equation) is`, Math.round((pKa + Math.log10(ratio)) * 100) / 100, '', `pH = pKa + log(${ratio}) = ${pKa} + ${Math.log10(ratio)} = ${Math.round((pKa + Math.log10(ratio)) * 100) / 100}.`, [pKa, pKa - 1, pKa + 2, pKa + 0.5].filter(x => Math.abs(x - (pKa + Math.log10(ratio))) > 1e-9)),
  vd: (vd) => numq('Mole Concept', 'Medium', `The vapour density of a gas is ${vd}. Its molar mass is`, vd * 2, 'g/mol', `M = 2 × vapour density = ${vd * 2} g/mol.`),
  normal: (M, nf, name) => numq('Solutions', 'Medium', `Normality of ${M} M ${name} (n-factor ${nf}) is`, M * nf, 'N', `N = n-factor × M = ${nf}×${M} = ${M * nf} N.`),
  molality: (n, kg) => numq('Solutions', 'Medium', `${n} mol of solute is dissolved in ${kg} kg of solvent. The molality is`, n / kg, 'm', `m = moles of solute/kg of solvent = ${n}/${kg} = ${n / kg} mol/kg.`),
  ion: (Z, ch, sym) => numq('Atomic Structure', 'Medium', `The number of electrons in the ion ${sym} (atomic number ${Z}) is`, Z - ch, '', `Electrons = Z − charge = ${Z} − ${ch} = ${Z - ch}.`)
};

const symbols = [['sodium', 'Na'], ['potassium', 'K'], ['iron', 'Fe'], ['copper', 'Cu'], ['silver', 'Ag'], ['gold', 'Au'], ['mercury', 'Hg'], ['lead', 'Pb'], ['tin', 'Sn'], ['tungsten', 'W']];
const shapes = [['CH₄', 'tetrahedral'], ['NH₃', 'trigonal pyramidal'], ['H₂O', 'bent (V-shaped)'], ['BF₃', 'trigonal planar'], ['BeCl₂', 'linear'], ['SF₆', 'octahedral'], ['PCl₅', 'trigonal bipyramidal']];
const common = [['baking soda', 'NaHCO₃'], ['washing soda', 'Na₂CO₃·10H₂O'], ['quicklime', 'CaO'], ['slaked lime', 'Ca(OH)₂'], ['gypsum', 'CaSO₄·2H₂O'], ['marble (limestone)', 'CaCO₃'], ['caustic soda', 'NaOH'], ['blue vitriol', 'CuSO₄·5H₂O'], ['plaster of Paris', 'CaSO₄·½H₂O']];

const c11 = [
  C.moles(88, 'CO₂', 44), C.moles(36, 'H₂O', 18), C.moles(20, 'NaOH', 40), C.mass(0.5, 'H₂SO₄', 98), C.mass(3, 'NH₃', 17),
  C.mw('sulphuric acid', 'H₂SO₄', { H: 2, S: 1, O: 4 }), C.mw('calcium carbonate', 'CaCO₃', { Ca: 1, C: 1, O: 3 }), C.mw('aluminium sulphate', 'Al₂(SO₄)₃', { Al: 2, S: 3, O: 12 }),
  C.molar(0.5, 2), C.molarMass(4, 40, 500), C.dil(2, 100, 500), C.pH(3), C.pOH(4), C.stp(2), C.stp(0.25), C.mol(0.5), C.neut(17, 35, 'Cl'), C.neut(26, 56, 'Fe'),
  C.pct('calcium', 'CaCO₃', 40, 100), C.pct('carbon', 'methane (CH₄)', 12, 16), C.dG(-100, 300, -0.1), C.ion(13, 3, 'Al³⁺'),
  ...pairs('Basic Concepts', 'Easy', k => `The chemical symbol of ${k} is`, symbols, (k, a) => `${k} has symbol ${a} (from its Latin or English name).`),
  ...pairs('Chemical Bonding', 'Medium', k => `According to VSEPR theory, the shape of ${k} is`, shapes, (k, a) => `${k} has a ${a} geometry.`),
  ...pairs('s-block and p-block', 'Easy', k => `The chemical formula of ${k} is`, common, (k, a) => `${k[0].toUpperCase() + k.slice(1)} = ${a}.`),
  H('Basic Concepts', 'E', 'The value of Avogadro\'s number is', ['6.022 × 10²³', '6.022 × 10²²', '3.011 × 10²³', '6.626 × 10⁻³⁴'], 'One mole contains 6.022 × 10²³ particles.'),
  H('Atomic Structure', 'M', 'The quantum number that describes the shape of an orbital is', ['azimuthal quantum number (l)', 'principal quantum number (n)', 'magnetic quantum number (m)', 'spin quantum number (s)'], 'l = 0, 1, 2, 3 correspond to s, p, d, f shapes.'),
  H('Atomic Structure', 'M', 'Maximum number of electrons in the shell with n = 3 is', ['18', '8', '32', '9'], '2n² = 2×9 = 18.'),
  H('Atomic Structure', 'H', 'The electronic configuration of copper (Z = 29) is', ['[Ar] 3d¹⁰ 4s¹', '[Ar] 3d⁹ 4s²', '[Ar] 3d⁸ 4s²4p¹', '[Ar] 4s² 4p⁹'], 'A completely filled d¹⁰ subshell gives extra stability, so one 4s electron shifts to 3d.'),
  H('Atomic Structure', 'M', "Hund's rule states that", ['electrons occupy degenerate orbitals singly with parallel spins before pairing', 'no two electrons have identical four quantum numbers', 'electrons fill the lowest energy orbitals first', 'electrons cannot be located exactly'], "Pauli's principle is the second option; the Aufbau principle is the third."),
  H('Periodic Table', 'E', 'The most electronegative element in the periodic table is', ['fluorine', 'oxygen', 'chlorine', 'nitrogen'], 'Fluorine has electronegativity 4.0 on the Pauling scale.'),
  H('Periodic Table', 'M', 'Across a period from left to right, atomic radius generally', ['decreases', 'increases', 'remains constant', 'first increases then decreases'], 'Increasing nuclear charge pulls the electrons closer.'),
  H('Periodic Table', 'H', 'The first ionisation enthalpy of nitrogen is higher than that of oxygen because', ['nitrogen has a stable half-filled 2p subshell', 'nitrogen is more electronegative', 'oxygen has a smaller nuclear charge', 'oxygen has fewer electrons'], 'Half-filled p³ is extra stable, so removing an electron from N takes more energy.'),
  H('Chemical Bonding', 'M', 'The bond order of O₂ according to molecular orbital theory is', ['2', '1', '3', '2.5'], 'O₂ has 10 bonding and 6 antibonding electrons: (10−6)/2 = 2.'),
  H('Chemical Bonding', 'M', 'Which molecule contains a triple bond?', ['N₂', 'O₂', 'Cl₂', 'H₂'], 'N≡N has bond order 3.'),
  H('Thermodynamics', 'M', 'The standard enthalpy of formation of an element in its standard state is', ['zero', 'positive', 'negative', 'equal to its enthalpy of combustion'], 'By convention ΔH°f of an element in its most stable form is zero.'),
  H('Chemical Equilibrium', 'M', 'For N₂ + 3H₂ ⇌ 2NH₃, increasing the pressure shifts the equilibrium', ['towards ammonia (forward)', 'towards reactants', 'it does not shift', 'to the side with more moles'], 'Pressure favours the side with fewer gas moles (2 versus 4).'),
  H('Redox', 'M', 'The oxidation number of manganese in KMnO₄ is', ['+7', '+4', '+2', '+6'], '+1 + x + 4(−2) = 0 gives x = +7.'),
  H('Organic Chemistry', 'E', 'The IUPAC name of CH₃CH₂CH₂OH is', ['propan-1-ol', 'propan-2-ol', 'propanal', 'propanoic acid'], 'Three carbons with –OH on carbon 1.'),
  H('Organic Chemistry', 'E', 'The functional group of carboxylic acids is', ['–COOH', '–CHO', '–OH', '–CO–'], '–COOH is the carboxyl group.'),
  H('Hydrocarbons', 'E', 'The general formula of alkenes is', ['CₙH₂ₙ', 'CₙH₂ₙ₊₂', 'CₙH₂ₙ₋₂', 'CₙHₙ'], 'Alkenes have one C=C double bond.'),
  H('Hydrocarbons', 'M', "Addition of HBr to propene (Markovnikov's rule) mainly gives", ['2-bromopropane', '1-bromopropane', '1,2-dibromopropane', 'propane'], 'H attaches to the carbon with more hydrogens, Br to the more substituted carbon.'),
  H('Hydrocarbons', 'M', 'The hybridisation of carbon atoms in ethyne (C₂H₂) is', ['sp', 'sp²', 'sp³', 'sp³d'], 'Each C forms a triple bond and one single bond: two regions of electron density.')
];

const c12 = [
  C.molality(2, 4), C.molality(0.5, 0.25), C.molar(3, 1.5), C.molarMass(10, 40, 250), C.dil(5, 20, 100), C.dil(1, 250, 1000), C.pH(5), C.pH(11), C.pOH(2), C.pOH(6),
  C.E(0.34, -0.76, 'Cu²⁺/Cu', 'Zn²⁺/Zn'), C.E(0.80, 0.34, 'Ag⁺/Ag', 'Cu²⁺/Cu'), C.E(-0.44, -0.76, 'Fe²⁺/Fe', 'Zn²⁺/Zn'), C.half1(0.0693), C.half1(0.00693), C.half1(0.0231),
  C.normal(0.5, 2, 'H₂SO₄'), C.normal(0.1, 3, 'H₃PO₄'), C.ion(26, 3, 'Fe³⁺'), C.ion(17, -1, 'Cl⁻'), C.vd(22), C.vd(8), C.mol(2), C.stp(0.5), C.moles(180, 'glucose (C₆H₁₂O₆)', 180), C.mass(0.2, 'NaCl', 58.5),
  ...pairs('Aldehydes and Ketones', 'Medium', k => `The reagent or reaction associated with ${k} is`, [
    ['a silver mirror formed with aldehydes', "Tollens' reagent"], ['a red precipitate of Cu₂O with aldehydes', "Fehling's solution"], ['distinguishing 1°, 2° and 3° alcohols by turbidity', "Lucas reagent"],
    ['reducing C=O to CH₂ using Zn–Hg/HCl', 'Clemmensen reduction'], ['converting an amide into a primary amine with one carbon less', 'Hofmann bromamide reaction'], ['attaching an alkyl group to benzene using AlCl₃', 'Friedel–Crafts alkylation'],
    ['the yellow precipitate formed by methyl ketones with I₂/NaOH', 'iodoform test']
  ], (k, a) => `${a} is associated with ${k}.`),
  ...pairs('Polymers', 'Medium', k => `The polymer obtained from ${k} is`, [
    ['ethene', 'polythene'], ['tetrafluoroethene', 'Teflon'], ['vinyl chloride', 'PVC'], ['caprolactam', 'nylon-6'], ['styrene', 'polystyrene'], ['isoprene', 'natural rubber'], ['hexamethylenediamine and adipic acid', 'nylon-6,6'], ['acrylonitrile', 'orlon (PAN)']
  ], (k, a) => `Addition or condensation polymerisation of ${k} gives ${a}.`),
  H('Solutions', 'M', 'Which colligative property is used to determine the molar mass of polymers and proteins?', ['osmotic pressure', 'boiling point elevation', 'vapour pressure lowering', 'freezing point depression'], 'Osmotic pressure is measurable even for very dilute solutions of large molecules.'),
  H('Electrochemistry', 'M', 'In an electrolytic cell, oxidation takes place at the', ['anode', 'cathode', 'salt bridge', 'both electrodes'], 'Anode always means oxidation.'),
  H('Electrochemistry', 'M', 'The unit of molar conductivity is', ['S cm² mol⁻¹', 'S cm⁻¹', 'S mol', 'ohm cm'], 'Λm = κ×1000/M.'),
  H('Chemical Kinetics', 'M', 'The unit of rate constant for a first-order reaction is', ['s⁻¹', 'mol L⁻¹ s⁻¹', 'L mol⁻¹ s⁻¹', 'mol s'], 'rate = k[A] so k = s⁻¹.'),
  H('Chemical Kinetics', 'M', 'A catalyst increases the rate of reaction by', ['lowering the activation energy', 'increasing the temperature', 'changing ΔH', 'shifting the equilibrium constant'], 'It provides an alternate path with lower Eₐ.'),
  H('d- and f-block', 'M', 'The most common oxidation state of lanthanoids is', ['+3', '+2', '+4', '+1'], 'Lanthanoids mostly form Ln³⁺ ions.'),
  H('d- and f-block', 'M', 'Transition metals show catalytic properties mainly because of', ['variable oxidation states and ability to form complexes', 'low density', 'high melting point', 'metallic lustre'], 'They form intermediates easily.'),
  H('Coordination Compounds', 'M', 'The oxidation state of Co in [Co(NH₃)₆]Cl₃ is', ['+3', '+2', '+6', '0'], 'NH₃ is neutral and there are three Cl⁻ outside, so Co is +3.'),
  H('Coordination Compounds', 'M', 'The coordination number of the central ion in [Fe(CN)₆]⁴⁻ is', ['6', '4', '2', '3'], 'Six cyanide ligands are attached.'),
  H('Haloalkanes', 'H', 'Which reaction mechanism leads to racemisation?', ['SN1', 'SN2', 'E2', 'free radical chain only'], 'The planar carbocation is attacked from both faces.'),
  H('Alcohols and Phenols', 'M', 'Phenol reacts with bromine water to give', ['2,4,6-tribromophenol (white precipitate)', 'bromobenzene', 'o-bromophenol only', 'no reaction'], 'The –OH group strongly activates the ring.'),
  H('Carboxylic Acids', 'M', 'Esters are formed by the reaction of an alcohol with a carboxylic acid; this reaction is called', ['esterification', 'saponification', 'hydrolysis', 'neutralisation'], 'RCOOH + R′OH ⇌ RCOOR′ + H₂O in presence of conc. H₂SO₄.'),
  H('Amines', 'M', 'The most basic amine in aqueous solution among CH₃NH₂, (CH₃)₂NH, (CH₃)₃N and NH₃ is generally', ['(CH₃)₂NH', 'NH₃', '(CH₃)₃N', 'CH₃NH₂ only'], 'Balance of +I effect and solvation makes the secondary amine most basic in water.'),
  H('Biomolecules', 'M', 'Sucrose on hydrolysis gives', ['glucose and fructose', 'glucose and galactose', 'two glucose molecules', 'glucose and ribose'], 'Sucrose = α-D-glucose + β-D-fructose.'),
  H('Biomolecules', 'M', 'The bond linking amino acids in proteins is', ['peptide bond', 'glycosidic bond', 'phosphodiester bond', 'hydrogen bond only'], '–CO–NH– links amino acids.'),
  H('Biomolecules', 'E', 'Which vitamin deficiency causes scurvy?', ['Vitamin C', 'Vitamin A', 'Vitamin D', 'Vitamin K'], 'Ascorbic acid is essential for collagen formation.'),
  H('Polymers', 'M', 'Nylon-6,6 is a', ['condensation polymer', 'addition polymer', 'natural polymer', 'thermosetting polymer only'], 'Formed with the loss of water.')
];

const ioe = [
  C.Kc(0.4, 0.2, 0.1), C.Kc(0.9, 0.3, 0.2), C.Kc2(0.2, 0.1), C.Kc2(0.6, 0.18), C.buf(4.76, 10), C.buf(9.25, 100), C.dG(-40, 400, -0.2), C.dG(50, 300, 0.2), C.dG(-90, 500, -0.04),
  C.E(-0.13, -0.76, 'Pb²⁺/Pb', 'Zn²⁺/Zn'), C.E(0.34, -0.44, 'Cu²⁺/Cu', 'Fe²⁺/Fe'), C.E(0.80, -0.76, 'Ag⁺/Ag', 'Zn²⁺/Zn'), C.half1(0.0462), C.half1(0.0099),
  C.pH(1), C.pH(12), C.pOH(5), C.dil(0.6, 500, 1500), C.molarMass(2, 40, 100), C.moles(11, 'CO₂', 44), C.mass(2.5, 'CH₄', 16), C.mw('glucose', 'C₆H₁₂O₆', { C: 6, H: 12, O: 6 }),
  C.mw('ammonium sulphate', '(NH₄)₂SO₄', { N: 2, H: 8, S: 1, O: 4 }), C.pct('sodium', 'NaOH', 23, 40), C.stp(1.5), C.mol(0.25), C.neut(92, 238, 'U'), C.neut(11, 23, 'Na'), C.vd(14), C.normal(2, 2, 'Ca(OH)₂'), C.molality(1.5, 3),
  ...pairs('Industrial Chemistry', 'Medium', k => `The catalyst used in ${k} is`, [
    ["Haber's process for ammonia", 'finely divided iron'], ['the contact process for sulphuric acid', 'vanadium pentoxide (V₂O₅)'], ["Ostwald's process for nitric acid", 'platinum–rhodium gauze'],
    ['hydrogenation of vegetable oils', 'nickel'], ['Ziegler–Natta polymerisation', 'triethylaluminium and titanium tetrachloride'], ['the Wacker process', 'palladium chloride']
  ], (k, a) => `${a} is used as the catalyst in ${k}.`),
  H('Atomic Structure', 'H', 'The number of radial nodes in a 3p orbital is', ['1', '0', '2', '3'], 'Radial nodes = n − l − 1 = 3 − 1 − 1 = 1.'),
  H('Atomic Structure', 'H', 'The energy of an electron in a hydrogen-like atom is proportional to', ['−Z²/n²', '−Z/n', '−n²/Z²', 'Z n²'], 'Eₙ = −13.6 Z²/n² eV.'),
  H('Periodic Table', 'H', 'Which of the following has the largest ionic radius?', ['S²⁻', 'Cl⁻', 'K⁺', 'Ca²⁺'], 'All are isoelectronic (18 e⁻); the least nuclear charge (S, Z = 16) gives the largest radius.'),
  H('Chemical Bonding', 'H', 'Which of the following species is paramagnetic?', ['O₂', 'N₂', 'F₂', 'CO'], 'O₂ has two unpaired electrons in antibonding π* orbitals.'),
  H('Chemical Bonding', 'H', 'The hybridisation of sulphur in SF₆ is', ['sp³d²', 'sp³d', 'sp³', 'd²sp² only'], 'Six bond pairs, no lone pairs: octahedral sp³d².'),
  H('Thermodynamics', 'M', 'For a spontaneous process at constant T and P', ['ΔG < 0', 'ΔG > 0', 'ΔS_system always > 0', 'ΔH < 0 always'], 'ΔG = ΔH − TΔS < 0 is the criterion.'),
  H('Chemical Equilibrium', 'H', 'For the reaction PCl₅ ⇌ PCl₃ + Cl₂, adding inert gas at constant volume', ['has no effect on the equilibrium', 'shifts it forward', 'shifts it backward', 'changes Kc'], 'Partial pressures of reactants and products remain unchanged.'),
  H('Ionic Equilibrium', 'M', 'The conjugate base of HSO₄⁻ is', ['SO₄²⁻', 'H₂SO₄', 'H₃O⁺', 'OH⁻'], 'Remove a proton from HSO₄⁻.'),
  H('Redox', 'H', 'In the reaction MnO₄⁻ + 8H⁺ + 5e⁻ → Mn²⁺ + 4H₂O, the equivalent weight of KMnO₄ (molar mass M) is', ['M/5', 'M/3', 'M', 'M/7'], 'Five electrons are gained per formula unit in acidic medium.'),
  H('Electrochemistry', 'H', 'The Nernst equation relates the electrode potential to', ['the concentration (activity) of ions', 'the molar mass', 'the pressure only', 'the speed of ions'], 'E = E° − (0.059/n) log Q at 298 K.'),
  H('Organic Chemistry', 'H', 'The IUPAC name of CH₃–CH(CH₃)–CH₂–CH₃ is', ['2-methylbutane', '3-methylbutane', 'isopentene', '2-ethylpropane'], 'Longest chain has 4 carbons; methyl on C-2.'),
  H('Organic Chemistry', 'H', 'Which of the following is aromatic according to Hückel\'s rule?', ['benzene', 'cyclooctatetraene', 'cyclobutadiene', 'cyclohexane'], 'Benzene is planar, cyclic, conjugated with 6 π electrons (4n + 2, n = 1).'),
  H('Organic Chemistry', 'M', 'The number of σ bonds in ethene (C₂H₄) is', ['5', '4', '6', '3'], 'Four C–H and one C–C σ bond; the second C–C bond is π.'),
  H('Organic Chemistry', 'H', 'A compound with a chiral carbon exhibits', ['optical isomerism', 'geometrical isomerism only', 'tautomerism only', 'no isomerism'], 'Four different groups on a carbon give non-superimposable mirror images.'),
  H('Inorganic Chemistry', 'M', 'The gas evolved when zinc reacts with dilute sulphuric acid is', ['hydrogen', 'oxygen', 'sulphur dioxide', 'hydrogen sulphide'], 'Zn + H₂SO₄ → ZnSO₄ + H₂.'),
  H('Inorganic Chemistry', 'M', 'Which of the following oxides is amphoteric?', ['Al₂O₃', 'Na₂O', 'SO₃', 'CaO'], 'Al₂O₃ reacts with both acids and bases.'),
  H('Inorganic Chemistry', 'H', 'The reducing agent in the extraction of iron in a blast furnace is mainly', ['carbon monoxide', 'hydrogen', 'aluminium', 'oxygen'], 'Fe₂O₃ + 3CO → 2Fe + 3CO₂.')
];

const cee = [
  C.moles(54, 'H₂O', 18), C.mass(2, 'O₂', 32), C.mw('carbon dioxide', 'CO₂', { C: 1, O: 2 }), C.mw('ammonia', 'NH₃', { N: 1, H: 3 }), C.stp(1), C.pH(2), C.pH(8), C.pOH(3), C.molar(1, 4), C.dil(1, 200, 400),
  C.neut(8, 16, 'O'), C.neut(20, 40, 'Ca'), C.ion(12, 2, 'Mg²⁺'), C.vd(16), C.pct('carbon', 'ethane (C₂H₆)', 24, 30),
  ...pairs('Basic Chemistry', 'Easy', k => `The chemical symbol of ${k} is`, [['sulphur', 'S'], ['phosphorus', 'P'], ['calcium', 'Ca'], ['magnesium', 'Mg'], ['zinc', 'Zn'], ['helium', 'He'], ['neon', 'Ne'], ['boron', 'B']], (k, a) => `${k} = ${a}.`),
  ...pairs('Acids and Bases', 'Easy', k => `The acid present in ${k} is`, [['lemon', 'citric acid'], ['vinegar', 'acetic acid'], ['tomato', 'oxalic acid'], ['ant sting', 'formic acid'], ['sour milk (curd)', 'lactic acid'], ['tamarind', 'tartaric acid'], ['stomach juice', 'hydrochloric acid'], ['tea', 'tannic acid']], (k, a) => `${k[0].toUpperCase() + k.slice(1)} contains ${a}.`),
  ...pairs('Metals and Alloys', 'Medium', k => `${k} is an alloy of`, [['Brass', 'copper and zinc'], ['Bronze', 'copper and tin'], ['Solder', 'lead and tin'], ['Steel', 'iron and carbon'], ['Duralumin', 'aluminium, copper, magnesium and manganese'], ['Stainless steel', 'iron, chromium and nickel']], (k, a) => `${k} is made from ${a}.`),
  H('Basic Concepts', 'E', 'The atomic number of an element is equal to the number of', ['protons in its nucleus', 'neutrons', 'nucleons', 'valence electrons'], 'Z defines the element.'),
  H('Basic Concepts', 'E', 'A pure substance made of only one kind of atom is a/an', ['element', 'compound', 'mixture', 'solution'], 'Elements cannot be split into simpler substances.'),
  H('Basic Concepts', 'M', 'The charge on an α-particle is', ['+2', '+1', '−1', '0'], 'It is a helium nucleus (2 protons, 2 neutrons).'),
  H('Atomic Structure', 'E', 'Isotopes of an element have the same', ['atomic number', 'mass number', 'number of neutrons', 'physical properties'], 'Same Z, different A.'),
  H('Atomic Structure', 'M', 'The number of valence electrons in chlorine is', ['7', '5', '8', '17'], 'Configuration 2, 8, 7.'),
  H('Periodic Table', 'E', 'The alkali metals belong to group', ['1', '2', '17', '18'], 'Li, Na, K, Rb, Cs, Fr.'),
  H('Periodic Table', 'E', 'The noble gases are placed in group', ['18', '17', '1', '16'], 'They have complete outer shells.'),
  H('Chemical Bonding', 'E', 'Sodium chloride is an example of a/an', ['ionic compound', 'covalent compound', 'metallic compound', 'coordinate compound'], 'Na⁺ and Cl⁻ are held by electrostatic attraction.'),
  H('Chemical Bonding', 'M', 'Water has a high boiling point compared with H₂S because of', ['hydrogen bonding', 'ionic bonding', 'higher molecular mass', 'metallic bonding'], 'Hydrogen bonding between O–H and lone pairs.'),
  H('Acids and Bases', 'E', 'The pH of a neutral solution at 25 °C is', ['7', '0', '14', '1'], 'pH + pOH = 14 and they are equal at neutrality.'),
  H('Acids and Bases', 'M', 'Litmus paper turns red in', ['an acid', 'a base', 'a salt of strong acid and strong base', 'distilled water'], 'Blue litmus turns red in acid.'),
  H('Metals', 'E', 'The most abundant metal in the Earth\'s crust is', ['aluminium', 'iron', 'copper', 'sodium'], 'Aluminium is about 8 % of the crust by mass.'),
  H('Metals', 'M', 'Rusting of iron requires', ['oxygen and moisture', 'oxygen only', 'moisture only', 'nitrogen and moisture'], 'Fe + O₂ + H₂O → hydrated iron(III) oxide.'),
  H('Organic Chemistry', 'E', 'The main constituent of natural gas is', ['methane', 'ethane', 'propane', 'butane'], 'Natural gas is about 90 % methane.'),
  H('Organic Chemistry', 'M', 'LPG is mainly a mixture of', ['propane and butane', 'methane and ethane', 'ethene and propene', 'ethyne and hydrogen'], 'Stored under pressure as a liquid.'),
  H('Environmental Chemistry', 'M', 'The gas mainly responsible for the greenhouse effect is', ['carbon dioxide', 'nitrogen', 'argon', 'oxygen'], 'CO₂ absorbs infrared radiation.'),
  H('Environmental Chemistry', 'M', 'The ozone layer protects the Earth from', ['ultraviolet radiation', 'infrared radiation', 'cosmic rays only', 'visible light'], 'Ozone absorbs harmful UV-B and UV-C.'),
  H('Mole Concept', 'M', 'Which has the greatest number of molecules? (1 g each)', ['H₂', 'O₂', 'N₂', 'CO₂'], 'Lowest molar mass gives most moles: H₂.'),
  H('Mole Concept', 'M', 'At STP one mole of any gas occupies', ['22.4 L', '24 L', '11.2 L', '1 L'], 'Molar volume at 0 °C and 1 atm.')
].filter(Boolean);

module.exports = { c11, c12, ioe, cee };
