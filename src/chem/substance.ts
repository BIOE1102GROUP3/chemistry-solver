import { parseFormula, splitState, type PhysicalState } from './formula';
import { elementStandardState, getElement } from './elements';
import { parseIonic, solubility, type IonicParse } from './ions';

export type SubstanceKind =
  | 'metal'
  | 'nonmetal-element'
  | 'water'
  | 'acid'
  | 'base'
  | 'ammonia'
  | 'metal-oxide'
  | 'nonmetal-oxide'
  | 'salt'
  | 'hydrocarbon'
  | 'organic'
  | 'molecular';

export interface Substance {
  formula: string;
  kind: SubstanceKind;
  elements: string[];
  counts: Record<string, number>;
  ionic: IonicParse | null;
  /** the element symbol for elemental substances */
  element?: string;
  hydrate?: number;
}

export const KIND_LABEL: Record<SubstanceKind, string> = {
  metal: 'metal (element)',
  'nonmetal-element': 'nonmetal (element)',
  water: 'water',
  acid: 'acid',
  base: 'base (metal hydroxide)',
  ammonia: 'ammonia (base)',
  'metal-oxide': 'metal oxide (basic oxide)',
  'nonmetal-oxide': 'nonmetal oxide (acidic oxide)',
  salt: 'ionic compound (salt)',
  hydrocarbon: 'hydrocarbon',
  organic: 'organic compound (C, H, O)',
  molecular: 'molecular compound',
};

export function describe(raw: string): Substance {
  const p = parseFormula(raw);
  const formula = p.formula;
  const elements = p.order;
  const counts = p.counts;
  const base = { formula, elements, counts, hydrate: p.hydrateWater };
  if (elements.length === 1) {
    const el = elements[0];
    const info = getElement(el)!;
    return { ...base, ionic: null, element: el, kind: info.category === 'metal' ? 'metal' : 'nonmetal-element' };
  }
  if (p.core === 'H2O' && !p.hydrateWater) return { ...base, ionic: null, kind: 'water' };
  if (p.core === 'NH3') return { ...base, ionic: null, kind: 'ammonia' };
  const ionic = parseIonic(formula);
  if (ionic) {
    if (ionic.cation.symbol === 'H') return { ...base, ionic, kind: 'acid' };
    if (ionic.anion.formula === 'OH') return { ...base, ionic, kind: 'base' };
    if (ionic.anion.formula === 'O') return { ...base, ionic, kind: 'metal-oxide' };
    return { ...base, ionic, kind: 'salt' };
  }
  const coreEls = Object.keys(parseFormula(p.core).counts);
  if (coreEls.length === 2 && coreEls.includes('O')) {
    const other = coreEls.find((e) => e !== 'O')!;
    const cat = getElement(other)!.category;
    if (cat !== 'metal') return { ...base, ionic: null, kind: 'nonmetal-oxide' };
    return { ...base, ionic: null, kind: 'metal-oxide' };
  }
  if (coreEls.every((e) => e === 'C' || e === 'H') && coreEls.includes('C') && coreEls.includes('H')) {
    return { ...base, ionic: null, kind: 'hydrocarbon' };
  }
  if (coreEls.every((e) => ['C', 'H', 'O'].includes(e)) && coreEls.includes('C') && coreEls.includes('H')) {
    return { ...base, ionic: null, kind: 'organic' };
  }
  return { ...base, ionic: null, kind: 'molecular' };
}

const GASES = ['H2', 'O2', 'N2', 'F2', 'Cl2', 'CO2', 'CO', 'SO2', 'SO3', 'NH3', 'H2S', 'NO', 'NO2', 'N2O', 'CH4', 'C2H6', 'C3H8', 'C4H10', 'C2H4', 'C2H2', 'HCN'];
const LIQUIDS = ['H2O', 'Br2', 'Hg', 'C2H5OH', 'CH3OH', 'C6H6', 'C7H8', 'C8H18', 'H2O2'];

/** Best-effort physical state at room conditions (aqueous for dissolved ionic compounds). */
export function guessState(raw: string, context: 'aqueous' | 'pure' = 'aqueous'): PhysicalState | undefined {
  const { body } = splitState(raw);
  if (GASES.includes(body)) return 'g';
  if (LIQUIDS.includes(body)) return 'l';
  let s: Substance;
  try {
    s = describe(body);
  } catch {
    return undefined;
  }
  if (s.element) return elementStandardState(s.element);
  if (s.hydrate) return 's';
  if (s.kind === 'acid') return 'aq';
  if (s.kind === 'metal-oxide') return 's';
  if (s.kind === 'nonmetal-oxide') return undefined;
  if ((s.kind === 'salt' || s.kind === 'base') && s.ionic) {
    if (context === 'pure') return 's';
    const v = solubility(s.ionic.cation.symbol, s.ionic.anion.formula);
    if (v.soluble === true) return 'aq';
    if (v.soluble === false) return 's';
    return undefined;
  }
  return undefined;
}
