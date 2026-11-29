import { ChemError, normalizeFormulaText, parseFormula, type ParsedFormula, type PhysicalState } from './formula';

export interface Species {
  /** formula without state, e.g. "H2O" */
  formula: string;
  state?: PhysicalState;
  /** coefficient typed by the user (1 if none) */
  coefficient: number;
  /** whether the user explicitly typed a coefficient */
  explicitCoefficient: boolean;
  parsed: ParsedFormula;
  side: 'reactant' | 'product';
}

export interface ParsedEquation {
  reactants: Species[];
  products: Species[];
  /** true when the product side says "no reaction" / "NR" */
  noReaction: boolean;
  raw: string;
}

const ARROW_RE = /<=>|<->|⇌|-+>|→|⟶|⇒|=>|=/g;
const NR_RE = /^(no\s*reaction|n\.?\s*r\.?)$/i;

function parseSide(side: string, which: 'reactant' | 'product'): Species[] {
  const terms = side.split('+').map((t) => t.trim());
  if (terms.some((t) => t === '')) {
    throw new ChemError(
      `Empty term on the ${which} side.`,
      'Check for a doubled "+" or a "+" at the start or end of a side.',
    );
  }
  return terms.map((term) => {
    // strip annotations like "(limited)" / "(excess)" used in the module's combustion table
    const cleaned = term.replace(/\s*\((limited|excess|unlimited|heat|Δ)\)\s*/gi, '');
    const compact = normalizeFormulaText(cleaned);
    const m = compact.match(/^(\d+)(?=[A-Z(\[])/);
    let coefficient = 1;
    let explicit = false;
    let body = compact;
    if (m) {
      coefficient = parseInt(m[1], 10);
      explicit = true;
      body = compact.slice(m[1].length);
      if (coefficient === 0) throw new ChemError(`Coefficient 0 in "${term}" is not allowed.`, 'Remove the species instead.');
    } else if (/^\d*\.\d+|^\d+\/\d+/.test(compact)) {
      throw new ChemError(`Fractional coefficient in "${term}".`, 'Use whole-number coefficients (or leave them out and let the balancer find them).');
    } else if (/^\d+$/.test(compact)) {
      throw new ChemError(`"${term}" is only a number.`);
    }
    const parsed = parseFormula(body);
    return {
      formula: parsed.formula,
      state: parsed.state,
      coefficient,
      explicitCoefficient: explicit,
      parsed,
      side: which,
    };
  });
}

/** Parse "2H2 + O2 -> 2H2O" style equations. */
export function parseEquation(raw: string): ParsedEquation {
  if (!raw || !raw.trim()) throw new ChemError('Equation is empty.', 'Example: Na + H2O -> NaOH + H2');
  const s = raw.trim();
  const arrows = s.match(ARROW_RE);
  if (!arrows || arrows.length === 0) {
    throw new ChemError('No reaction arrow found.', 'Separate reactants and products with "->", "→" or "=".');
  }
  if (arrows.length > 1) throw new ChemError('More than one reaction arrow found.', 'Enter a single reaction step.');
  const [left, right] = s.split(ARROW_RE);
  if (!left.trim()) throw new ChemError('No reactants given.', 'Write the reactants to the left of the arrow.');
  if (!right.trim()) throw new ChemError('No products given.', 'Write the products to the right of the arrow (or "no reaction").');
  const reactants = parseSide(left, 'reactant');
  if (NR_RE.test(right.trim())) {
    return { reactants, products: [], noReaction: true, raw: s };
  }
  const products = parseSide(right, 'product');
  // same substance on both sides makes the equation meaningless for balancing
  for (const r of reactants) {
    if (products.some((p) => p.formula === r.formula)) {
      throw new ChemError(
        `${r.formula} appears on both sides of the equation.`,
        'A substance that is not changed should be removed from both sides.',
      );
    }
  }
  return { reactants, products, noReaction: false, raw: s };
}

/** Parse just a list of reactants: "Fe + CuSO4". */
export function parseReactantList(raw: string): Species[] {
  if (!raw || !raw.trim()) throw new ChemError('Enter at least one reactant.', 'Example: Fe + CuSO4');
  if (raw.match(ARROW_RE)) throw new ChemError('Enter reactants only (no arrow).', 'Example: Zn + HCl');
  return parseSide(raw, 'reactant');
}

/** Format an equation as text using markup [[...]] for formulas. */
export function formatSpecies(formula: string, coef: number, state?: string, withState = true): string {
  const c = coef === 1 ? '' : `${coef}`;
  const st = withState && state ? `(${state})` : '';
  return `${c}[[${formula}${st}]]`;
}

export function formatEquation(
  reactants: { formula: string; state?: string }[],
  products: { formula: string; state?: string }[],
  coefs: number[] | null,
  withState = true,
): string {
  const all = [...reactants, ...products];
  const parts = all.map((sp, i) => formatSpecies(sp.formula, coefs ? coefs[i] : 1, sp.state, withState));
  const l = parts.slice(0, reactants.length).join(' + ');
  const r = parts.slice(reactants.length).join(' + ');
  return `${l} → ${r}`;
}

/** Plain (no markup) version, e.g. for input boxes. */
export function plainEquation(
  reactants: { formula: string; state?: string }[],
  products: { formula: string; state?: string }[],
  coefs: number[] | null,
  withState = false,
): string {
  return formatEquation(reactants, products, coefs, withState).replace(/\[\[|\]\]/g, '').replace('→', '->');
}
