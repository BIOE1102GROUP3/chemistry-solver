import { ChemError, type PhysicalState } from './formula';
import { parseEquation, parseReactantList, formatEquation } from './equation';
import { balanceSpecies } from './balance';
import { describe, guessState, type Substance } from './substance';
import {
  ACTIVITY_SERIES,
  REACTS_WITH_COLD_WATER,
  activityRank,
  buildIonicFormula,
  findAnion,
  findCation,
  isGroup1,
  isGroup2,
  solubility,
  type Anion,
} from './ions';
import { HALOGEN_SERIES, elementFormula, elementStandardState, getElement } from './elements';
import type { ReactionType } from '../data/reactionTypes';

export interface PredictedSpecies {
  formula: string;
  state?: PhysicalState;
}

export interface Prediction {
  status: 'reaction' | 'no-reaction' | 'unsupported';
  type?: ReactionType;
  secondary?: ReactionType[];
  rule: string;
  reactants: PredictedSpecies[];
  products: PredictedSpecies[];
  coefficients?: number[];
  /** balanced equation with markup */
  equation?: string;
  reasoning: string[];
  notes: string[];
}

export type OxygenSupply = 'excess' | 'limited';

const OXYACIDS: Record<string, string> = { CO2: 'H2CO3', SO2: 'H2SO3', SO3: 'H2SO4', N2O5: 'HNO3', N2O3: 'HNO2', P4O10: 'H3PO4', Cl2O7: 'HClO4' };
const OXIDE_TO_ANION: Record<string, string> = { CO2: 'CO3', SO2: 'SO3', SO3: 'SO4', N2O5: 'NO3', P4O10: 'PO4' };
const HALOGEN_SYMBOLS = ['F', 'Cl', 'Br', 'I'];

const sp = (formula: string, state?: PhysicalState): PredictedSpecies => ({ formula, state });
const f = (s: string) => `[[${s}]]`;
const elName = (s: string) => getElement(s)?.name.toLowerCase() ?? s;

function unsupported(reactants: PredictedSpecies[], rule: string, reasoning: string[], notes: string[] = []): Prediction {
  return { status: 'unsupported', rule, reactants, products: [], reasoning, notes };
}

function noReaction(reactants: PredictedSpecies[], type: ReactionType, rule: string, reasoning: string[], notes: string[] = []): Prediction {
  return {
    status: 'no-reaction',
    type,
    rule,
    reactants,
    products: [],
    equation: `${reactants.map((r) => f(r.formula + (r.state ? `(${r.state})` : ''))).join(' + ')} → no reaction`,
    reasoning,
    notes,
  };
}

function reaction(
  reactants: PredictedSpecies[],
  products: PredictedSpecies[],
  type: ReactionType,
  rule: string,
  reasoning: string[],
  notes: string[] = [],
  secondary: ReactionType[] = [],
): Prediction {
  const plain = `${reactants.map((r) => r.formula).join(' + ')} -> ${products.map((p) => p.formula).join(' + ')}`;
  const eq = parseEquation(plain);
  const coefficients = balanceSpecies(eq.reactants, eq.products);
  return {
    status: 'reaction',
    type,
    secondary,
    rule,
    reactants,
    products,
    coefficients,
    equation: formatEquation(reactants, products, coefficients),
    reasoning,
    notes,
  };
}

const anion = (formula: string): Anion => findAnion(formula)!;
const metalOxide = (metal: string, charge: number) => buildIonicFormula(metal, charge, anion('O'));

function saltState(cation: string, an: string): PhysicalState | undefined {
  const v = solubility(cation, an);
  return v.soluble === true ? 'aq' : v.soluble === false ? 's' : undefined;
}

function isHalogenElement(s: Substance) {
  return s.element !== undefined && HALOGEN_SYMBOLS.includes(s.element);
}

// ───────────────────────── Decomposition ─────────────────────────

function predictDecomposition(s: Substance): Prediction {
  const R = [sp(s.formula, s.hydrate ? 's' : guessState(s.formula, 'pure'))];
  if (s.hydrate) {
    const core = s.formula.split(/[·.]/)[0];
    return reaction(R, [sp(core, 's'), sp('H2O', 'g')], 'decomposition', 'Hydrate → salt + water', [
      `${f(s.formula)} is a hydrate: ${s.hydrate} water molecule(s) are bound per formula unit.`,
      'Heating drives off the water of hydration, leaving the anhydrous salt.',
    ]);
  }
  if (s.kind === 'water') {
    return reaction([sp('H2O', 'l')], [sp('H2', 'g'), sp('O2', 'g')], 'decomposition', 'Decomposition of water', [
      'Water is decomposed into its elements by electrolysis.',
    ]);
  }
  if (s.formula === 'H2O2') {
    return reaction([sp('H2O2', 'l')], [sp('H2O', 'l'), sp('O2', 'g')], 'decomposition', 'Hydrogen peroxide → water + oxygen', [
      'Hydrogen peroxide decomposes (catalysed by MnO₂ or light) into water and oxygen.',
    ]);
  }
  const io = s.ionic;
  if (io && io.cation.symbol !== 'H' && io.cation.symbol !== 'NH4') {
    const m = io.cation.symbol;
    const q = io.cationCharge;
    const an = io.anion.formula;
    if (an === 'HCO3') {
      if (isGroup1(m)) {
        return reaction(R, [sp(buildIonicFormula(m, 1, anion('CO3')), 's'), sp('H2O', 'g'), sp('CO2', 'g')], 'decomposition', 'Group IA bicarbonate → carbonate + H₂O + CO₂', [
          `${f(s.formula)} is a hydrogen carbonate (bicarbonate) of a Group IA metal.`,
          'On heating, Group IA bicarbonates give the metal carbonate, water and carbon dioxide (Module 5).',
        ]);
      }
      if (isGroup2(m)) {
        return reaction(R, [sp(metalOxide(m, 2), 's'), sp('H2O', 'g'), sp('CO2', 'g')], 'decomposition', 'Group IIA bicarbonate → metal oxide + H₂O + CO₂', [
          `${f(s.formula)} is a hydrogen carbonate of a Group IIA metal.`,
          'On strong heating, Group IIA bicarbonates give the metal oxide, water and carbon dioxide (Module 5).',
        ], ['On gentle heating the carbonate forms first (e.g. Ca(HCO₃)₂ → CaCO₃ + H₂O + CO₂); the oxide forms on stronger heating.']);
      }
    }
    if (an === 'CO3') {
      const notes: string[] = [];
      if (isGroup1(m) && m !== 'Li') {
        notes.push(`Caution: ${elName(m)} carbonate is thermally very stable and decomposes only at very high temperatures (well above its melting point). The pattern is shown as in Module 5, but it is not observed under ordinary laboratory heating.`);
      }
      return reaction(R, [sp(metalOxide(m, q), 's'), sp('CO2', 'g')], 'decomposition', 'Carbonate → metal oxide + CO₂', [
        `${f(s.formula)} is a metal carbonate.`,
        'Heating a metal carbonate releases carbon dioxide and leaves the metal oxide.',
      ], notes);
    }
    if (an === 'ClO3') {
      return reaction(R, [sp(buildIonicFormula(m, q, anion('Cl')), 's'), sp('O2', 'g')], 'decomposition', 'Chlorate → chloride + oxygen', [
        `${f(s.formula)} is a metal chlorate.`,
        'On heating (MnO₂ catalyst) a chlorate gives the metal chloride and oxygen gas.',
      ]);
    }
    if (an === 'O') {
      const notes: string[] = [];
      if (activityRank(m) >= 0 && activityRank(m) < activityRank('H')) {
        notes.push(`Caution: ${elName(m)} is an active metal, so its oxide is very stable. This decomposition is a textbook pattern only; in practice it needs extreme conditions. It occurs readily only for oxides of unreactive metals such as HgO and Ag₂O.`);
      }
      return reaction(R, [sp(m, elementStandardState(m)), sp('O2', 'g')], 'decomposition', 'Metal oxide → metal + oxygen', [
        `${f(s.formula)} is a metal oxide.`,
        'Heating decomposes it into the metal and oxygen gas.',
      ], notes);
    }
    if (['Cl', 'Br', 'I', 'F'].includes(an) && getElement(m)?.category === 'metal') {
      return reaction(R, [sp(m, elementStandardState(m)), sp(elementFormula(an), elementStandardState(an))], 'decomposition', 'Binary salt → elements (electrolysis)', [
        `${f(s.formula)} is a binary ionic compound of a metal and a halogen.`,
        'Electrolysis of the molten salt separates it into the metal and the halogen.',
      ], ['Requires electrolysis of the molten (liquid) compound; simple heating does not decompose it.']);
    }
  }
  return unsupported(R, 'Decomposition', [
    `No supported decomposition pattern matches ${f(s.formula)}.`,
    'Supported: hydrates, bicarbonates (IA, IIA), carbonates, chlorates, metal oxides, water, hydrogen peroxide and binary metal halides.',
  ]);
}

// ───────────────────────── Two reactants ─────────────────────────

function predictPair(a: Substance, b: Substance, oxygen: OxygenSupply): Prediction {
  const pick = (test: (s: Substance) => boolean): [Substance, Substance] | null =>
    test(a) ? [a, b] : test(b) ? [b, a] : null;
  const R = (x: Substance, y: Substance, sx?: PhysicalState, sy?: PhysicalState) => [
    sp(x.formula, sx ?? guessState(x.formula)),
    sp(y.formula, sy ?? guessState(y.formula)),
  ];

  // 1. Oxygen as a reactant → combustion / oxide formation
  let pr = pick((s) => s.formula === 'O2');
  if (pr) {
    const [o2, x] = pr;
    const reac = R(x, o2, undefined, 'g');
    if (x.kind === 'hydrocarbon' || x.kind === 'organic') {
      const co = oxygen === 'excess' ? 'CO2' : 'CO';
      return reaction(reac, [sp(co, 'g'), sp('H2O', 'g')], 'combustion', `Hydrocarbon/organic fuel + O₂ (${oxygen}) → ${co} + H₂O`, [
        `${f(x.formula)} contains only C, H${x.kind === 'organic' ? ' and O' : ''}, so it burns in oxygen.`,
        oxygen === 'excess'
          ? 'With excess (sufficient) oxygen, combustion is complete: all carbon → CO₂ and all hydrogen → H₂O.'
          : 'With limited oxygen, combustion is incomplete: carbon → CO (carbon monoxide) and hydrogen → H₂O.',
      ], ['Water is shown as a gas (g) because combustion occurs at high temperature.']);
    }
    if (x.element === 'C') {
      const co = oxygen === 'excess' ? 'CO2' : 'CO';
      return reaction(reac, [sp(co, 'g')], 'combustion', `Carbon + O₂ (${oxygen}) → ${co}`, [
        `Carbon burns in ${oxygen} oxygen to give ${co === 'CO2' ? 'carbon dioxide' : 'carbon monoxide'}.`,
        'Two reactants form one product, so this is also a synthesis (combination) reaction.',
      ], [], ['synthesis']);
    }
    if (x.element === 'S') {
      return reaction(reac, [sp('SO2', 'g')], 'combustion', 'Sulfur + O₂ → SO₂', ['Sulfur burns in oxygen to form sulfur dioxide (nonmetal + oxygen → nonmetal oxide).'], [], ['synthesis']);
    }
    if (x.formula === 'H2') {
      return reaction(R(x, o2, 'g', 'g'), [sp('H2O', 'l')], 'combustion', 'Hydrogen + O₂ → H₂O', ['Hydrogen burns in oxygen to form water (also a synthesis reaction).'], [], ['synthesis']);
    }
    if (x.element === 'P') {
      return reaction(reac, [sp('P4O10', 's')], 'combustion', 'Phosphorus + O₂ → P₄O₁₀', ['Phosphorus burns in excess oxygen to give tetraphosphorus decoxide.'], oxygen === 'limited' ? ['With limited oxygen, P₄O₆ can form instead.'] : [], ['synthesis']);
    }
    if (x.kind === 'metal') {
      const cat = findCation(x.element!);
      if (cat && cat.charges.length === 1 && cat.symbol !== 'H') {
        return reaction(R(x, o2, 's', 'g'), [sp(metalOxide(x.element!, cat.charges[0]), 's')], 'synthesis', 'Metal + oxygen → metal oxide', [
          `${f(x.formula)} is a metal that forms only the ${cat.charges[0]}+ ion, and oxygen forms O²⁻.`,
          `The neutral compound is ${f(metalOxide(x.element!, cat.charges[0]))}. Burning a metal in oxygen is also a combustion reaction.`,
        ], [], ['combustion']);
      }
      return unsupported(reac, 'Metal + oxygen', [
        `${elName(x.element!)} has more than one common oxidation state (e.g. ${cat ? cat.charges.map((q) => `${q}+`).join(', ') : 'variable'}), so its oxide cannot be predicted reliably from these rules.`,
        'Enter the full equation in the classifier or balancer instead (e.g. 4Fe + 3O2 → 2Fe2O3).',
      ]);
    }
    return unsupported(reac, 'Reaction with oxygen', [`Combustion products of ${f(x.formula)} are not covered by the implemented rules (only C/H/O fuels, C, S, H₂, P and fixed-charge metals).`]);
  }

  // 2. Metal + nonmetal element → binary compound
  pr = pick((s) => s.kind === 'metal');
  if (pr && pr[1].kind === 'nonmetal-element' && ['F', 'Cl', 'Br', 'I', 'S', 'N'].includes(pr[1].element!)) {
    const [m, nm] = pr;
    const cat = findCation(m.element!);
    const reac = R(m, nm, 's', elementStandardState(nm.element!));
    if (!cat || cat.charges.length !== 1) {
      return unsupported(reac, 'Metal + nonmetal', [
        `${elName(m.element!)} forms ions with different charges${cat ? ` (${cat.charges.map((q) => `${q}+`).join(' or ')})` : ''}, so the product formula is ambiguous.`,
        'Write the full equation with the intended product and use the classifier/balancer.',
      ]);
    }
    const an = anion(nm.element!);
    const prod = buildIonicFormula(m.element!, cat.charges[0], an);
    return reaction(reac, [sp(prod, 's')], 'synthesis', 'Metal + nonmetal → binary compound', [
      `${f(m.formula)} is a metal (forms ${cat.charges[0]}+ ions) and ${f(nm.formula)} is a nonmetal (forms ${an.charge}− ${an.name} ions).`,
      `Combining the ions in the ratio that gives zero total charge gives ${f(prod)}.`,
    ]);
  }

  // 3. Hydrogen + nonmetal
  pr = pick((s) => s.formula === 'H2');
  if (pr && pr[1].kind === 'nonmetal-element') {
    const [h, x] = pr;
    if (isHalogenElement(x)) {
      const prod = `H${x.element}`;
      return reaction(R(h, x, 'g', elementStandardState(x.element!)), [sp(prod, 'g')], 'synthesis', 'Hydrogen + halogen → hydrogen halide', [`Hydrogen combines with ${elName(x.element!)} to form ${f(prod)}.`]);
    }
    if (x.element === 'N') {
      return reaction(R(h, x, 'g', 'g'), [sp('NH3', 'g')], 'synthesis', 'Nitrogen + hydrogen → ammonia', ['Nitrogen and hydrogen combine to form ammonia (Haber process).']);
    }
  }

  // 4./5./6. Oxides with water / with each other
  pr = pick((s) => s.kind === 'water');
  if (pr) {
    const [, x] = pr;
    if (x.kind === 'metal-oxide' && x.ionic) {
      const m = x.ionic.cation.symbol;
      const reac = R(x, pr[0], 's', 'l');
      if ((isGroup1(m) || isGroup2(m)) && m !== 'Be') {
        const prod = buildIonicFormula(m, x.ionic.cationCharge, anion('OH'));
        return reaction(reac, [sp(prod, saltState(m, 'OH') ?? 'aq')], 'synthesis', 'Metal oxide + water → metal hydroxide (base)', [
          `${f(x.formula)} is a basic metal oxide of a Group ${isGroup1(m) ? 'IA' : 'IIA'} metal.`,
          `It combines with water to form the base ${f(prod)}.`,
        ]);
      }
      return noReaction(reac, 'synthesis', 'Metal oxide + water', [`${f(x.formula)} is an insoluble metal oxide that does not react appreciably with water.`]);
    }
    if (x.kind === 'nonmetal-oxide' && OXYACIDS[x.formula]) {
      const acid = OXYACIDS[x.formula];
      return reaction(R(x, pr[0], undefined, 'l'), [sp(acid, 'aq')], 'synthesis', 'Nonmetal oxide + water → oxyacid', [
        `${f(x.formula)} is an acidic (nonmetal) oxide.`,
        `It combines with water to form the oxyacid ${f(acid)}.`,
      ]);
    }
    if (x.kind === 'metal') {
      const m = x.element!;
      const reac = R(x, pr[0], 's', 'l');
      if (REACTS_WITH_COLD_WATER.includes(m)) {
        const q = findCation(m)!.charges[0];
        const hyd = buildIonicFormula(m, q, anion('OH'));
        return reaction(reac, [sp(hyd, saltState(m, 'OH') ?? 'aq'), sp('H2', 'g')], 'single-displacement', 'Very active metal + water → hydroxide + H₂', [
          `${elName(m)} is one of the most active metals (${REACTS_WITH_COLD_WATER.join(', ')}) and displaces hydrogen from cold water.`,
          `Products: the metal hydroxide ${f(hyd)} and hydrogen gas.`,
        ]);
      }
      if (ACTIVITY_SERIES.includes(m)) {
        return noReaction(reac, 'single-displacement', 'Metal + cold water', [
          `${elName(m)} is not active enough to displace hydrogen from cold water (only ${REACTS_WITH_COLD_WATER.join(', ')} do).`,
        ], activityRank(m) < activityRank('H') ? ['Some moderately active metals (e.g. Mg, Al, Zn, Fe) react with steam to form the metal oxide and H₂ — not modelled here.'] : []);
      }
    }
  }
  pr = pick((s) => s.kind === 'metal-oxide');
  if (pr && pr[1].kind === 'nonmetal-oxide' && OXIDE_TO_ANION[pr[1].formula] && pr[0].ionic) {
    const [mo, nmo] = pr;
    const m = mo.ionic!.cation.symbol;
    const an = anion(OXIDE_TO_ANION[nmo.formula]);
    const prod = buildIonicFormula(m, mo.ionic!.cationCharge, an);
    return reaction(R(mo, nmo, 's'), [sp(prod, 's')], 'synthesis', 'Metal oxide + nonmetal oxide → salt', [
      `The basic oxide ${f(mo.formula)} combines with the acidic oxide ${f(nmo.formula)}.`,
      `${f(nmo.formula)} becomes the ${an.name} ion, giving the salt ${f(prod)}.`,
    ]);
  }

  // 7. Acids
  pr = pick((s) => s.kind === 'acid');
  if (pr) {
    const [acid, x] = pr;
    const an = acid.ionic!.anion;
    // metal + acid
    if (x.kind === 'metal') {
      const m = x.element!;
      const reac = R(x, acid, 's', 'aq');
      if (['NO3', 'ClO3', 'ClO4', 'MnO4', 'Cr2O7'].includes(an.formula)) {
        return unsupported(reac, 'Metal + oxidizing acid', [
          `${f(acid.formula)} is an oxidizing acid. Metals react with it by oxidation–reduction and usually release ${an.formula === 'NO3' ? 'NO or NO₂' : 'other reduction products'} rather than H₂ — e.g. 3Cu + 8HNO₃ → 3Cu(NO₃)₂ + 2NO + 4H₂O (Module 5, Example 3).`,
          'The products depend on concentration and temperature, so they are not predicted by the simple displacement rules.',
        ]);
      }
      if (!ACTIVITY_SERIES.includes(m)) return unsupported(reac, 'Metal + acid', [`${elName(m)} is not in the implemented activity series.`]);
      if (activityRank(m) < activityRank('H')) {
        const q = findCation(m)!.defaultCharge;
        const salt = buildIonicFormula(m, q, an);
        return reaction(reac, [sp(salt, saltState(m, an.formula) ?? 'aq'), sp('H2', 'g')], 'single-displacement', 'Metal above H + acid → salt + H₂', [
          `${elName(m)} is above hydrogen in the activity series, so it displaces hydrogen from the acid.`,
          `The metal forms ${m}${q > 1 ? q : ''}+ ions which pair with ${an.name} to give ${f(salt)}; hydrogen is released as H₂ gas.`,
        ], findCation(m)!.charges.length > 1 ? [`${elName(m)} is assumed to form its ${q}+ ion, which is the ion formed with non-oxidizing acids.`] : []);
      }
      return noReaction(reac, 'single-displacement', 'Metal below H + acid', [
        `${elName(m)} is below hydrogen in the activity series, so it cannot displace hydrogen from ${f(acid.formula)}.`,
      ]);
    }
    if (x.kind === 'base' && x.ionic) {
      const salt = buildIonicFormula(x.ionic.cation.symbol, x.ionic.cationCharge, an, x.ionic.cation.polyatomic);
      return reaction(R(acid, x, 'aq'), [sp(salt, saltState(x.ionic.cation.symbol, an.formula)), sp('H2O', 'l')], 'neutralization', 'Acid + base → salt + water', [
        `${f(acid.formula)} is an acid (provides H⁺) and ${f(x.formula)} is a base (provides OH⁻).`,
        `H⁺ + OH⁻ → H₂O; the remaining ions ${x.ionic.cation.symbol}${x.ionic.cationCharge > 1 ? x.ionic.cationCharge : ''}+ and ${an.name} form the salt ${f(salt)}.`,
      ], [], ['double-displacement']);
    }
    if (x.kind === 'ammonia') {
      const salt = buildIonicFormula('NH4', 1, an, true);
      return reaction(R(x, acid, 'g', 'aq'), [sp(salt, 'aq')], 'neutralization', 'Ammonia + acid → ammonium salt', [
        `Ammonia is a base: it accepts H⁺ from ${f(acid.formula)} to become NH₄⁺.`,
        `The ammonium ion pairs with ${an.name} to form ${f(salt)}. No water forms in this neutralization.`,
      ], [], ['synthesis']);
    }
    if (x.kind === 'metal-oxide' && x.ionic) {
      const salt = buildIonicFormula(x.ionic.cation.symbol, x.ionic.cationCharge, an);
      return reaction(R(x, acid, 's', 'aq'), [sp(salt, saltState(x.ionic.cation.symbol, an.formula)), sp('H2O', 'l')], 'neutralization', 'Metal oxide + acid → salt + water', [
        `${f(x.formula)} is a basic oxide; it neutralizes the acid ${f(acid.formula)}.`,
        `Products: the salt ${f(salt)} and water.`,
      ]);
    }
    if (x.kind === 'salt' && x.ionic) {
      const xa = x.ionic.anion.formula;
      const m = x.ionic.cation.symbol;
      const salt = buildIonicFormula(m, x.ionic.cationCharge, an, x.ionic.cation.polyatomic);
      const gas: Record<string, PredictedSpecies[]> = {
        CO3: [sp('H2O', 'l'), sp('CO2', 'g')],
        HCO3: [sp('H2O', 'l'), sp('CO2', 'g')],
        SO3: [sp('H2O', 'l'), sp('SO2', 'g')],
        S: [sp('H2S', 'g')],
      };
      if (gas[xa] && xa !== an.formula) {
        return reaction(R(x, acid, guessState(x.formula), 'aq'), [sp(salt, saltState(m, an.formula)), ...gas[xa]], 'double-displacement', `${x.ionic.anion.name} + acid → salt + ${xa === 'S' ? 'H₂S' : xa === 'SO3' ? 'H₂O + SO₂' : 'H₂O + CO₂'}`, [
          `The ions exchange partners: H⁺ pairs with ${x.ionic.anion.name} and ${m}${x.ionic.cationCharge > 1 ? x.ionic.cationCharge : ''}+ pairs with ${an.name}.`,
          xa === 'CO3' || xa === 'HCO3'
            ? 'The carbonic acid formed (H₂CO₃) is unstable and decomposes into water and carbon dioxide gas — the gas drives the reaction (Module 5).'
            : xa === 'SO3'
              ? 'Sulfurous acid (H₂SO₃) decomposes into water and sulfur dioxide gas.'
              : 'Hydrogen sulfide gas escapes, driving the reaction.',
        ]);
      }
    }
  }

  // 8. Nonmetal oxide + base
  pr = pick((s) => s.kind === 'nonmetal-oxide');
  if (pr && pr[1].kind === 'base' && OXIDE_TO_ANION[pr[0].formula] && pr[1].ionic) {
    const [nmo, base] = pr;
    const an = anion(OXIDE_TO_ANION[nmo.formula]);
    const m = base.ionic!.cation.symbol;
    const salt = buildIonicFormula(m, base.ionic!.cationCharge, an, base.ionic!.cation.polyatomic);
    return reaction(R(nmo, base, undefined, 'aq'), [sp(salt, saltState(m, an.formula)), sp('H2O', 'l')], 'neutralization', 'Nonmetal oxide + base → salt + water', [
      `${f(nmo.formula)} is an acidic oxide; it neutralizes the base ${f(base.formula)}.`,
      `It becomes the ${an.name} ion, giving the salt ${f(salt)} and water.`,
    ]);
  }

  // 9. Metal + salt (metal displacement)
  pr = pick((s) => s.kind === 'metal');
  if (pr && (pr[1].kind === 'salt' || pr[1].kind === 'base') && pr[1].ionic) {
    const [metal, salt] = pr;
    const A = metal.element!;
    const B = salt.ionic!.cation.symbol;
    const an = salt.ionic!.anion;
    const reac = R(metal, salt, 's', guessState(salt.formula));
    if (B === 'NH4') return unsupported(reac, 'Metal + ammonium salt', ['Ammonium salts are not covered by the metal activity series.']);
    if (!ACTIVITY_SERIES.includes(A) || !ACTIVITY_SERIES.includes(B)) {
      return unsupported(reac, 'Metal displacement', [`${!ACTIVITY_SERIES.includes(A) ? elName(A) : elName(B)} is not in the implemented activity series.`]);
    }
    if (A === B) return noReaction(reac, 'single-displacement', 'Same metal', ['The metal is the same as the metal in the compound; nothing is displaced.']);
    if (REACTS_WITH_COLD_WATER.includes(A)) {
      return unsupported(reac, 'Very active metal in aqueous solution', [
        `${elName(A)} reacts violently with the water of the solution first (forming ${elName(A)} hydroxide and H₂) instead of simply displacing ${elName(B)}.`,
        'The overall products depend on the follow-up reaction of the hydroxide, so a simple displacement equation would be misleading.',
      ]);
    }
    if (activityRank(A) < activityRank(B)) {
      const q = findCation(A)!.defaultCharge;
      const newSalt = buildIonicFormula(A, q, an);
      const notes: string[] = [];
      if (findCation(A)!.charges.length > 1) notes.push(`${elName(A)} is assumed to form ${A}${q}+ in aqueous displacement (e.g. Fe → Fe²⁺).`);
      if (salt.ionic!.anion.formula !== 'OH' && solubility(B, an.formula).soluble === false) notes.push(`${f(salt.formula)} is insoluble in water, so in practice the reaction is very slow; the prediction assumes the ions are available in solution.`);
      return reaction(reac, [sp(newSalt, saltState(A, an.formula) ?? 'aq'), sp(B, elementStandardState(B))], 'single-displacement', 'Active metal + salt of a less active metal', [
        `In the activity series ${elName(A)} (position ${activityRank(A) + 1}) is above ${elName(B)} (position ${activityRank(B) + 1}).`,
        `The more active metal ${A} gives up electrons and displaces ${B}${salt.ionic!.cationCharge}+ from solution: ${f(newSalt)} forms and ${elName(B)} metal is deposited.`,
      ], notes);
    }
    return noReaction(reac, 'single-displacement', 'Less active metal + salt of a more active metal', [
      `${elName(A)} is below ${elName(B)} in the activity series, so it cannot displace ${elName(B)} from ${f(salt.formula)} (Module 5: Zn + MgSO₄ → no reaction).`,
    ]);
  }

  // 10. Halogen + halide salt
  pr = pick((s) => isHalogenElement(s));
  if (pr && (pr[1].kind === 'salt' || pr[1].kind === 'acid') && pr[1].ionic && HALOGEN_SYMBOLS.includes(pr[1].ionic.anion.formula)) {
    const [hal, salt] = pr;
    const X = hal.element!;
    const Y = salt.ionic!.anion.formula;
    const reac = R(hal, salt, elementStandardState(X), 'aq');
    if (X === Y) return noReaction(reac, 'single-displacement', 'Same halogen', ['The halogen is the same as the halide in the compound.']);
    if (HALOGEN_SERIES.indexOf(X) < HALOGEN_SERIES.indexOf(Y)) {
      const m = salt.ionic!.cation.symbol;
      const newSalt = buildIonicFormula(m, salt.ionic!.cationCharge, anion(X), salt.ionic!.cation.polyatomic);
      return reaction(reac, [sp(newSalt, saltState(m, X) ?? 'aq'), sp(`${Y}2`, Y === 'Br' || Y === 'I' ? 'aq' : 'g')], 'single-displacement', 'More reactive halogen + halide', [
        `Halogen reactivity: F₂ > Cl₂ > Br₂ > I₂. ${elName(X)} is more reactive than ${elName(Y)}.`,
        `${elName(X)} displaces the ${Y}⁻ ion, forming ${f(newSalt)} and releasing ${f(`${Y}2`)}.`,
      ], X === 'F' ? ['In practice F₂ also reacts vigorously with water itself.'] : []);
    }
    return noReaction(reac, 'single-displacement', 'Less reactive halogen + halide', [
      `${elName(X)} is less reactive than ${elName(Y)} (F₂ > Cl₂ > Br₂ > I₂), so it cannot displace ${Y}⁻ (Module 5: I₂ + NaBr → no reaction).`,
    ]);
  }

  // 11. Generic metathesis between two ionic compounds (salt/base/acid)
  const ionicKinds = ['salt', 'base', 'acid'];
  if (ionicKinds.includes(a.kind) && ionicKinds.includes(b.kind) && a.ionic && b.ionic) {
    return predictMetathesis(a, b);
  }

  return unsupported(R(a, b), 'No matching pattern', [
    `The combination ${f(a.formula)} + ${f(b.formula)} does not match any of the implemented reaction patterns, so the products are not predicted.`,
    'Rather than guess, enter the complete equation in the classifier (it can still classify and balance it).',
  ]);
}

function predictMetathesis(a: Substance, b: Substance): Prediction {
  const A = a.ionic!;
  const B = b.ionic!;
  const reac = [sp(a.formula, guessState(a.formula)), sp(b.formula, guessState(b.formula))];
  if (A.cation.symbol === B.cation.symbol || A.anion.formula === B.anion.formula) {
    return noReaction(reac, 'double-displacement', 'No exchange possible', ['Both compounds share the same cation or anion, so exchanging partners produces the same compounds.']);
  }
  // products: A.cation + B.anion, B.cation + A.anion
  const pairs: [typeof A, typeof B][] = [
    [A, B],
    [B, A],
  ];
  const products: PredictedSpecies[] = [];
  const reasons: string[] = [
    `The cations exchange partners: ${A.cation.symbol} pairs with ${B.anion.name} and ${B.cation.symbol} pairs with ${A.anion.name}.`,
  ];
  let driving = false;
  for (const [cat, an] of pairs) {
    const c = cat.cation.symbol;
    const x = an.anion.formula;
    if (c === 'H' && x === 'OH') {
      products.push(sp('H2O', 'l'));
      driving = true;
      reasons.push('H⁺ + OH⁻ form water (driving force).');
      continue;
    }
    if (c === 'NH4' && x === 'OH') {
      products.push(sp('NH3', 'g'), sp('H2O', 'l'));
      driving = true;
      reasons.push('NH₄OH decomposes to ammonia gas and water (driving force).');
      continue;
    }
    if (c === 'H' && (x === 'CO3' || x === 'HCO3')) {
      products.push(sp('H2O', 'l'), sp('CO2', 'g'));
      driving = true;
      reasons.push('H₂CO₃ decomposes into water and CO₂ gas (driving force).');
      continue;
    }
    if (c === 'Ag' && x === 'OH') {
      return unsupported(reac, 'Silver + hydroxide', ['Silver hydroxide is unstable and converts to Ag₂O; this case is not modelled.']);
    }
    const formula = buildIonicFormula(c, cat.cationCharge, an.anion, cat.cation.polyatomic);
    const v = solubility(c, x);
    if (v.soluble === null) {
      return unsupported(reac, 'Double displacement', [...reasons, `The solubility of ${f(formula)} is not covered by the implemented solubility rules, so whether a reaction occurs cannot be decided.`]);
    }
    if (c === 'H' && x === 'S') {
      products.push(sp('H2S', 'g'));
      driving = true;
      reasons.push('H₂S gas escapes (driving force).');
      continue;
    }
    products.push(sp(formula, v.soluble ? 'aq' : 's'));
    if (!v.soluble) {
      driving = true;
      reasons.push(`${f(formula)} is insoluble → it forms a **precipitate**. Rule: ${v.rule}${v.slightly ? ' (only slightly soluble)' : ''}`);
    } else {
      reasons.push(`${f(formula)} is soluble (${v.rule}).`);
    }
  }
  const hasAcid = a.kind === 'acid' || b.kind === 'acid';
  const hasBase = a.kind === 'base' || b.kind === 'base';
  if (!driving) {
    return noReaction(reac, 'double-displacement', 'No precipitate, gas or water', [
      ...reasons,
      'No precipitate, gas or water forms — all ions simply remain dissolved in solution, so no net reaction occurs.',
    ]);
  }
  const notes: string[] = [];
  reac.forEach((r) => {
    if (r.state === 's') notes.push(`${f(r.formula)} is itself insoluble; the prediction assumes it is supplied in a form that can react.`);
  });
  if (hasAcid && hasBase) {
    return reaction(reac, products, 'neutralization', 'Acid + base → salt + water', reasons, notes, ['double-displacement']);
  }
  return reaction(reac, products, 'double-displacement', 'Double displacement (metathesis)', reasons, notes);
}

/** Predict the products of a reaction from its reactants. */
export function predictProducts(raw: string, oxygen: OxygenSupply = 'excess'): Prediction {
  const list = parseReactantList(raw);
  if (list.length > 2) {
    return unsupported(list.map((s) => sp(s.formula, s.state)), 'Too many reactants', ['Product prediction supports one reactant (decomposition) or two reactants.']);
  }
  const subs = list.map((s) => describe(s.formula));
  if (subs.length === 2 && subs[0].formula === subs[1].formula) throw new ChemError('The same substance was entered twice.');
  try {
    return subs.length === 1 ? predictDecomposition(subs[0]) : predictPair(subs[0], subs[1], oxygen);
  } catch (e) {
    if (e instanceof ChemError) {
      return unsupported(list.map((s) => sp(s.formula, s.state)), 'Could not balance prediction', [e.message]);
    }
    throw e;
  }
}
