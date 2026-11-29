import { ChemError } from './formula';
import { parseEquation } from './equation';
import { balanceEquation, type BalanceResult } from './balance';
import { describe, KIND_LABEL, type Substance } from './substance';
import { activityRank, ACTIVITY_SERIES } from './ions';
import { HALOGEN_SERIES, getElement } from './elements';
import { predictProducts, type Prediction } from './predict';
import { TYPE_MAP, type ReactionType } from '../data/reactionTypes';

export interface Classification {
  type: ReactionType | null;
  secondary: ReactionType[];
  title: string;
  reasons: string[];
  warnings: string[];
  substances: { formula: string; side: 'reactant' | 'product'; kind: string }[];
  balance: BalanceResult | null;
  balanceError?: string;
  noReaction: boolean;
  /** For "no reaction" equations: what the prediction rules say */
  prediction?: Prediction;
}

const f = (s: string) => `[[${s}]]`;
const name = (s: string) => getElement(s)?.name.toLowerCase() ?? s;

function isOxide(s: Substance) {
  return s.kind === 'water' || s.kind === 'metal-oxide' || s.kind === 'nonmetal-oxide';
}

export function classifyEquation(raw: string): Classification {
  const eq = parseEquation(raw);
  const R = eq.reactants.map((s) => describe(s.formula));
  const P = eq.products.map((s) => describe(s.formula));
  const substances = [
    ...R.map((s) => ({ formula: s.formula, side: 'reactant' as const, kind: KIND_LABEL[s.kind] })),
    ...P.map((s) => ({ formula: s.formula, side: 'product' as const, kind: KIND_LABEL[s.kind] })),
  ];
  const warnings: string[] = [];

  if (eq.noReaction) {
    const pred = predictProducts(eq.reactants.map((r) => r.formula).join(' + '));
    const base: Classification = {
      type: pred.type ?? null,
      secondary: [],
      title: 'No reaction',
      reasons: [],
      warnings,
      substances,
      balance: null,
      noReaction: true,
      prediction: pred,
    };
    if (pred.status === 'no-reaction') {
      base.title = `No reaction (attempted ${TYPE_MAP[pred.type!].name.toLowerCase()})`;
      base.reasons = ['The implemented rules confirm that no reaction occurs:', ...pred.reasoning];
    } else if (pred.status === 'reaction') {
      base.title = 'Statement contradicts the reaction rules';
      base.reasons = [`The rules predict that a reaction **does** occur: ${pred.equation}`, ...pred.reasoning];
      warnings.push('The equation says "no reaction", but the activity series / solubility rules predict a reaction.');
    } else {
      base.title = 'No reaction (cannot be verified)';
      base.reasons = pred.reasoning;
    }
    return base;
  }

  let balance: BalanceResult | null = null;
  let balanceError: string | undefined;
  try {
    balance = balanceEquation(raw);
    if (!balance.wasAlreadyBalanced) warnings.push('The equation as entered is not balanced; the balanced form is shown below.');
  } catch (e) {
    balanceError = e instanceof ChemError ? e.message : String(e);
    warnings.push(`This equation cannot be balanced: ${balanceError}`);
  }

  const out = (type: ReactionType | null, title: string, reasons: string[], secondary: ReactionType[] = []): Classification => ({
    type,
    secondary,
    title,
    reasons,
    warnings,
    substances,
    balance,
    balanceError,
    noReaction: false,
  });

  const nR = R.length;
  const nP = P.length;
  const o2 = R.find((s) => s.formula === 'O2');
  const others = R.filter((s) => s.formula !== 'O2');

  // 1. Combustion
  if (o2 && others.length >= 1 && P.every(isOxide)) {
    const fuel = others[0];
    const reasons = [
      `Oxygen (${f('O2')}) is a reactant and every product is an oxide (${P.map((p) => f(p.formula)).join(', ')}).`,
    ];
    if (fuel.kind === 'hydrocarbon' || fuel.kind === 'organic') {
      const hasCO = P.some((p) => p.formula === 'CO');
      reasons.push(`${f(fuel.formula)} is a ${fuel.kind === 'hydrocarbon' ? 'hydrocarbon' : 'C/H/O organic compound'}; it burns to give ${hasCO ? 'CO (incomplete combustion, limited O₂)' : 'CO₂'} and H₂O.`);
      return out('combustion', 'Combustion', reasons);
    }
    const sec: ReactionType[] = nP === 1 ? ['synthesis'] : [];
    reasons.push(`${f(fuel.formula)} combines with oxygen${nP === 1 ? ' to form a single product, so it is also a synthesis (combination) reaction' : ''}.`);
    return out('combustion', 'Combustion', reasons, sec);
  }

  // 2. Neutralization
  const acid = R.find((s) => s.kind === 'acid');
  const base = R.find((s) => s.kind === 'base' || s.kind === 'ammonia' || s.kind === 'metal-oxide');
  const nmo = R.find((s) => s.kind === 'nonmetal-oxide');
  const hydroxide = R.find((s) => s.kind === 'base');
  const water = P.find((s) => s.kind === 'water');
  if (nR === 2 && acid && base) {
    if (base.kind === 'ammonia') {
      return out('neutralization', 'Neutralization', [
        `${f(acid.formula)} is an acid and ammonia (${f('NH3')}) is a base.`,
        'Ammonia accepts H⁺ to form the ammonium ion, giving an ammonium salt (no water is formed).',
      ], nP === 1 ? ['synthesis'] : []);
    }
    if (water) {
      return out('neutralization', 'Neutralization', [
        `${f(acid.formula)} is an acid and ${f(base.formula)} is a ${base.kind === 'metal-oxide' ? 'basic metal oxide' : 'base'}.`,
        `They react to form a salt (${P.filter((p) => p !== water).map((p) => f(p.formula)).join(', ')}) and water.`,
        ...(base.kind === 'base' ? ['The ions exchange partners (H⁺ + OH⁻ → H₂O), so every acid–base neutralization is also a double displacement (metathesis) reaction.'] : []),
      ], base.kind === 'base' ? ['double-displacement'] : []);
    }
  }
  if (nR === 2 && nmo && hydroxide && water) {
    return out('neutralization', 'Neutralization', [
      `${f(nmo.formula)} is an acidic nonmetal oxide and ${f(hydroxide.formula)} is a base.`,
      'Nonmetal oxide + base → salt + water.',
    ]);
  }

  // 3. Single displacement
  const elR = R.filter((s) => s.element);
  const elP = P.filter((s) => s.element);
  if (nR === 2 && nP === 2 && elR.length === 1 && elP.length === 1 && elR[0].element !== elP[0].element) {
    const A = elR[0].element!;
    const B = elP[0].element!;
    const compound = R.find((s) => !s.element)!;
    const reasons = [
      `A free element (${f(elR[0].formula)}) reacts with a compound (${f(compound.formula)}) and a different element (${f(elP[0].formula)}) is released.`,
      `${name(A)} takes the place of ${name(B)} in the compound — the pattern A + BY → AY + B.`,
    ];
    if (ACTIVITY_SERIES.includes(A) && ACTIVITY_SERIES.includes(B)) {
      if (activityRank(A) < activityRank(B)) {
        reasons.push(`Consistent with the activity series: ${name(A)} is above ${B === 'H' ? 'hydrogen' : name(B)}, so it can displace it.`);
      } else {
        warnings.push(`${name(A)} is BELOW ${B === 'H' ? 'hydrogen' : name(B)} in the activity series, so this displacement would not actually occur (no reaction).`);
      }
    } else if (HALOGEN_SERIES.includes(A) && HALOGEN_SERIES.includes(B)) {
      if (HALOGEN_SERIES.indexOf(A) < HALOGEN_SERIES.indexOf(B)) reasons.push(`Consistent with halogen reactivity (F₂ > Cl₂ > Br₂ > I₂): ${name(A)} is more reactive than ${name(B)}.`);
      else warnings.push(`${name(A)} is less reactive than ${name(B)}, so this displacement would not actually occur.`);
    }
    return out('single-displacement', 'Single Displacement (Replacement)', reasons);
  }

  // 4. Double displacement
  const ionicR = R.filter((s) => s.ionic);
  if (nR === 2 && ionicR.length === 2 && nP >= 2 && P.every((s) => !s.element)) {
    const [a, b] = ionicR;
    const reasons = [
      `Both reactants are ionic compounds: ${f(a.formula)} (${a.ionic!.cation.symbol}⁺/${a.ionic!.anion.name}) and ${f(b.formula)} (${b.ionic!.cation.symbol}⁺/${b.ionic!.anion.name}).`,
      'The cations and anions exchange partners — the pattern AX + BY → AY + BX.',
    ];
    if (P.some((p) => p.formula === 'CO2') && P.some((p) => p.kind === 'water')) {
      reasons.push('The exchange forms carbonic acid (H₂CO₃), which decomposes into H₂O + CO₂ — so three products appear.');
    }
    const ppt = eq.products.filter((p) => p.state === 's');
    if (ppt.length) reasons.push(`${ppt.map((p) => f(p.formula)).join(', ')} is a solid precipitate, which drives the reaction.`);
    return out('double-displacement', 'Double Displacement (Metathesis)', reasons);
  }

  // 5. Synthesis
  if (nR >= 2 && nP === 1) {
    return out('synthesis', 'Synthesis (Combination)', [
      `${nR} reactants (${R.map((s) => f(s.formula)).join(', ')}) combine into a single product, ${f(P[0].formula)}.`,
      'General form: A + B → AB.',
    ]);
  }

  // 6. Decomposition
  if (nR === 1 && nP >= 2) {
    return out('decomposition', 'Decomposition', [
      `A single compound, ${f(R[0].formula)}, breaks down into ${nP} simpler substances (${P.map((s) => f(s.formula)).join(', ')}).`,
      'General form: AB → A + B.',
    ]);
  }

  // Not one of the six
  const why: string[] = [`Structure: ${nR} reactant(s) → ${nP} product(s); ${elR.length} free element(s) among reactants, ${elP.length} among products.`];
  if (elR.length === 1 && acid && P.length >= 3) {
    why.push(`${f(elR[0].formula)} reacts with ${f(acid.formula)} by oxidation–reduction (e.g. a metal with an oxidizing acid such as HNO₃), producing several products. This does not fit any of the six basic patterns.`);
  } else {
    why.push('It does not match the reactant/product pattern of any of the six reaction types covered in Module 5.');
  }
  return out(null, 'Not one of the six basic types', why);
}
