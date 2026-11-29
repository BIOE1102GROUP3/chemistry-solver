import { ELEMENT_MAP, getElement } from './elements';

export class ChemError extends Error {
  constructor(message: string, public hint?: string) {
    super(message);
    this.name = 'ChemError';
  }
}

export type PhysicalState = 's' | 'l' | 'g' | 'aq';
export type AtomCounts = Record<string, number>;

export interface ParsedFormula {
  /** Formula as typed (normalized: no state, no spaces) */
  formula: string;
  state?: PhysicalState;
  counts: AtomCounts;
  /** Element symbols in order of first appearance */
  order: string[];
  /** Hydrate water count, e.g. 5 for CuSO4·5H2O */
  hydrateWater?: number;
  /** Formula without the hydrate part */
  core: string;
}

const SUBSCRIPT_DIGITS: Record<string, string> = {
  '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4', '₅': '5', '₆': '6', '₇': '7', '₈': '8', '₉': '9',
};

/** Convert unicode subscripts to ASCII digits and normalize hydrate dots. */
export function normalizeFormulaText(s: string): string {
  return s
    .replace(/[₀-₉]/g, (c) => SUBSCRIPT_DIGITS[c])
    .replace(/[·•∙⋅*]/g, '·')
    .replace(/\s+/g, '');
}

const STATE_RE = /\((s|l|g|aq)\)$/i;

/** Split a trailing physical state such as (aq) off a formula string. */
export function splitState(raw: string): { body: string; state?: PhysicalState } {
  const s = normalizeFormulaText(raw);
  const m = s.match(STATE_RE);
  if (m) return { body: s.slice(0, -m[0].length), state: m[1].toLowerCase() as PhysicalState };
  return { body: s };
}

function addCounts(target: AtomCounts, src: AtomCounts, mult: number, order: string[]) {
  for (const [el, n] of Object.entries(src)) {
    if (!(el in target)) {
      target[el] = 0;
      if (!order.includes(el)) order.push(el);
    }
    target[el] += n * mult;
  }
}

/**
 * Parse a chemical formula into atom counts.
 * Supports: element symbols, subscripts, nested () and [] groups,
 * hydrates (CuSO4·5H2O or CuSO4.5H2O), unicode subscripts and a trailing
 * physical state (s)/(l)/(g)/(aq).
 */
export function parseFormula(raw: string): ParsedFormula {
  if (raw == null || raw.trim() === '') throw new ChemError('Formula is empty.');
  const { body, state } = splitState(raw);
  if (body === '') throw new ChemError('Formula is empty.');
  if (/\(I\)$/.test(body)) {
    throw new ChemError(
      `"${body}" ends with "(I)" (capital i, iodine).`,
      'For the liquid state use a lowercase L: (l).',
    );
  }

  // Hydrate split: allow "." too, but only when followed by digit or uppercase (CuSO4.5H2O)
  const hydrateParts = body.replace(/\.(?=[0-9A-Z])/g, '·').split('·');
  const counts: AtomCounts = {};
  const order: string[] = [];
  let hydrateWater: number | undefined;

  hydrateParts.forEach((part, idx) => {
    if (part === '') throw new ChemError(`Misplaced hydrate dot in "${body}".`);
    let mult = 1;
    let rest = part;
    if (idx > 0) {
      const m = part.match(/^(\d+)/);
      if (m) {
        mult = parseInt(m[1], 10);
        rest = part.slice(m[1].length);
        if (mult === 0) throw new ChemError('Hydrate multiplier cannot be zero.');
      }
    } else if (/^\d/.test(part)) {
      throw new ChemError(
        `"${body}" starts with a number.`,
        'Put coefficients in the equation (e.g. 2H2O) — not inside a single formula field.',
      );
    }
    const partCounts = parseGroupSequence(rest, body);
    if (idx > 0 && rest === 'H2O') hydrateWater = (hydrateWater ?? 0) + mult;
    addCounts(counts, partCounts.counts, mult, order);
    partCounts.order.forEach((e) => {
      if (!order.includes(e)) order.push(e);
    });
  });

  return {
    formula: body,
    state,
    counts,
    order,
    hydrateWater,
    core: hydrateParts[0],
  };
}

function parseGroupSequence(s: string, whole: string): { counts: AtomCounts; order: string[] } {
  let i = 0;
  const stack: { counts: AtomCounts; open: string }[] = [{ counts: {}, open: '' }];
  const order: string[] = [];

  const readNumber = (): number | null => {
    const m = s.slice(i).match(/^\d+/);
    if (!m) return null;
    i += m[0].length;
    const n = parseInt(m[0], 10);
    if (n === 0) {
      throw new ChemError(
        `Subscript 0 is not allowed in "${whole}".`,
        'Did you type the digit zero (0) instead of the letter O (oxygen)? e.g. MgO not Mg0.',
      );
    }
    return n;
  };

  while (i < s.length) {
    const c = s[i];
    if (c === '(' || c === '[') {
      stack.push({ counts: {}, open: c });
      i++;
    } else if (c === ')' || c === ']') {
      const top = stack.pop();
      const expected = c === ')' ? '(' : '[';
      if (!top || top.open !== expected || stack.length === 0) {
        throw new ChemError(`Unbalanced brackets in "${whole}".`, 'Check that every "(" has a matching ")".');
      }
      i++;
      if (Object.keys(top.counts).length === 0) throw new ChemError(`Empty brackets in "${whole}".`);
      const n = readNumber() ?? 1;
      addCounts(stack[stack.length - 1].counts, top.counts, n, order);
    } else if (/[A-Z]/.test(c)) {
      let sym = c;
      i++;
      if (i < s.length && /[a-z]/.test(s[i])) {
        // Try two-letter symbol first
        const two = c + s[i];
        if (ELEMENT_MAP[two]) {
          sym = two;
          i++;
        } else if (ELEMENT_MAP[c]) {
          throw new ChemError(
            `Unknown element symbol "${two}" in "${whole}".`,
            `Element symbols are one capital letter optionally followed by one lowercase letter.`,
          );
        } else {
          throw new ChemError(`Unknown element symbol "${two}" in "${whole}".`);
        }
      }
      if (!getElement(sym)) {
        throw new ChemError(`Unknown element symbol "${sym}" in "${whole}".`);
      }
      const n = readNumber() ?? 1;
      const top = stack[stack.length - 1].counts;
      if (!(sym in top)) top[sym] = 0;
      top[sym] += n;
      if (!order.includes(sym)) order.push(sym);
    } else if (/[a-z]/.test(c)) {
      const guess = c.toUpperCase() + s.slice(i + 1, i + 2);
      throw new ChemError(
        `Element symbols must start with a capital letter ("${c}" in "${whole}").`,
        `Chemical formulas are case-sensitive: "Co" is cobalt but "CO" is carbon monoxide. Did you mean "${guess}…"?`,
      );
    } else if (/\d/.test(c)) {
      throw new ChemError(`Unexpected number in "${whole}".`, 'Subscripts must follow an element symbol or a closing bracket.');
    } else if (c === '+' || c === '-' || c === '^') {
      throw new ChemError(
        `Ionic charges are not supported in "${whole}".`,
        'Enter neutral compounds only, e.g. NaCl rather than Na+ and Cl-.',
      );
    } else {
      throw new ChemError(`Invalid character "${c}" in "${whole}".`);
    }
  }
  if (stack.length !== 1) throw new ChemError(`Unbalanced brackets in "${whole}".`, 'A "(" was never closed.');
  if (Object.keys(stack[0].counts).length === 0) throw new ChemError(`No elements found in "${whole}".`);
  return { counts: stack[0].counts, order };
}

export interface MolarMassTerm {
  symbol: string;
  name: string;
  count: number;
  atomicMass: number;
  subtotal: number;
}

export interface MolarMassResult {
  formula: string;
  terms: MolarMassTerm[];
  molarMass: number;
}

export function molarMass(raw: string): MolarMassResult {
  const p = parseFormula(raw);
  const terms = p.order.map((sym) => {
    const el = getElement(sym)!;
    const count = p.counts[sym];
    return { symbol: sym, name: el.name, count, atomicMass: el.mass, subtotal: count * el.mass };
  });
  const total = terms.reduce((a, t) => a + t.subtotal, 0);
  return { formula: p.formula, terms, molarMass: total };
}

/** True when a formula consists of a single element (Fe, O2, P4, S8 …). */
export function isElementalSubstance(raw: string): boolean {
  const p = parseFormula(raw);
  return p.order.length === 1;
}

export function sameFormula(a: string, b: string): boolean {
  return splitState(a).body === splitState(b).body;
}
