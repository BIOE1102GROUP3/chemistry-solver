import { splitState } from './formula';
import { getElement } from './elements';
import { lcmInt } from './rational';

export interface Cation {
  symbol: string; // "Na", "NH4", "H"
  name: string;
  charges: number[]; // possible charges
  /** charge assumed when the free metal is oxidized in aqueous displacement */
  defaultCharge: number;
  polyatomic?: boolean;
}

export interface Anion {
  formula: string; // "SO4", "Cl"
  name: string;
  charge: number;
  polyatomic: boolean;
  /** alternative spellings, e.g. C2H3O2 for acetate */
  aliases?: string[];
  acidName?: string;
}

const c = (symbol: string, name: string, charges: number[], defaultCharge = charges[0], polyatomic = false): Cation => ({
  symbol,
  name,
  charges,
  defaultCharge,
  polyatomic,
});

export const CATIONS: Cation[] = [
  c('NH4', 'ammonium', [1], 1, true),
  c('H', 'hydrogen', [1]),
  c('Li', 'lithium', [1]),
  c('Na', 'sodium', [1]),
  c('K', 'potassium', [1]),
  c('Rb', 'rubidium', [1]),
  c('Cs', 'cesium', [1]),
  c('Ag', 'silver', [1]),
  c('Be', 'beryllium', [2]),
  c('Mg', 'magnesium', [2]),
  c('Ca', 'calcium', [2]),
  c('Sr', 'strontium', [2]),
  c('Ba', 'barium', [2]),
  c('Zn', 'zinc', [2]),
  c('Cd', 'cadmium', [2]),
  c('Al', 'aluminum', [3]),
  c('Ga', 'gallium', [3]),
  c('Fe', 'iron', [2, 3], 2),
  c('Cu', 'copper', [1, 2], 2),
  c('Pb', 'lead', [2, 4], 2),
  c('Sn', 'tin', [2, 4], 2),
  c('Ni', 'nickel', [2, 3], 2),
  c('Co', 'cobalt', [2, 3], 2),
  c('Mn', 'manganese', [2, 3, 4], 2),
  c('Cr', 'chromium', [2, 3], 3),
  c('Hg', 'mercury', [2], 2),
  c('Au', 'gold', [1, 3], 3),
  c('Pt', 'platinum', [2, 4], 2),
];

const a = (formula: string, name: string, charge: number, acidName?: string, aliases?: string[]): Anion => ({
  formula,
  name,
  charge,
  polyatomic: !/^[A-Z][a-z]?$/.test(formula),
  acidName,
  aliases,
});

export const ANIONS: Anion[] = [
  a('F', 'fluoride', 1, 'hydrofluoric acid'),
  a('Cl', 'chloride', 1, 'hydrochloric acid'),
  a('Br', 'bromide', 1, 'hydrobromic acid'),
  a('I', 'iodide', 1, 'hydroiodic acid'),
  a('O', 'oxide', 2),
  a('S', 'sulfide', 2, 'hydrosulfuric acid'),
  a('N', 'nitride', 3),
  a('P', 'phosphide', 3),
  a('OH', 'hydroxide', 1),
  a('NO3', 'nitrate', 1, 'nitric acid'),
  a('NO2', 'nitrite', 1, 'nitrous acid'),
  a('SO4', 'sulfate', 2, 'sulfuric acid'),
  a('SO3', 'sulfite', 2, 'sulfurous acid'),
  a('HSO4', 'hydrogen sulfate', 1),
  a('CO3', 'carbonate', 2, 'carbonic acid'),
  a('HCO3', 'hydrogen carbonate (bicarbonate)', 1),
  a('PO4', 'phosphate', 3, 'phosphoric acid'),
  a('HPO4', 'hydrogen phosphate', 2),
  a('H2PO4', 'dihydrogen phosphate', 1),
  a('ClO4', 'perchlorate', 1, 'perchloric acid'),
  a('ClO3', 'chlorate', 1, 'chloric acid'),
  a('ClO2', 'chlorite', 1, 'chlorous acid'),
  a('ClO', 'hypochlorite', 1, 'hypochlorous acid'),
  a('BrO3', 'bromate', 1, 'bromic acid'),
  a('IO3', 'iodate', 1, 'iodic acid'),
  a('CH3COO', 'acetate', 1, 'acetic acid', ['C2H3O2']),
  a('CN', 'cyanide', 1, 'hydrocyanic acid'),
  a('SCN', 'thiocyanate', 1),
  a('MnO4', 'permanganate', 1),
  a('CrO4', 'chromate', 2),
  a('Cr2O7', 'dichromate', 2),
  a('C2O4', 'oxalate', 2, 'oxalic acid'),
];

export interface IonicParse {
  cation: Cation;
  cationCount: number;
  cationCharge: number;
  anion: Anion;
  anionCount: number;
  /** the hydrate water count, if any */
  hydrate?: number;
}

const byLengthDesc = <T,>(arr: T[], key: (t: T) => string) => [...arr].sort((x, y) => key(y).length - key(x).length);
const CATIONS_SORTED = byLengthDesc(CATIONS, (x) => x.symbol);
const ANION_FORMS: { anion: Anion; form: string }[] = byLengthDesc(
  ANIONS.flatMap((an) => [an.formula, ...(an.aliases ?? [])].map((form) => ({ anion: an, form }))),
  (x) => x.form,
);

function matchAnionPart(rest: string): { anion: Anion; count: number } | null {
  for (const { anion, form } of ANION_FORMS) {
    if (rest === form) return { anion, count: 1 };
    // (SO4)3
    const paren = rest.match(/^\((.+)\)(\d+)$/);
    if (paren && paren[1] === form) return { anion, count: parseInt(paren[2], 10) };
    // monatomic with subscript: Cl3, O3
    if (!anion.polyatomic) {
      const m = rest.match(/^([A-Z][a-z]?)(\d+)$/);
      if (m && m[1] === form) return { anion, count: parseInt(m[2], 10) };
    }
  }
  return null;
}

/**
 * Try to interpret a formula as an ionic compound / acid (cation + anion).
 * Returns null if the formula is molecular or unrecognized.
 */
export function parseIonic(raw: string): IonicParse | null {
  const { body } = splitState(raw);
  const [core, ...hyd] = body.replace(/\.(?=[0-9A-Z])/g, '·').split('·');
  let hydrate: number | undefined;
  if (hyd.length === 1) {
    const m = hyd[0].match(/^(\d*)H2O$/);
    if (!m) return null;
    hydrate = m[1] ? parseInt(m[1], 10) : 1;
  } else if (hyd.length > 1) return null;

  if (['H2O', 'H2O2', 'NH3', 'CH3COOH'].includes(core)) {
    if (core === 'CH3COOH') {
      const acetate = ANIONS.find((x) => x.formula === 'CH3COO')!;
      return { cation: CATIONS.find((x) => x.symbol === 'H')!, cationCount: 1, cationCharge: 1, anion: acetate, anionCount: 1 };
    }
    return null;
  }

  for (const cat of CATIONS_SORTED) {
    let rest: string | null = null;
    let count = 1;
    if (cat.polyatomic) {
      const pm = core.match(new RegExp(`^\\(${cat.symbol}\\)(\\d+)`));
      if (pm) {
        count = parseInt(pm[1], 10);
        rest = core.slice(pm[0].length);
      } else if (core.startsWith(cat.symbol)) {
        rest = core.slice(cat.symbol.length);
      }
    } else if (core.startsWith(cat.symbol) && !/^[a-z]/.test(core.slice(cat.symbol.length))) {
      rest = core.slice(cat.symbol.length);
      const m = rest.match(/^\d+/);
      if (m) {
        count = parseInt(m[0], 10);
        rest = rest.slice(m[0].length);
      }
    }
    if (rest === null || rest === '') continue;
    const an = matchAnionPart(rest);
    if (!an) continue;
    const totalNeg = an.anion.charge * an.count;
    if (totalNeg % count !== 0) continue;
    const q = totalNeg / count;
    if (!cat.charges.includes(q)) continue;
    // H + O / H + OH are not acids
    if (cat.symbol === 'H' && (an.anion.formula === 'O' || an.anion.formula === 'OH' || an.anion.formula === 'N' || an.anion.formula === 'P')) return null;
    return { cation: cat, cationCount: count, cationCharge: q, anion: an.anion, anionCount: an.count, hydrate };
  }
  return null;
}

/** Build the neutral formula from a cation and an anion, e.g. Al³⁺ + SO₄²⁻ → Al2(SO4)3 */
export function buildIonicFormula(cationSymbol: string, cationCharge: number, anion: Anion, polyCation = false): string {
  const l = lcmInt(cationCharge, anion.charge);
  const nc = l / cationCharge;
  const na = l / anion.charge;
  const catPart = nc === 1 ? cationSymbol : polyCation ? `(${cationSymbol})${nc}` : `${cationSymbol}${nc}`;
  const anPart = na === 1 ? anion.formula : anion.polyatomic ? `(${anion.formula})${na}` : `${anion.formula}${na}`;
  return `${catPart}${anPart}`;
}

export function findCation(symbol: string) {
  return CATIONS.find((x) => x.symbol === symbol);
}
export function findAnion(formula: string) {
  return ANIONS.find((x) => x.formula === formula || x.aliases?.includes(formula));
}

const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];

export function compoundName(p: IonicParse): string {
  if (p.cation.symbol === 'H' && p.anion.acidName) return p.anion.acidName;
  const cn = p.cation.charges.length > 1 ? `${p.cation.name}(${ROMAN[p.cationCharge]})` : p.cation.name;
  const base = `${cn} ${p.anion.name}`;
  return p.hydrate ? `${base} ${['', 'mono', 'di', 'tri', 'tetra', 'penta', 'hexa', 'hepta', 'octa', 'nona', 'deca'][p.hydrate] ?? p.hydrate + '-'}hydrate` : base;
}

// ───────────────────────── Activity series ─────────────────────────

/**
 * Metal activity series, most → least active.
 * Order follows the Module 5 reactivity series for the metals it lists
 * (Li, K, Ba, Ca, Na, Mg, Al, Zn, Fe, Ni, Sn, Pb, H, Cu, Hg, Ag) with
 * Sr, Mn, Cr, Cd, Co added from the standard textbook series, and
 * Pt above Au (standard reduction potentials: E°(Pt²⁺/Pt) = +1.18 V,
 * E°(Au³⁺/Au) = +1.50 V). Carbon and tungsten from the module chart are
 * not used for predictions — see the Source Audit.
 */
export const ACTIVITY_SERIES = ['Li', 'K', 'Ba', 'Sr', 'Ca', 'Na', 'Mg', 'Al', 'Mn', 'Zn', 'Cr', 'Fe', 'Cd', 'Co', 'Ni', 'Sn', 'Pb', 'H', 'Cu', 'Hg', 'Ag', 'Pt', 'Au'];

/** Metals reactive enough to displace hydrogen from cold water. */
export const REACTS_WITH_COLD_WATER = ['Li', 'K', 'Ba', 'Sr', 'Ca', 'Na'];

export function activityRank(sym: string): number {
  return ACTIVITY_SERIES.indexOf(sym);
}

// ───────────────────────── Solubility rules ─────────────────────────

export interface SolubilityVerdict {
  soluble: boolean | null; // null = rule not covered
  rule: string;
  slightly?: boolean;
}

const GROUP1 = ['Li', 'Na', 'K', 'Rb', 'Cs'];

/** Standard solubility rules for ionic compounds in water at 25 °C (additional reference data). */
export function solubility(cation: string, anionFormula: string): SolubilityVerdict {
  const an = findAnion(anionFormula)?.formula ?? anionFormula;
  if (cation === 'H') return { soluble: true, rule: 'Acids are soluble in water.' };
  if (GROUP1.includes(cation) || cation === 'NH4') return { soluble: true, rule: 'Compounds of Group 1 metals and ammonium (NH₄⁺) are soluble.' };
  if (['NO3', 'CH3COO', 'ClO3', 'ClO4', 'HCO3', 'MnO4'].includes(an)) return { soluble: true, rule: 'Nitrates, acetates, chlorates, perchlorates and hydrogen carbonates are soluble.' };
  if (['Cl', 'Br', 'I'].includes(an)) {
    if (['Ag', 'Pb', 'Hg', 'Cu'].includes(cation)) {
      return { soluble: false, rule: 'Chlorides, bromides and iodides are soluble except those of Ag⁺, Pb²⁺, Hg₂²⁺ and Cu⁺.', slightly: cation === 'Pb' };
    }
    return { soluble: true, rule: 'Chlorides, bromides and iodides are soluble (exceptions: Ag⁺, Pb²⁺, Hg₂²⁺, Cu⁺).' };
  }
  if (an === 'SO4') {
    if (['Ba', 'Sr', 'Pb', 'Ca', 'Ag', 'Hg'].includes(cation)) {
      return { soluble: false, rule: 'Sulfates are soluble except those of Ba²⁺, Sr²⁺, Pb²⁺, Hg₂²⁺ (Ca²⁺ and Ag⁺ only slightly soluble).', slightly: cation === 'Ca' || cation === 'Ag' };
    }
    return { soluble: true, rule: 'Sulfates are soluble (exceptions: Ba²⁺, Sr²⁺, Pb²⁺, Ca²⁺, Ag⁺, Hg₂²⁺).' };
  }
  if (an === 'F') {
    if (['Mg', 'Ca', 'Sr', 'Ba', 'Pb'].includes(cation)) return { soluble: false, rule: 'Fluorides of Mg²⁺, Ca²⁺, Sr²⁺, Ba²⁺ and Pb²⁺ are insoluble.' };
    return { soluble: true, rule: 'Most fluorides are soluble (exceptions: Mg²⁺, Ca²⁺, Sr²⁺, Ba²⁺, Pb²⁺).' };
  }
  if (an === 'OH') {
    if (['Ba', 'Sr'].includes(cation)) return { soluble: true, rule: 'Hydroxides are insoluble except Group 1, NH₄⁺, Ba²⁺ and Sr²⁺.' };
    return { soluble: false, rule: 'Hydroxides are insoluble except those of Group 1, NH₄⁺, Ba²⁺, Sr²⁺ (Ca²⁺ slightly soluble).', slightly: cation === 'Ca' };
  }
  if (['CO3', 'PO4', 'SO3', 'C2O4', 'HPO4'].includes(an)) return { soluble: false, rule: 'Carbonates, phosphates, sulfites and oxalates are insoluble except those of Group 1 and NH₄⁺.' };
  if (an === 'CrO4') {
    if (['Mg', 'Ca', 'Zn', 'Cu', 'Ni', 'Co'].includes(cation)) return { soluble: true, rule: 'Chromates are insoluble except Group 1, NH₄⁺, Mg²⁺, Ca²⁺ and some transition metals.' };
    return { soluble: false, rule: 'Chromates of Ba²⁺, Pb²⁺, Ag⁺ and most others are insoluble.' };
  }
  if (an === 'S') {
    if (['Ca', 'Sr', 'Ba', 'Mg'].includes(cation)) return { soluble: true, rule: 'Sulfides are insoluble except Group 1, Group 2 and NH₄⁺.' };
    return { soluble: false, rule: 'Sulfides are insoluble except those of Group 1, Group 2 and NH₄⁺.' };
  }
  if (an === 'O') return { soluble: false, rule: 'Metal oxides are generally insoluble (Group 1 and heavier Group 2 oxides react with water to form hydroxides).' };
  return { soluble: null, rule: 'Solubility of this combination is not covered by the implemented rules.' };
}

export const isGroup1 = (s: string) => GROUP1.includes(s);
export const isGroup2 = (s: string) => ['Be', 'Mg', 'Ca', 'Sr', 'Ba'].includes(s);
export const metalName = (s: string) => getElement(s)?.name.toLowerCase() ?? s;
