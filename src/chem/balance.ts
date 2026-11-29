import { ChemError } from './formula';
import { getElement } from './elements';
import { formatEquation, parseEquation, type ParsedEquation, type Species } from './equation';
import { Rational, gcd, lcm } from './rational';
import { fmt, fmtMM } from './numbers';
import { eqLine, math, note, step, table, text, type Step } from './solution';
import { molarMass } from './formula';

export interface AtomRow {
  element: string;
  left: number;
  right: number;
  balanced: boolean;
}

export interface BalanceResult {
  equation: ParsedEquation;
  species: Species[];
  coefficients: number[];
  elements: string[];
  before: AtomRow[];
  after: AtomRow[];
  wasAlreadyBalanced: boolean;
  /** true if every element is conserved with the final coefficients */
  verified: boolean;
  massLeft: number;
  massRight: number;
  balancedText: string; // markup
  steps: Step[];
}

const LETTERS = 'abcdefghijklmnopqrstuvwxyz';

function atomTable(species: Species[], coefs: number[], nReact: number): AtomRow[] {
  const elements = elementOrder(species);
  return elements.map((el) => {
    let left = 0;
    let right = 0;
    species.forEach((sp, i) => {
      const n = (sp.parsed.counts[el] ?? 0) * coefs[i];
      if (i < nReact) left += n;
      else right += n;
    });
    return { element: el, left, right, balanced: left === right };
  });
}

function elementOrder(species: Species[]): string[] {
  const out: string[] = [];
  species.forEach((sp) => sp.parsed.order.forEach((e) => !out.includes(e) && out.push(e)));
  return out;
}

/**
 * Compute the null space of an integer matrix using exact rational
 * Gauss-Jordan elimination. Returns basis vectors.
 */
export function nullSpace(matrix: number[][], cols: number): Rational[][] {
  const A = matrix.map((r) => r.map((v) => new Rational(BigInt(v))));
  const rows = A.length;
  const pivotCols: number[] = [];
  let r = 0;
  for (let c = 0; c < cols && r < rows; c++) {
    let p = -1;
    for (let i = r; i < rows; i++) if (!A[i][c].isZero()) { p = i; break; }
    if (p === -1) continue;
    [A[r], A[p]] = [A[p], A[r]];
    const pv = A[r][c];
    for (let j = 0; j < cols; j++) A[r][j] = A[r][j].div(pv);
    for (let i = 0; i < rows; i++) {
      if (i !== r && !A[i][c].isZero()) {
        const f = A[i][c];
        for (let j = 0; j < cols; j++) A[i][j] = A[i][j].sub(f.mul(A[r][j]));
      }
    }
    pivotCols.push(c);
    r++;
  }
  const free = [...Array(cols).keys()].filter((c) => !pivotCols.includes(c));
  return free.map((fc) => {
    const v = Array.from({ length: cols }, () => Rational.zero);
    v[fc] = Rational.one;
    pivotCols.forEach((pc, i) => {
      v[pc] = A[i][fc].neg();
    });
    return v;
  });
}

export function balanceSpecies(reactants: Species[], products: Species[]): number[] {
  const species = [...reactants, ...products];
  const nR = reactants.length;
  if (reactants.length === 0 || products.length === 0) {
    throw new ChemError('An equation needs at least one reactant and one product.');
  }
  const elements = elementOrder(species);
  const leftEls = new Set(reactants.flatMap((s) => s.parsed.order));
  const rightEls = new Set(products.flatMap((s) => s.parsed.order));
  const missingRight = [...leftEls].filter((e) => !rightEls.has(e));
  const missingLeft = [...rightEls].filter((e) => !leftEls.has(e));
  if (missingRight.length || missingLeft.length) {
    const parts: string[] = [];
    if (missingRight.length) parts.push(`${missingRight.join(', ')} appear(s) only among the reactants`);
    if (missingLeft.length) parts.push(`${missingLeft.join(', ')} appear(s) only among the products`);
    throw new ChemError(
      `This equation cannot be balanced: ${parts.join('; ')}.`,
      'Atoms cannot be created or destroyed (Law of Conservation of Mass). Check that every product formula is correct and that no reactant or product is missing.',
    );
  }
  const matrix = elements.map((el) => species.map((sp, i) => (sp.parsed.counts[el] ?? 0) * (i < nR ? 1 : -1)));
  const basis = nullSpace(matrix, species.length);
  if (basis.length === 0) {
    throw new ChemError(
      'This equation cannot be balanced with the formulas given.',
      'No set of coefficients conserves every element. Check each formula (subscripts are part of the identity of a substance and cannot be changed).',
    );
  }
  if (basis.length > 1) {
    throw new ChemError(
      'This equation does not have a unique balanced form.',
      'It combines two or more independent reactions, so infinitely many coefficient sets work. Enter one reaction at a time.',
    );
  }
  let v = basis[0];
  // scale to integers
  let L = 1n;
  v.forEach((x) => (L = lcm(L, x.d)));
  let ints = v.map((x) => (x.n * L) / x.d);
  if (ints.every((x) => x <= 0n)) ints = ints.map((x) => -x);
  if (ints.some((x) => x <= 0n)) {
    throw new ChemError(
      'No set of positive coefficients balances this equation.',
      'A substance is probably on the wrong side of the arrow, or a formula is incorrect.',
    );
  }
  let g = 0n;
  ints.forEach((x) => (g = gcd(g, x)));
  ints = ints.map((x) => x / g);
  v = ints.map((x) => new Rational(x));
  return ints.map((x) => Number(x));
}

export function balanceEquation(raw: string): BalanceResult {
  const eq = parseEquation(raw);
  if (eq.noReaction) {
    throw new ChemError('The equation states "no reaction", so there is nothing to balance.', 'Use the Reaction Classifier to check why the reaction does not occur.');
  }
  const species = [...eq.reactants, ...eq.products];
  const nR = eq.reactants.length;
  const coefs = balanceSpecies(eq.reactants, eq.products);
  const userCoefs = species.map((s) => s.coefficient);
  const before = atomTable(species, userCoefs, nR);
  const after = atomTable(species, coefs, nR);
  const verified = after.every((r) => r.balanced);
  if (!verified) throw new Error('Internal error: balancer produced an unbalanced result.');
  const wasAlreadyBalanced = before.every((r) => r.balanced);
  const elements = after.map((r) => r.element);

  const mms = species.map((s) => molarMass(s.formula).molarMass);
  const massLeft = species.slice(0, nR).reduce((a, _s, i) => a + coefs[i] * mms[i], 0);
  const massRight = species.slice(nR).reduce((a, _s, i) => a + coefs[nR + i] * mms[nR + i], 0);

  const balancedText = formatEquation(eq.reactants, eq.products, coefs);
  const letters = species.map((_, i) => LETTERS[i]);

  const steps: Step[] = [];
  steps.push(
    step('given', 'Unbalanced (skeleton) equation', [
      eqLine(formatEquation(eq.reactants, eq.products, userCoefs)),
      text(`Reactants: ${eq.reactants.map((s) => `[[${s.formula}]]`).join(', ')}. Products: ${eq.products.map((s) => `[[${s.formula}]]`).join(', ')}.`),
    ]),
  );
  steps.push(
    step('principle', 'Principle — Law of Conservation of Mass', [
      text('Atoms are neither created nor destroyed in a chemical reaction, so every element must have the same number of atoms on both sides. Only the **coefficients** may change; the subscripts are part of each formula and are never altered.'),
    ]),
  );
  steps.push(
    step('calculation', 'Atom inventory before balancing', [
      table(
        ['Element', 'Reactant side', 'Product side', 'Status'],
        before.map((r) => [r.element, String(r.left), String(r.right), r.balanced ? 'equal' : 'NOT equal']),
        ['l', 'r', 'r', 'l'],
      ),
      wasAlreadyBalanced
        ? note('The equation as entered is already balanced.', 'ok')
        : note(`${before.filter((r) => !r.balanced).map((r) => r.element).join(', ')} not balanced yet.`, 'warn'),
    ]),
  );
  // algebraic setup
  const termLabel = species.map((s, i) => `${letters[i]}·[[${s.formula}]]`);
  const eqs = elements.map((el) => {
    const side = (from: number, to: number) => {
      const t: string[] = [];
      for (let i = from; i < to; i++) {
        const n = species[i].parsed.counts[el] ?? 0;
        if (n) t.push(n === 1 ? letters[i] : `${n}${letters[i]}`);
      }
      return t.join(' + ') || '0';
    };
    return [el, `${side(0, nR)} = ${side(nR, species.length)}`];
  });
  steps.push(
    step('formula', 'Set up one conservation equation per element', [
      text(`Assign an unknown coefficient to each species: ${termLabel.slice(0, nR).join(' + ')} → ${termLabel.slice(nR).join(' + ')}`),
      table(['Element', 'Atoms on left = atoms on right'], eqs, ['l', 'l']),
    ]),
  );
  steps.push(
    step('calculation', 'Solve for the smallest whole-number coefficients', [
      text('Solving the system exactly (with fractions, then clearing denominators and dividing by the greatest common factor) gives:'),
      math(species.map((_, i) => `${letters[i]} = ${coefs[i]}`).join(',   ')),
    ]),
  );
  steps.push(
    step('answer', 'Balanced equation', [eqLine(balancedText)]),
  );
  steps.push(
    step('check', 'Verify atom counts after balancing', [
      table(
        ['Element', 'Reactant side', 'Product side', 'Status'],
        after.map((r) => [r.element, String(r.left), String(r.right), r.balanced ? '✓ equal' : '✗']),
        ['l', 'r', 'r', 'l'],
      ),
      note('Every element has equal atom counts on both sides — the equation is balanced.', 'ok'),
    ]),
  );
  steps.push(
    step('check', 'Conservation of mass check', [
      table(
        ['Species', 'Coefficient', 'Molar mass (g/mol)', 'Mass (g)'],
        species.map((s, i) => [`[[${s.formula}]]`, String(coefs[i]), fmtMM(mms[i]), fmtMM(coefs[i] * mms[i])]),
        ['l', 'r', 'r', 'r'],
      ),
      math(`Total mass of reactants = ${fmtMM(massLeft)} g`, '   ', `Total mass of products = ${fmtMM(massRight)} g`),
      note(`Mass is conserved (difference ${fmt(Math.abs(massLeft - massRight), 3)} g, rounding only).`, 'ok'),
    ]),
  );
  // mole relationships
  const rel: string[][] = [];
  for (let i = 0; i < species.length; i++) {
    for (let j = i + 1; j < species.length; j++) {
      rel.push([`${coefs[i]} mol [[${species[i].formula}]]`, '≙', `${coefs[j]} mol [[${species[j].formula}]]`]);
    }
  }
  steps.push(
    step('explanation', 'Mole relationships from the coefficients', [
      text(`Read the balanced equation in moles: ${species
        .map((s, i) => `${coefs[i]} mol [[${s.formula}]]`)
        .slice(0, nR)
        .join(' + ')} react to give ${species
        .map((s, i) => `${coefs[i]} mol [[${s.formula}]]`)
        .slice(nR)
        .join(' + ')}.`),
      table(['', '', ''], rel, ['r', 'c', 'l']),
      text('Each pair of coefficients is a mole ratio that can be used as a conversion factor in stoichiometry.'),
    ]),
  );

  // warn about elements whose atomic mass is a mass number
  const radio = elements.filter((e) => getElement(e)?.radioactive);
  if (radio.length) {
    steps.push(step('explanation', 'Note', [note(`${radio.join(', ')} has no stable isotope; the mass number of its longest-lived isotope is used as molar mass.`, 'info')]));
  }

  return {
    equation: eq,
    species,
    coefficients: coefs,
    elements,
    before,
    after,
    wasAlreadyBalanced,
    verified,
    massLeft,
    massRight,
    balancedText,
    steps,
  };
}

/** Balance an equation and return species with coefficients (helper for calculators). */
export interface BalancedReaction {
  reactants: Species[];
  products: Species[];
  coefficients: number[];
  text: string;
  userWasBalanced: boolean;
}

export function getBalancedReaction(raw: string): BalancedReaction {
  const r = balanceEquation(raw);
  return {
    reactants: r.equation.reactants,
    products: r.equation.products,
    coefficients: r.coefficients,
    text: r.balancedText,
    userWasBalanced: r.wasAlreadyBalanced,
  };
}
