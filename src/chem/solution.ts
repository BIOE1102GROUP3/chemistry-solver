/**
 * Structured, UI-independent representation of a step-by-step solution.
 * Text strings may contain light markup that the UI renders:
 *   [[H2SO4]]  → chemical formula with subscripts
 *   **bold**   → emphasis
 */

export type MathPart = string | { frac: [string, string] };

export type Line =
  | { type: 'text'; text: string }
  | { type: 'math'; parts: MathPart[] }
  | { type: 'equation'; equation: string; label?: string }
  | { type: 'table'; head: string[]; rows: string[][]; align?: ('l' | 'r' | 'c')[] }
  | { type: 'note'; text: string; tone?: 'info' | 'warn' | 'ok' | 'error' };

export type StepKind =
  | 'given'
  | 'required'
  | 'principle'
  | 'formula'
  | 'substitution'
  | 'calculation'
  | 'answer'
  | 'explanation'
  | 'check';

export interface Step {
  kind: StepKind;
  title: string;
  lines: Line[];
}

export interface FinalAnswer {
  label: string;
  value: string;
  /** unrounded value for reference */
  raw?: string;
  note?: string;
}

export const text = (t: string): Line => ({ type: 'text', text: t });
export const math = (...parts: MathPart[]): Line => ({ type: 'math', parts });
export const frac = (num: string, den: string): MathPart => ({ frac: [num, den] });
export const note = (t: string, tone: 'info' | 'warn' | 'ok' | 'error' = 'info'): Line => ({ type: 'note', text: t, tone });
export const eqLine = (equation: string, label?: string): Line => ({ type: 'equation', equation, label });
export const table = (head: string[], rows: string[][], align?: ('l' | 'r' | 'c')[]): Line => ({
  type: 'table',
  head,
  rows,
  align,
});
export const step = (kind: StepKind, title: string, lines: Line[]): Step => ({ kind, title, lines });

/** Render a Line array to plain text (used by tests and the report generator). */
export function lineToPlain(l: Line): string {
  const strip = (s: string) => s.replace(/\[\[(.+?)\]\]/g, '$1').replace(/\*\*(.+?)\*\*/g, '$1');
  switch (l.type) {
    case 'text':
    case 'note':
      return strip(l.text);
    case 'equation':
      return strip(l.equation);
    case 'math':
      return l.parts.map((p) => (typeof p === 'string' ? strip(p) : `(${strip(p.frac[0])})/(${strip(p.frac[1])})`)).join(' ');
    case 'table':
      return [l.head.join(' | '), ...l.rows.map((r) => r.join(' | '))].map(strip).join('\n');
  }
}
