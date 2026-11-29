import { ChemError } from './formula';

export interface Quantity {
  value: number;
  sigFigs: number;
  text: string;
  /** true when trailing zeros make the sig-fig count ambiguous (e.g. "100") */
  ambiguous: boolean;
}

/** Count significant figures in a number exactly as the user typed it. */
export function countSigFigs(input: string): { sigFigs: number; ambiguous: boolean } {
  let s = input.trim().replace(/^[+-]/, '');
  const expIdx = s.search(/e/i);
  if (expIdx >= 0) s = s.slice(0, expIdx);
  const hasDot = s.includes('.');
  const digits = s.replace('.', '');
  const stripped = digits.replace(/^0+/, '');
  if (stripped === '') {
    // value is zero: count digits after the decimal point as significant (0.00 → 1)
    return { sigFigs: Math.max(1, hasDot ? s.split('.')[1].length : 1), ambiguous: false };
  }
  if (hasDot) return { sigFigs: stripped.length, ambiguous: false };
  const noTrailing = stripped.replace(/0+$/, '');
  return { sigFigs: noTrailing.length, ambiguous: noTrailing.length !== stripped.length };
}

export interface ParseOptions {
  allowZero?: boolean;
  allowNegative?: boolean;
  max?: number;
}

/** Validate and parse a numeric user input. Throws ChemError with a clear message. */
export function parseQuantity(input: string | undefined | null, label: string, opts: ParseOptions = {}): Quantity {
  const s = (input ?? '').toString().trim().replace(/,/g, '');
  if (s === '') throw new ChemError(`${label} is required.`, 'Enter a numeric value.');
  if (!/^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(s)) {
    throw new ChemError(`${label} must be a number (got "${input}").`, 'Use digits, an optional decimal point, or scientific notation like 2.5e-3.');
  }
  const value = Number(s);
  if (!Number.isFinite(value)) throw new ChemError(`${label} is not a finite number.`);
  if (value < 0 && !opts.allowNegative) {
    throw new ChemError(`${label} cannot be negative.`, 'Amounts of substance and masses are physically non-negative.');
  }
  if (value === 0 && !opts.allowZero) {
    throw new ChemError(`${label} must be greater than zero.`, 'A zero amount gives no reaction and would cause a division by zero.');
  }
  if (opts.max !== undefined && value > opts.max) {
    throw new ChemError(`${label} must not exceed ${opts.max}.`);
  }
  const { sigFigs, ambiguous } = countSigFigs(s);
  return { value, sigFigs, text: s, ambiguous };
}

const SUP: Record<string, string> = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
const sup = (s: string) => s.split('').map((c) => SUP[c] ?? c).join('');

/** Round to n significant figures and format, keeping significant trailing zeros. */
export function formatSig(x: number, n: number): string {
  if (!Number.isFinite(x)) return String(x);
  n = Math.max(1, Math.min(15, Math.round(n)));
  if (x === 0) return n > 1 ? (0).toFixed(n - 1) : '0';
  const rounded = Number(x.toPrecision(n));
  const e = Math.floor(Math.log10(Math.abs(rounded)));
  const decimals = n - 1 - e;
  if (e >= -4 && e < 6 && decimals >= 0) return rounded.toFixed(decimals);
  if (decimals < 0 && e < 6) {
    // e.g. 987 to 2 s.f. → 9.9 × 10²  (writing "990" would be ambiguous)
    return sciNotation(rounded, n);
  }
  return sciNotation(rounded, n);
}

export function sciNotation(x: number, n: number): string {
  const [m, ex] = x.toExponential(n - 1).split('e');
  return `${m} × 10${sup(String(Number(ex)))}`;
}

/** Format an intermediate (unrounded) value: 6 significant figures, trailing zeros trimmed. */
export function fmt(x: number, sig = 6): string {
  if (!Number.isFinite(x)) return String(x);
  if (x === 0) return '0';
  const e = Math.floor(Math.log10(Math.abs(x)));
  if (e >= 6 || e < -4) return sciNotation(Number(x.toPrecision(sig)), sig).replace(/\.?0+ ×/, ' ×');
  const decimals = Math.max(0, sig - 1 - e);
  return Number(x.toFixed(decimals)).toString();
}

/** Molar masses are shown to 3 decimal places (g/mol). */
export const fmtMM = (x: number) => x.toFixed(3);

export function minSigFigs(...qs: { sigFigs: number }[]): number {
  return Math.min(...qs.map((q) => q.sigFigs));
}
