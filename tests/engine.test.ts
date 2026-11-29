import { describe, it, expect } from 'vitest';
import { balanceEquation } from '../src/chem/balance';
import { solveStoichiometry } from '../src/chem/stoich';
import { solveLimiting } from '../src/chem/limiting';
import { percentYield } from '../src/chem/yieldCalc';
import { parseIonic } from '../src/chem/ions';
import { predictProducts } from '../src/chem/predict';
import { lineToPlain } from '../src/chem/solution';

const KINDS_REQUIRED = ['given', 'required', 'principle', 'formula', 'calculation', 'answer', 'explanation'];

describe('Step-by-step solutions contain every required part', () => {
  it('stoichiometry', () => {
    const r = solveStoichiometry({ equation: 'Al + H2SO4 -> Al2(SO4)3 + H2', givenFormula: 'Al', givenAmount: '12.5', givenUnit: 'g', targetFormula: 'Al2(SO4)3', targetUnit: 'g' });
    const kinds = new Set(r.steps.map((s) => s.kind));
    KINDS_REQUIRED.forEach((k) => expect(kinds.has(k as never), k).toBe(true));
    expect(kinds.has('substitution')).toBe(true);
  });
  it('limiting reagent', () => {
    const r = solveLimiting({ equation: 'N2 + H2 -> NH3', amounts: [{ formula: 'N2', amount: '2.0', unit: 'mol' }, { formula: 'H2', amount: '4.0', unit: 'mol' }], productFormula: 'NH3', productUnit: 'mol' });
    const kinds = new Set(r.steps.map((s) => s.kind));
    KINDS_REQUIRED.forEach((k) => expect(kinds.has(k as never), k).toBe(true));
    const text = r.steps.flatMap((s) => s.lines.map(lineToPlain)).join('\n');
    expect(text).toContain('6 mol H2'); // 2.0 mol N2 requires 6 mol H2 (module wording)
  });
  it('percent yield shows formula, substitution and answer', () => {
    const r = percentYield('42.5', '50.0', 'g');
    const kinds = r.steps.map((s) => s.kind);
    ['given', 'required', 'principle', 'substitution', 'calculation', 'answer', 'explanation'].forEach((k) => expect(kinds).toContain(k));
  });
  it('balancer shows atom counts before and after', () => {
    const r = balanceEquation('Na + H2O -> NaOH + H2');
    expect(r.before.find((x) => x.element === 'H')).toEqual({ element: 'H', left: 2, right: 3, balanced: false });
    expect(r.after.every((x) => x.balanced)).toBe(true);
  });
});

describe('Ionic formula interpretation', () => {
  it.each([
    ['CuSO4', 'Cu', 2, 'SO4'],
    ['Fe2(SO4)3', 'Fe', 3, 'SO4'],
    ['FeCl2', 'Fe', 2, 'Cl'],
    ['(NH4)2SO4', 'NH4', 1, 'SO4'],
    ['Al2O3', 'Al', 3, 'O'],
    ['HC2H3O2', 'H', 1, 'CH3COO'],
    ['Mg(HCO3)2', 'Mg', 2, 'HCO3'],
  ])('%s', (f, cat, q, an) => {
    const p = parseIonic(f)!;
    expect(p.cation.symbol).toBe(cat);
    expect(p.cationCharge).toBe(q);
    expect(p.anion.formula).toBe(an);
  });
  it('molecular compounds are not ionic', () => {
    ['H2O', 'CO2', 'CH4', 'NH3', 'C6H12O6'].forEach((f) => expect(parseIonic(f)).toBeNull());
  });
});

describe('Predictions are always balanced', () => {
  it.each(['Mg + HCl', 'Zn + CuSO4', 'Ba(OH)2 + H2SO4', 'NaOH + CuSO4', 'CO2 + NaOH', 'Li + N2', 'Ca + H2O', 'CaCO3', 'Na2CO3'])('%s', (r) => {
    const p = predictProducts(r);
    expect(p.status).toBe('reaction');
    const eq = `${p.reactants.map((x) => x.formula).join(' + ')} -> ${p.products.map((x) => x.formula).join(' + ')}`;
    expect(balanceEquation(eq).coefficients).toEqual(p.coefficients);
  });
});
