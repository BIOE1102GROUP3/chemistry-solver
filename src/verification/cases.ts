/**
 * Verification test cases.
 *
 * Expected values were calculated INDEPENDENTLY of the application code
 * (hand calculation cross-checked with a separate Python script using its own
 * atomic-mass table — see TESTING_REPORT.md). The same cases are executed by
 * `npm test` (Vitest) and live in the browser on the Testing & Verification page.
 */
import { ChemError, molarMass, parseFormula } from '../chem/formula';
import { balanceEquation } from '../chem/balance';
import { solveStoichiometry, convertSingle } from '../chem/stoich';
import { solveLimiting } from '../chem/limiting';
import { percentYield, actualFromPercent, reverseYield, yieldFromReaction } from '../chem/yieldCalc';
import { classifyEquation } from '../chem/classify';
import { predictProducts } from '../chem/predict';
import { countSigFigs, formatSig } from '../chem/numbers';

export type CaseModule =
  | 'Formula & Molar Mass'
  | 'Equation Balancer'
  | 'Stoichiometry'
  | 'Limiting Reagent'
  | 'Yield'
  | 'Reaction Classifier'
  | 'Product Prediction'
  | 'Significant Figures';

export type CaseCategory = 'normal' | 'module-example' | 'boundary' | 'invalid' | 'unsupported';

export interface CaseOutcome {
  actual: string;
  pass: boolean;
}

export interface VerificationCase {
  id: string;
  module: CaseModule;
  category: CaseCategory;
  title: string;
  input: string;
  expected: string;
  notes?: string;
  run: () => CaseOutcome;
}

const close = (a: number, b: number, rel = 1e-3) => Math.abs(a - b) <= rel * Math.max(Math.abs(b), 1e-12);
const plain = (s: string) => s.replace(/\[\[|\]\]|\*\*/g, '');

/** Run a function that is expected to throw a ChemError whose message matches `re`. */
function expectError(fn: () => unknown, re: RegExp): CaseOutcome {
  try {
    const r = fn();
    return { actual: `No error (returned ${JSON.stringify(r)?.slice(0, 60)})`, pass: false };
  } catch (e) {
    if (e instanceof ChemError) return { actual: `Error: ${e.message}`, pass: re.test(e.message) };
    return { actual: `Unexpected ${String(e)}`, pass: false };
  }
}

function coefCase(eq: string, expected: number[]): CaseOutcome {
  const r = balanceEquation(eq);
  const ok = JSON.stringify(r.coefficients) === JSON.stringify(expected) && r.verified;
  return { actual: `${plain(r.balancedText)}  [${r.coefficients.join(', ')}]${r.verified ? ', atoms verified' : ''}`, pass: ok };
}

export const CASES: VerificationCase[] = [
  // ───────────── Formula & molar mass ─────────────
  {
    id: 'MM-01', module: 'Formula & Molar Mass', category: 'normal', title: 'Molar mass of water',
    input: 'H2O', expected: '18.015 g/mol',
    run: () => { const m = molarMass('H2O').molarMass; return { actual: `${m.toFixed(3)} g/mol`, pass: close(m, 18.015, 1e-5) }; },
  },
  {
    id: 'MM-02', module: 'Formula & Molar Mass', category: 'normal', title: 'Parentheses: Al2(SO4)3',
    input: 'Al2(SO4)3', expected: 'Al 2, S 3, O 12; 342.132 g/mol',
    run: () => { const p = parseFormula('Al2(SO4)3'); const m = molarMass('Al2(SO4)3').molarMass; return { actual: `Al ${p.counts.Al}, S ${p.counts.S}, O ${p.counts.O}; ${m.toFixed(3)} g/mol`, pass: p.counts.Al === 2 && p.counts.S === 3 && p.counts.O === 12 && close(m, 342.132, 1e-5) }; },
  },
  {
    id: 'MM-03', module: 'Formula & Molar Mass', category: 'normal', title: 'Hydrate: CuSO4·5H2O',
    input: 'CuSO4·5H2O', expected: 'Cu 1, S 1, O 9, H 10; 249.677 g/mol',
    run: () => { const p = parseFormula('CuSO4·5H2O'); const m = molarMass('CuSO4.5H2O').molarMass; return { actual: `Cu ${p.counts.Cu}, S ${p.counts.S}, O ${p.counts.O}, H ${p.counts.H}; ${m.toFixed(3)} g/mol`, pass: p.counts.O === 9 && p.counts.H === 10 && close(m, 249.677, 1e-5) }; },
  },
  {
    id: 'MM-04', module: 'Formula & Molar Mass', category: 'module-example', title: 'Module 5 molar mass of HBrO3',
    input: 'HBrO3', expected: '128.909 g/mol (module: 128.909)',
    run: () => { const m = molarMass('HBrO3').molarMass; return { actual: `${m.toFixed(3)} g/mol`, pass: close(m, 128.909, 1e-6) }; },
  },
  {
    id: 'MM-05', module: 'Formula & Molar Mass', category: 'normal', title: 'Nested groups and state: (NH4)2SO4(aq)',
    input: '(NH4)2SO4(aq)', expected: 'N 2, H 8, S 1, O 4; state aq',
    run: () => { const p = parseFormula('(NH4)2SO4(aq)'); return { actual: `N ${p.counts.N}, H ${p.counts.H}, S ${p.counts.S}, O ${p.counts.O}; state ${p.state}`, pass: p.counts.N === 2 && p.counts.H === 8 && p.state === 'aq' }; },
  },
  {
    id: 'MM-06', module: 'Formula & Molar Mass', category: 'invalid', title: 'Unknown element symbol',
    input: 'XyO2', expected: 'Error: unknown element',
    run: () => expectError(() => parseFormula('XyO2'), /Unknown element/),
  },
  {
    id: 'MM-07', module: 'Formula & Molar Mass', category: 'invalid', title: 'Lower-case formula',
    input: 'co2', expected: 'Error: must start with a capital letter',
    run: () => expectError(() => parseFormula('co2'), /capital letter/),
  },
  {
    id: 'MM-08', module: 'Formula & Molar Mass', category: 'invalid', title: 'Digit zero typed for letter O (module typo "Mg0")',
    input: 'Mg0', expected: 'Error: subscript 0 not allowed',
    run: () => expectError(() => parseFormula('Mg0'), /Subscript 0/),
  },
  {
    id: 'MM-09', module: 'Formula & Molar Mass', category: 'invalid', title: 'Unbalanced parentheses',
    input: 'Ca(OH2', expected: 'Error: unbalanced brackets',
    run: () => expectError(() => parseFormula('Ca(OH2'), /Unbalanced brackets/),
  },
  {
    id: 'MM-10', module: 'Formula & Molar Mass', category: 'invalid', title: 'Empty formula',
    input: '(empty)', expected: 'Error: formula is empty',
    run: () => expectError(() => parseFormula('   '), /empty/),
  },
  {
    id: 'MM-11', module: 'Formula & Molar Mass', category: 'normal', title: 'Mass → moles: 36.0 g H2O',
    input: '36.0 g H2O → mol', expected: '1.998 mol (36.0 / 18.015 = 1.99833)',
    run: () => { const r = convertSingle('H2O', '36.0', 'g'); return { actual: `${plain(r.answer.value)} (unrounded ${r.value.toFixed(5)})`, pass: close(r.value, 36.0 / 18.015, 1e-6) && r.answer.value.startsWith('2.00') }; },
  },

  // ───────────── Balancer ─────────────
  { id: 'BAL-01', module: 'Equation Balancer', category: 'module-example', title: 'Module: Na + H2O', input: 'Na + H2O -> NaOH + H2', expected: '2Na + 2H2O → 2NaOH + H2', run: () => coefCase('Na + H2O -> NaOH + H2', [2, 2, 2, 1]) },
  { id: 'BAL-02', module: 'Equation Balancer', category: 'module-example', title: 'Module: ethanol combustion', input: 'C2H5OH + O2 -> CO2 + H2O', expected: 'C2H5OH + 3O2 → 2CO2 + 3H2O', run: () => coefCase('C2H5OH + O2 -> CO2 + H2O', [1, 3, 2, 3]) },
  { id: 'BAL-03', module: 'Equation Balancer', category: 'module-example', title: 'Module Example 2: Al + H2SO4', input: 'Al + H2SO4 -> Al2(SO4)3 + H2', expected: '2Al + 3H2SO4 → Al2(SO4)3 + 3H2', run: () => coefCase('Al + H2SO4 -> Al2(SO4)3 + H2', [2, 3, 1, 3]) },
  { id: 'BAL-04', module: 'Equation Balancer', category: 'module-example', title: 'Module Example 3: Cu + HNO3 (redox)', input: 'Cu + HNO3 -> Cu(NO3)2 + NO + H2O', expected: '3Cu + 8HNO3 → 3Cu(NO3)2 + 2NO + 4H2O', run: () => coefCase('Cu + HNO3 -> Cu(NO3)2 + NO + H2O', [3, 8, 3, 2, 4]) },
  { id: 'BAL-05', module: 'Equation Balancer', category: 'module-example', title: 'Module Example 1: Na2CO3 + AgNO3', input: 'Na2CO3 + AgNO3 -> Ag2CO3 + NaNO3', expected: 'Na2CO3 + 2AgNO3 → Ag2CO3 + 2NaNO3', run: () => coefCase('Na2CO3 + AgNO3 -> Ag2CO3 + NaNO3', [1, 2, 1, 2]) },
  { id: 'BAL-06', module: 'Equation Balancer', category: 'module-example', title: 'Module audit: Mg(HCO3)2 decomposition', input: 'Mg(HCO3)2 -> MgO + H2O + CO2', expected: 'Mg(HCO3)2 → MgO + H2O + 2CO2 (module omits the 2)', run: () => coefCase('Mg(HCO3)2 -> MgO + H2O + CO2', [1, 1, 1, 2]) },
  { id: 'BAL-07', module: 'Equation Balancer', category: 'module-example', title: 'Module: toluene + KMnO4', input: 'C7H8 + KMnO4 -> KC7H5O2 + MnO2 + KOH + H2O', expected: 'C7H8 + 2KMnO4 → KC7H5O2 + 2MnO2 + KOH + H2O', run: () => coefCase('C7H8 + KMnO4 -> KC7H5O2 + MnO2 + KOH + H2O', [1, 2, 1, 2, 1, 1]) },
  { id: 'BAL-08', module: 'Equation Balancer', category: 'normal', title: 'Propane combustion', input: 'C3H8 + O2 -> CO2 + H2O', expected: 'C3H8 + 5O2 → 3CO2 + 4H2O', run: () => coefCase('C3H8 + O2 -> CO2 + H2O', [1, 5, 3, 4]) },
  { id: 'BAL-09', module: 'Equation Balancer', category: 'normal', title: 'Hydrate with states', input: 'CuSO4·5H2O(s) -> CuSO4(s) + H2O(g)', expected: 'CuSO4·5H2O → CuSO4 + 5H2O', run: () => coefCase('CuSO4·5H2O(s) -> CuSO4(s) + H2O(g)', [1, 1, 5]) },
  { id: 'BAL-10', module: 'Equation Balancer', category: 'boundary', title: 'Already-balanced input', input: '2H2 + O2 -> 2H2O', expected: 'Recognised as already balanced', run: () => { const r = balanceEquation('2H2 + O2 -> 2H2O'); return { actual: r.wasAlreadyBalanced ? 'Already balanced: yes' : 'Already balanced: no', pass: r.wasAlreadyBalanced }; } },
  { id: 'BAL-11', module: 'Equation Balancer', category: 'boundary', title: 'Conservation of mass check', input: 'Fe + O2 -> Fe2O3', expected: '4Fe + 3O2 → 2Fe2O3; mass in = mass out (319.374 g)', run: () => { const r = balanceEquation('Fe + O2 -> Fe2O3'); return { actual: `${plain(r.balancedText)}; ${r.massLeft.toFixed(3)} g → ${r.massRight.toFixed(3)} g`, pass: close(r.massLeft, r.massRight, 1e-9) && close(r.massLeft, 319.374, 1e-5) }; } },
  { id: 'BAL-12', module: 'Equation Balancer', category: 'boundary', title: 'Unbalanced user coefficients are detected', input: '2Na + H2O -> NaOH + H2', expected: 'Before: not balanced; after: 2,2,2,1', run: () => { const r = balanceEquation('2Na + H2O -> NaOH + H2'); return { actual: `before balanced=${r.wasAlreadyBalanced}; after [${r.coefficients}]`, pass: !r.wasAlreadyBalanced && r.coefficients.join() === '2,2,2,1' }; } },
  { id: 'BAL-13', module: 'Equation Balancer', category: 'invalid', title: 'Element missing on one side', input: 'H2 + O2 -> NaOH', expected: 'Error: cannot be balanced (Na only among products)', run: () => expectError(() => balanceEquation('H2 + O2 -> NaOH'), /cannot be balanced/) },
  { id: 'BAL-14', module: 'Equation Balancer', category: 'invalid', title: 'Impossible equation', input: 'H2O -> H2O2', expected: 'Error: no positive coefficients', run: () => expectError(() => balanceEquation('H2O -> H2O2'), /cannot be balanced|positive/) },
  { id: 'BAL-15', module: 'Equation Balancer', category: 'invalid', title: 'No arrow', input: 'H2 + O2 H2O', expected: 'Error: no reaction arrow', run: () => expectError(() => balanceEquation('H2 + O2 H2O'), /arrow/) },
  { id: 'BAL-16', module: 'Equation Balancer', category: 'invalid', title: 'Non-unique (two reactions combined)', input: 'H2 + O2 -> H2O + H2O2', expected: 'Error: no unique balanced form', run: () => expectError(() => balanceEquation('H2 + O2 -> H2O + H2O2'), /unique/) },
  { id: 'BAL-17', module: 'Equation Balancer', category: 'invalid', title: 'Empty term', input: 'H2 + + O2 -> H2O', expected: 'Error: empty term', run: () => expectError(() => balanceEquation('H2 + + O2 -> H2O'), /Empty term/) },

  // ───────────── Stoichiometry ─────────────
  {
    id: 'ST-01', module: 'Stoichiometry', category: 'module-example', title: 'Module Example 1a: mass of AgNO3 needed',
    input: '2.33 g Na2CO3; Na2CO3 + AgNO3 → Ag2CO3 + NaNO3', expected: '7.47 g AgNO3 (7.46880)',
    run: () => { const r = solveStoichiometry({ equation: 'Na2CO3 + AgNO3 -> Ag2CO3 + NaNO3', givenFormula: 'Na2CO3', givenAmount: '2.33', givenUnit: 'g', targetFormula: 'AgNO3', targetUnit: 'g' }); return { actual: `${plain(r.answer.value)} (${r.result.toFixed(5)})`, pass: close(r.result, 7.46880, 1e-5) && r.answer.value.startsWith('7.47') }; },
  },
  {
    id: 'ST-02', module: 'Stoichiometry', category: 'module-example', title: 'Module Example 1b: mass of Ag2CO3 formed',
    input: '2.33 g Na2CO3', expected: '6.06 g Ag2CO3 (6.06185)',
    run: () => { const r = solveStoichiometry({ equation: 'Na2CO3 + AgNO3 -> Ag2CO3 + NaNO3', givenFormula: 'Na2CO3', givenAmount: '2.33', givenUnit: 'g', targetFormula: 'Ag2CO3', targetUnit: 'g' }); return { actual: `${plain(r.answer.value)} (${r.result.toFixed(5)})`, pass: close(r.result, 6.06185, 1e-5) && r.answer.value.startsWith('6.06') }; },
  },
  {
    id: 'ST-03', module: 'Stoichiometry', category: 'module-example', title: 'Module Example 2: Al2(SO4)3 from 12.5 g Al',
    input: '12.5 g Al; Al + H2SO4 → Al2(SO4)3 + H2', expected: '79.3 g (79.2501). Module shows 79.2 g using rounded molar masses 27 and 342',
    notes: 'Module’s written factor “1 mol Al2(SO4)3 / 1 mol Al” is a typo; correct ratio is 1/2.',
    run: () => { const r = solveStoichiometry({ equation: 'Al + H2SO4 -> Al2(SO4)3 + H2', givenFormula: 'Al', givenAmount: '12.5', givenUnit: 'g', targetFormula: 'Al2(SO4)3', targetUnit: 'g' }); return { actual: `${plain(r.answer.value)} (${r.result.toFixed(4)})`, pass: close(r.result, 79.2501, 1e-5) && r.answer.value.startsWith('79.3') }; },
  },
  {
    id: 'ST-04', module: 'Stoichiometry', category: 'module-example', title: 'Module Example 3: Cu(NO3)2 from 5.25 mol Cu (mole-to-mass)',
    input: '5.25 mol Cu; 3Cu + 8HNO3 → …', expected: '985 g (984.659). Module: 987 g using M = 188 g/mol',
    run: () => { const r = solveStoichiometry({ equation: 'Cu + HNO3 -> Cu(NO3)2 + NO + H2O', givenFormula: 'Cu', givenAmount: '5.25', givenUnit: 'mol', targetFormula: 'Cu(NO3)2', targetUnit: 'g' }); return { actual: `${plain(r.answer.value)} (${r.result.toFixed(3)})`, pass: close(r.result, 984.6585, 1e-6) && r.answer.value.startsWith('985') }; },
  },
  {
    id: 'ST-05', module: 'Stoichiometry', category: 'normal', title: 'Mole-to-mole: O2 for 3.00 mol C3H8',
    input: '3.00 mol C3H8 → mol O2', expected: '15.0 mol O2',
    run: () => { const r = solveStoichiometry({ equation: 'C3H8 + O2 -> CO2 + H2O', givenFormula: 'C3H8', givenAmount: '3.00', givenUnit: 'mol', targetFormula: 'O2', targetUnit: 'mol' }); return { actual: plain(r.answer.value), pass: close(r.result, 15) && r.answer.value.startsWith('15.0 ') }; },
  },
  {
    id: 'ST-06', module: 'Stoichiometry', category: 'normal', title: 'Mass-to-mole: 10.0 g Fe → mol Cu',
    input: 'Fe + CuSO4 → FeSO4 + Cu', expected: '0.179 mol Cu (0.179067)',
    run: () => { const r = solveStoichiometry({ equation: 'Fe + CuSO4 -> FeSO4 + Cu', givenFormula: 'Fe', givenAmount: '10.0', givenUnit: 'g', targetFormula: 'Cu', targetUnit: 'mol' }); return { actual: `${plain(r.answer.value)} (${r.result.toFixed(6)})`, pass: close(r.result, 10 / 55.845, 1e-6) && r.answer.value.startsWith('0.179') }; },
  },
  {
    id: 'ST-07', module: 'Stoichiometry', category: 'boundary', title: 'Very small amount (scientific notation)',
    input: '1.0e-6 g H2 → g H2O', expected: '8.9 × 10⁻⁶ g H2O (8.9360e-6)',
    run: () => { const r = solveStoichiometry({ equation: 'H2 + O2 -> H2O', givenFormula: 'H2', givenAmount: '1.0e-6', givenUnit: 'g', targetFormula: 'H2O', targetUnit: 'g' }); return { actual: `${plain(r.answer.value)} (${r.result.toExponential(4)})`, pass: close(r.result, (1e-6 / 2.016) * 18.015, 1e-6) && r.answer.value.includes('8.9') }; },
  },
  {
    id: 'ST-08', module: 'Stoichiometry', category: 'invalid', title: 'Negative mass rejected',
    input: '-5 g Al', expected: 'Error: cannot be negative',
    run: () => expectError(() => solveStoichiometry({ equation: 'Al + O2 -> Al2O3', givenFormula: 'Al', givenAmount: '-5', givenUnit: 'g', targetFormula: 'Al2O3', targetUnit: 'g' }), /negative/),
  },
  {
    id: 'ST-09', module: 'Stoichiometry', category: 'invalid', title: 'Zero amount rejected',
    input: '0 g Al', expected: 'Error: must be greater than zero',
    run: () => expectError(() => solveStoichiometry({ equation: 'Al + O2 -> Al2O3', givenFormula: 'Al', givenAmount: '0', givenUnit: 'g', targetFormula: 'Al2O3', targetUnit: 'g' }), /greater than zero/),
  },
  {
    id: 'ST-10', module: 'Stoichiometry', category: 'invalid', title: 'Missing amount',
    input: '(blank) g Al', expected: 'Error: is required',
    run: () => expectError(() => solveStoichiometry({ equation: 'Al + O2 -> Al2O3', givenFormula: 'Al', givenAmount: '', givenUnit: 'g', targetFormula: 'Al2O3', targetUnit: 'g' }), /required/),
  },
  {
    id: 'ST-11', module: 'Stoichiometry', category: 'invalid', title: 'Non-numeric amount',
    input: '"abc" g Al', expected: 'Error: must be a number',
    run: () => expectError(() => solveStoichiometry({ equation: 'Al + O2 -> Al2O3', givenFormula: 'Al', givenAmount: 'abc', givenUnit: 'g', targetFormula: 'Al2O3', targetUnit: 'g' }), /must be a number/),
  },
  {
    id: 'ST-12', module: 'Stoichiometry', category: 'invalid', title: 'Substance not in equation',
    input: 'given NaCl for Al + O2 → Al2O3', expected: 'Error: not in the equation',
    run: () => expectError(() => solveStoichiometry({ equation: 'Al + O2 -> Al2O3', givenFormula: 'NaCl', givenAmount: '5', givenUnit: 'g', targetFormula: 'Al2O3', targetUnit: 'g' }), /not in the equation/),
  },

  // ───────────── Limiting reagent ─────────────
  {
    id: 'LR-01', module: 'Limiting Reagent', category: 'module-example', title: 'Module: N2 + 3H2 → 2NH3, 2.0 mol N2 + 4.0 mol H2',
    input: '2.0 mol N2, 4.0 mol H2', expected: 'H2 limiting; NH3 = 2.67 mol (2.6667); N2 excess 0.67 mol',
    run: () => { const r = solveLimiting({ equation: 'N2 + H2 -> NH3', amounts: [{ formula: 'N2', amount: '2.0', unit: 'mol' }, { formula: 'H2', amount: '4.0', unit: 'mol' }], productFormula: 'NH3', productUnit: 'mol' }); const ex = r.excess[0]; return { actual: `limiting ${r.limiting.map((l) => l.ref.formula)}; NH3 ${r.theoreticalMol.toFixed(4)} mol; N2 left ${ex.remaining.toFixed(4)}`, pass: r.limiting[0].ref.formula === 'H2' && close(r.theoreticalMol, 8 / 3, 1e-9) && close(ex.remaining, 2 - 4 / 3, 1e-9) }; },
  },
  {
    id: 'LR-02', module: 'Limiting Reagent', category: 'module-example', title: 'Module: H2 + O2 → H2O, 5.0 mol H2 + 2.0 mol O2',
    input: '5.0 mol H2, 2.0 mol O2', expected: 'O2 limiting; 4.0 mol H2O; 1.0 mol H2 left',
    run: () => { const r = solveLimiting({ equation: 'H2 + O2 -> H2O', amounts: [{ formula: 'H2', amount: '5.0', unit: 'mol' }, { formula: 'O2', amount: '2.0', unit: 'mol' }], productFormula: 'H2O', productUnit: 'mol' }); return { actual: `limiting ${r.limiting[0].ref.formula}; H2O ${r.theoreticalMol} mol; H2 left ${r.excess[0].remaining}`, pass: r.limiting[0].ref.formula === 'O2' && close(r.theoreticalMol, 4) && close(r.excess[0].remaining, 1) }; },
  },
  {
    id: 'LR-03', module: 'Limiting Reagent', category: 'normal', title: 'Grams input: 10.0 g H2 + 50.0 g N2',
    input: '10.0 g H2, 50.0 g N2 → g NH3', expected: 'H2 limiting; 56.3 g NH3 (56.3194); 0.131 mol N2 left',
    run: () => { const r = solveLimiting({ equation: 'N2 + H2 -> NH3', amounts: [{ formula: 'N2', amount: '50.0', unit: 'g' }, { formula: 'H2', amount: '10.0', unit: 'g' }], productFormula: 'NH3', productUnit: 'g' }); return { actual: `limiting ${r.limiting[0].ref.formula}; ${r.theoreticalMass.toFixed(4)} g NH3; N2 left ${r.excess[0].remaining.toFixed(4)} mol`, pass: r.limiting[0].ref.formula === 'H2' && close(r.theoreticalMass, 56.3194, 1e-5) && close(r.excess[0].remaining, 0.1314, 1e-3) }; },
  },
  {
    id: 'LR-04', module: 'Limiting Reagent', category: 'boundary', title: 'Exact stoichiometric mixture',
    input: '1.0 mol N2, 3.0 mol H2', expected: 'No excess reagent; 2.0 mol NH3',
    run: () => { const r = solveLimiting({ equation: 'N2 + H2 -> NH3', amounts: [{ formula: 'N2', amount: '1.0', unit: 'mol' }, { formula: 'H2', amount: '3.0', unit: 'mol' }], productFormula: 'NH3', productUnit: 'mol' }); return { actual: `stoichiometric=${r.stoichiometricMixture}; NH3 ${r.theoreticalMol} mol`, pass: r.stoichiometricMixture && close(r.theoreticalMol, 2) }; },
  },
  {
    id: 'LR-05', module: 'Limiting Reagent', category: 'invalid', title: 'Missing reactant amount',
    input: 'N2 = 2.0 mol, H2 = (blank)', expected: 'Error: amount of H2 is required',
    run: () => expectError(() => solveLimiting({ equation: 'N2 + H2 -> NH3', amounts: [{ formula: 'N2', amount: '2.0', unit: 'mol' }, { formula: 'H2', amount: '', unit: 'mol' }], productFormula: 'NH3', productUnit: 'mol' }), /required/),
  },
  {
    id: 'LR-06', module: 'Limiting Reagent', category: 'invalid', title: 'Single-reactant equation',
    input: 'KClO3 → KCl + O2', expected: 'Error: needs at least two reactants',
    run: () => expectError(() => solveLimiting({ equation: 'KClO3 -> KCl + O2', amounts: [{ formula: 'KClO3', amount: '1', unit: 'mol' }], productFormula: 'O2', productUnit: 'mol' }), /two reactants/),
  },
  {
    id: 'LR-07', module: 'Limiting Reagent', category: 'invalid', title: 'Negative quantity',
    input: 'N2 = -1 mol', expected: 'Error: cannot be negative',
    run: () => expectError(() => solveLimiting({ equation: 'N2 + H2 -> NH3', amounts: [{ formula: 'N2', amount: '-1', unit: 'mol' }, { formula: 'H2', amount: '3', unit: 'mol' }], productFormula: 'NH3', productUnit: 'mol' }), /negative/),
  },

  // ───────────── Yield ─────────────
  {
    id: 'YD-01', module: 'Yield', category: 'module-example', title: 'Module: 42.5 g actual / 50.0 g theoretical',
    input: 'actual 42.5 g, theoretical 50.0 g', expected: '85.0%',
    run: () => { const r = percentYield('42.5', '50.0', 'g'); return { actual: r.answers[0].value, pass: close(r.percent!, 85) && r.answers[0].value === '85.0%' }; },
  },
  {
    id: 'YD-02', module: 'Yield', category: 'module-example', title: 'Module: 8.5 g / 10.0 g',
    input: 'actual 8.5 g, theoretical 10.0 g', expected: '85% (2 s.f.)',
    run: () => { const r = percentYield('8.5', '10.0', 'g'); return { actual: r.answers[0].value, pass: r.answers[0].value === '85%' }; },
  },
  {
    id: 'YD-03', module: 'Yield', category: 'module-example', title: 'Module problem 1: 20.0 g HBrO3 → Br2, 47.3 g actual',
    input: 'HBrO3 + 5HBr → 3H2O + 3Br2', expected: 'Theoretical 74.4 g Br2 (74.3818); 63.6% (63.5908)',
    run: () => { const r = yieldFromReaction({ equation: 'HBrO3 + HBr -> H2O + Br2', reactantFormula: 'HBrO3', reactantAmount: '20.0', reactantUnit: 'g', productFormula: 'Br2', actual: '47.3' }); return { actual: `${r.theoretical!.toFixed(4)} g; ${r.percent!.toFixed(4)}%`, pass: close(r.theoretical!, 74.3818, 1e-5) && close(r.percent!, 63.5908, 1e-5) }; },
  },
  {
    id: 'YD-04', module: 'Yield', category: 'module-example', title: 'Module problem 6a/b: toluene → KC7H5O2, 70.0%',
    input: '8.60 g C7H8; 70.0%', expected: 'Theoretical 15.0 g (14.9535); actual 10.5 g (10.4675)',
    run: () => { const t = yieldFromReaction({ equation: 'C7H8 + KMnO4 -> KC7H5O2 + MnO2 + KOH + H2O', reactantFormula: 'C7H8', reactantAmount: '8.60', reactantUnit: 'g', productFormula: 'KC7H5O2' }); const a = actualFromPercent(String(t.theoretical), '70.0', 'g'); return { actual: `${t.theoretical!.toFixed(4)} g; actual ${a.actual!.toFixed(4)} g`, pass: close(t.theoretical!, 14.9535, 1e-5) && close(a.actual!, 10.4675, 1e-5) }; },
  },
  {
    id: 'YD-05', module: 'Yield', category: 'module-example', title: 'Module problem 6c: C7H8 needed for 13.4 g at 60.0%',
    input: '13.4 g KC7H5O2 actual, 60.0%', expected: 'Theoretical 22.3 g (22.3333); 12.8 g C7H8 (12.8442)',
    run: () => { const r = reverseYield({ actual: '13.4', percent: '60.0', equation: 'C7H8 + KMnO4 -> KC7H5O2 + MnO2 + KOH + H2O', productFormula: 'KC7H5O2', reactantFormula: 'C7H8' }); return { actual: `${r.theoretical!.toFixed(4)} g; ${r.reactantNeeded!.toFixed(4)} g C7H8`, pass: close(r.theoretical!, 22.3333, 1e-5) && close(r.reactantNeeded!, 12.8442, 1e-5) }; },
  },
  {
    id: 'YD-06', module: 'Yield', category: 'boundary', title: 'Yield above 100% is flagged',
    input: 'actual 55.0 g, theoretical 50.0 g', expected: '110% with warning',
    run: () => { const r = percentYield('55.0', '50.0', 'g'); return { actual: `${r.answers[0].value}; warnings: ${r.warnings.length}`, pass: close(r.percent!, 110) && r.warnings.length === 1 }; },
  },
  {
    id: 'YD-07', module: 'Yield', category: 'boundary', title: 'Zero actual yield allowed',
    input: 'actual 0 g, theoretical 50.0 g', expected: '0%',
    run: () => { const r = percentYield('0', '50.0', 'g'); return { actual: r.answers[0].value, pass: r.percent === 0 }; },
  },
  {
    id: 'YD-08', module: 'Yield', category: 'invalid', title: 'Theoretical yield of zero (division by zero)',
    input: 'actual 5 g, theoretical 0 g', expected: 'Error: must be greater than zero',
    run: () => expectError(() => percentYield('5', '0', 'g'), /greater than zero/),
  },
  {
    id: 'YD-09', module: 'Yield', category: 'invalid', title: 'Negative actual yield',
    input: 'actual -3 g', expected: 'Error: cannot be negative',
    run: () => expectError(() => percentYield('-3', '50', 'g'), /negative/),
  },

  // ───────────── Classifier ─────────────
  ...([
    ['CL-01', '2KClO3 -> 2KCl + 3O2', 'decomposition', 'module-example', 'Module quiz A'],
    ['CL-02', 'N2 + 3H2 -> 2NH3', 'synthesis', 'module-example', 'Module quiz B'],
    ['CL-03', 'Fe + CuSO4 -> FeSO4 + Cu', 'single-displacement', 'module-example', 'Module quiz C'],
    ['CL-04', 'C3H8 + 5O2 -> 3CO2 + 4H2O', 'combustion', 'module-example', 'Module quiz D'],
    ['CL-05', 'HCl + NaOH -> NaCl + H2O', 'neutralization', 'module-example', 'Acid + base'],
    ['CL-06', 'AgNO3 + HCl -> AgCl + HNO3', 'double-displacement', 'module-example', 'Metathesis (precipitate)'],
    ['CL-07', 'CaCO3 + 2HCl -> CaCl2 + H2O + CO2', 'double-displacement', 'module-example', 'Carbonate + acid'],
    ['CL-08', 'CaO + H2O -> Ca(OH)2', 'synthesis', 'module-example', 'Metal oxide + water'],
    ['CL-09', 'CaO + 2HCl -> CaCl2 + H2O', 'neutralization', 'module-example', 'Metal oxide + acid'],
    ['CL-10', 'SO2 + 2NaOH -> Na2SO3 + H2O', 'neutralization', 'module-example', 'Nonmetal oxide + base'],
    ['CL-11', 'NH3 + HCl -> NH4Cl', 'neutralization', 'module-example', 'Ammonia + acid'],
    ['CL-12', 'Cl2 + 2NaBr -> 2NaCl + Br2', 'single-displacement', 'module-example', 'Halogen displacement'],
    ['CL-13', 'CuSO4·5H2O -> CuSO4 + 5H2O', 'decomposition', 'module-example', 'Hydrate'],
    ['CL-14', 'C2H4 + O2 -> CO + H2O', 'combustion', 'module-example', 'Limited-O2 combustion (unbalanced input)'],
  ] as const).map(([id, eq, type, cat, title]): VerificationCase => ({
    id, module: 'Reaction Classifier', category: cat, title, input: eq, expected: type,
    run: () => { const c = classifyEquation(eq); return { actual: c.type ?? 'unclassified', pass: c.type === type }; },
  })),
  {
    id: 'CL-15', module: 'Reaction Classifier', category: 'unsupported', title: 'Redox with oxidizing acid is not forced into a category',
    input: '3Cu + 8HNO3 -> 3Cu(NO3)2 + 2NO + 4H2O', expected: 'Not one of the six basic types',
    run: () => { const c = classifyEquation('3Cu + 8HNO3 -> 3Cu(NO3)2 + 2NO + 4H2O'); return { actual: c.title, pass: c.type === null }; },
  },
  {
    id: 'CL-16', module: 'Reaction Classifier', category: 'boundary', title: '"No reaction" statement verified',
    input: 'Zn + MgSO4 -> no reaction', expected: 'Confirmed: no reaction (Zn below Mg)',
    run: () => { const c = classifyEquation('Zn + MgSO4 -> no reaction'); return { actual: `${c.title}; prediction ${c.prediction?.status}`, pass: c.prediction?.status === 'no-reaction' }; },
  },
  {
    id: 'CL-17', module: 'Reaction Classifier', category: 'boundary', title: 'Impossible displacement flagged',
    input: 'Cu + FeSO4 -> CuSO4 + Fe', expected: 'single-displacement with activity-series warning',
    run: () => { const c = classifyEquation('Cu + FeSO4 -> CuSO4 + Fe'); return { actual: `${c.type}; warnings ${c.warnings.length}`, pass: c.type === 'single-displacement' && c.warnings.some((w) => /BELOW/.test(w)) }; },
  },

  // ───────────── Prediction ─────────────
  ...([
    ['PR-01', 'Fe + CuSO4', 'FeSO4 + Cu', 'Fe above Cu'],
    ['PR-02', 'Al + HCl', 'AlCl3 + H2', '2Al + 6HCl → 2AlCl3 + 3H2'],
    ['PR-03', 'Cl2 + NaBr', 'NaCl + Br2', 'Cl2 more reactive than Br2'],
    ['PR-04', 'HCl + NaOH', 'NaCl + H2O', 'neutralization'],
    ['PR-05', 'Na2SO4 + Pb(NO3)2', 'NaNO3 + PbSO4', 'PbSO4 precipitate'],
    ['PR-06', 'CaCO3 + HCl', 'CaCl2 + H2O + CO2', 'carbonate + acid'],
    ['PR-07', 'KClO3', 'KCl + O2', 'chlorate decomposition'],
    ['PR-08', 'C2H5OH + O2', 'CO2 + H2O', 'complete combustion'],
    ['PR-09', 'CaO + SO2', 'CaSO3', 'metal oxide + nonmetal oxide'],
    ['PR-10', 'SO2 + H2O', 'H2SO3', 'nonmetal oxide + water'],
    ['PR-11', 'Na + H2O', 'NaOH + H2', 'active metal + water'],
    ['PR-12', 'KHCO3', 'K2CO3 + H2O + CO2', 'Group IA bicarbonate'],
    ['PR-13', 'Al + O2', 'Al2O3', 'metal + oxygen'],
  ] as const).map(([id, reactants, products, note]): VerificationCase => ({
    id, module: 'Product Prediction', category: 'normal', title: `${reactants} (${note})`, input: reactants, expected: products,
    run: () => {
      const p = predictProducts(reactants);
      const got = p.products.map((x) => x.formula).join(' + ');
      return { actual: p.status === 'reaction' ? `${got}  ⇒ ${plain(p.equation!)}` : p.status, pass: p.status === 'reaction' && got === products };
    },
  })),
  {
    id: 'PR-14', module: 'Product Prediction', category: 'module-example', title: 'Zn + MgSO4 (module: no reaction)',
    input: 'Zn + MgSO4', expected: 'no reaction',
    run: () => { const p = predictProducts('Zn + MgSO4'); return { actual: p.status, pass: p.status === 'no-reaction' }; },
  },
  {
    id: 'PR-15', module: 'Product Prediction', category: 'module-example', title: 'I2 + NaBr (module: no reaction)',
    input: 'I2 + NaBr', expected: 'no reaction',
    run: () => { const p = predictProducts('I2 + NaBr'); return { actual: p.status, pass: p.status === 'no-reaction' }; },
  },
  {
    id: 'PR-16', module: 'Product Prediction', category: 'boundary', title: 'Cu + HCl (Cu below H)',
    input: 'Cu + HCl', expected: 'no reaction',
    run: () => { const p = predictProducts('Cu + HCl'); return { actual: p.status, pass: p.status === 'no-reaction' }; },
  },
  {
    id: 'PR-17', module: 'Product Prediction', category: 'boundary', title: 'NaCl + KNO3 (all products soluble)',
    input: 'NaCl + KNO3', expected: 'no reaction',
    run: () => { const p = predictProducts('NaCl + KNO3'); return { actual: p.status, pass: p.status === 'no-reaction' }; },
  },
  {
    id: 'PR-18', module: 'Product Prediction', category: 'unsupported', title: 'Cu + HNO3 (oxidizing acid)',
    input: 'Cu + HNO3', expected: 'unsupported (explained, no guess)',
    run: () => { const p = predictProducts('Cu + HNO3'); return { actual: p.status, pass: p.status === 'unsupported' && p.products.length === 0 }; },
  },
  {
    id: 'PR-19', module: 'Product Prediction', category: 'unsupported', title: 'Fe + O2 (variable oxidation state)',
    input: 'Fe + O2', expected: 'unsupported (Fe²⁺/Fe³⁺ ambiguous)',
    run: () => { const p = predictProducts('Fe + O2'); return { actual: p.status, pass: p.status === 'unsupported' }; },
  },
  {
    id: 'PR-20', module: 'Product Prediction', category: 'unsupported', title: 'CH4 + Cl2 (no implemented pattern)',
    input: 'CH4 + Cl2', expected: 'unsupported',
    run: () => { const p = predictProducts('CH4 + Cl2'); return { actual: p.status, pass: p.status === 'unsupported' }; },
  },
  {
    id: 'PR-21', module: 'Product Prediction', category: 'normal', title: 'C2H4 + O2 with limited oxygen',
    input: 'C2H4 + O2 (limited)', expected: 'C2H4 + 2O2 → 2CO + 2H2O',
    run: () => { const p = predictProducts('C2H4 + O2', 'limited'); return { actual: plain(p.equation ?? p.status).replace(/\((g|l|s|aq)\)/g, ''), pass: p.coefficients?.join() === '1,2,2,2' && p.products[0].formula === 'CO' }; },
  },

  // ───────────── Significant figures ─────────────
  ...([
    ['SF-01', '0.00450', 3],
    ['SF-02', '2.0', 2],
    ['SF-03', '100', 1],
    ['SF-04', '100.', 3],
    ['SF-05', '6.022e23', 4],
  ] as const).map(([id, s, n]): VerificationCase => ({
    id, module: 'Significant Figures', category: 'boundary', title: `Count sig figs in "${s}"`, input: s, expected: String(n),
    run: () => { const r = countSigFigs(s).sigFigs; return { actual: String(r), pass: r === n }; },
  })),
  {
    id: 'SF-06', module: 'Significant Figures', category: 'boundary', title: 'Round keeps significant trailing zero',
    input: 'formatSig(84.9996, 3)', expected: '85.0',
    run: () => { const r = formatSig(84.9996, 3); return { actual: r, pass: r === '85.0' }; },
  },
];

export interface CaseResult extends VerificationCase {
  outcome: CaseOutcome;
  ms: number;
}

export function runAll(): CaseResult[] {
  return CASES.map((c) => {
    const t0 = typeof performance !== 'undefined' ? performance.now() : Date.now();
    let outcome: CaseOutcome;
    try {
      outcome = c.run();
    } catch (e) {
      outcome = { actual: `Threw: ${e instanceof Error ? e.message : String(e)}`, pass: false };
    }
    const t1 = typeof performance !== 'undefined' ? performance.now() : Date.now();
    return { ...c, outcome, ms: t1 - t0 };
  });
}
