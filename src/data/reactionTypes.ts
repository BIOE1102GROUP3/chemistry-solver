export type ReactionType =
  | 'synthesis'
  | 'decomposition'
  | 'single-displacement'
  | 'double-displacement'
  | 'neutralization'
  | 'combustion';

export interface ReactionTypeInfo {
  id: ReactionType;
  name: string;
  alias: string;
  definition: string;
  generalForm: string;
  patterns: { pattern: string; example: string }[];
  identify: string;
}

/** Definitions and examples follow Module 5 (examples corrected where the audit found errors). */
export const REACTION_TYPES: ReactionTypeInfo[] = [
  {
    id: 'synthesis',
    name: 'Synthesis',
    alias: 'Combination',
    definition: 'Two or more elements or compounds (reactants) combine to form a single compound (product).',
    generalForm: 'A + B → AB',
    patterns: [
      { pattern: 'Metal + nonmetal → binary compound', example: '4Al(s) + 3O2(g) → 2Al2O3(s)' },
      { pattern: 'Nonmetal + oxygen → nonmetal oxide', example: 'C(s) + O2(g) → CO2(g)' },
      { pattern: 'Metal oxide + water → metal hydroxide (base)', example: 'CaO(s) + H2O(l) → Ca(OH)2(aq)' },
      { pattern: 'Nonmetal oxide + water → oxyacid', example: 'SO2(g) + H2O(l) → H2SO3(aq)' },
      { pattern: 'Metal oxide + nonmetal oxide → salt', example: 'CaO(s) + SO2(g) → CaSO3(s)' },
    ],
    identify: 'Several reactants, exactly one product.',
  },
  {
    id: 'decomposition',
    name: 'Decomposition',
    alias: 'Analysis',
    definition: 'A single compound breaks down into two or more simpler substances (usually on heating, Δ, or by electrolysis).',
    generalForm: 'AB → A + B',
    patterns: [
      { pattern: 'Hydrate → salt + water', example: 'CuSO4·5H2O(s) → CuSO4(s) + 5H2O(g)' },
      { pattern: 'Group IA bicarbonate → carbonate + H2O + CO2', example: '2KHCO3(s) → K2CO3(s) + H2O(g) + CO2(g)' },
      { pattern: 'Group IIA bicarbonate → metal oxide + H2O + CO2', example: 'Mg(HCO3)2(s) → MgO(s) + H2O(g) + 2CO2(g)' },
      { pattern: 'Carbonate → metal oxide + CO2', example: 'CaCO3(s) → CaO(s) + CO2(g)' },
      { pattern: 'Chlorate → chloride + oxygen', example: '2KClO3(s) → 2KCl(s) + 3O2(g)' },
      { pattern: 'Metal oxide → metal + oxygen', example: '2HgO(s) → 2Hg(l) + O2(g)' },
      { pattern: 'Decomposition of water (electrolysis)', example: '2H2O(l) → 2H2(g) + O2(g)' },
    ],
    identify: 'Exactly one reactant, two or more products.',
  },
  {
    id: 'single-displacement',
    name: 'Single Displacement',
    alias: 'Replacement',
    definition: 'A more active element replaces a less active element in a compound. A less active element cannot displace a more active one (see activity series / halogen order).',
    generalForm: 'A + BY → AY + B',
    patterns: [
      { pattern: 'Active metal + salt of less active metal', example: 'Fe(s) + CuSO4(aq) → FeSO4(aq) + Cu(s)' },
      { pattern: 'Less active metal + salt of more active metal', example: 'Zn(s) + MgSO4(aq) → no reaction' },
      { pattern: 'Metal above H + acid → salt + H2', example: '2Al(s) + 6HCl(aq) → 2AlCl3(aq) + 3H2(g)' },
      { pattern: 'Halogen + less reactive halide', example: 'Cl2(g) + 2NaBr(aq) → 2NaCl(aq) + Br2(aq)' },
      { pattern: 'Halogen + more reactive halide', example: 'I2(s) + NaBr(aq) → no reaction' },
    ],
    identify: 'One element + one compound → a different element + a different compound.',
  },
  {
    id: 'double-displacement',
    name: 'Double Displacement',
    alias: 'Metathesis',
    definition: 'The positive ions of two compounds exchange partners with the negative ions to form two new compounds. A reaction occurs when a precipitate, a gas, or water forms.',
    generalForm: 'AX + BY → AY + BX',
    patterns: [
      { pattern: 'Precipitation', example: 'AgNO3(aq) + HCl(aq) → AgCl(s) + HNO3(aq)' },
      { pattern: 'Precipitation', example: 'Na2SO4(aq) + Pb(NO3)2(aq) → 2NaNO3(aq) + PbSO4(s)' },
      { pattern: 'Carbonate + acid → salt + H2O + CO2', example: 'CaCO3(s) + 2HCl(aq) → CaCl2(aq) + H2O(l) + CO2(g)' },
    ],
    identify: 'Two compounds whose cations and anions swap partners.',
  },
  {
    id: 'neutralization',
    name: 'Neutralization',
    alias: 'Acid–base',
    definition: 'An acid and a base react quantitatively to form a salt and water. Neutralizations are a special kind of double displacement (metathesis).',
    generalForm: 'Acid + Base → Salt + Water',
    patterns: [
      { pattern: 'Acid + base → salt + water', example: 'HCl(aq) + NaOH(aq) → NaCl(aq) + H2O(l)' },
      { pattern: 'Metal oxide + acid → salt + water', example: 'CaO(s) + 2HCl(aq) → CaCl2(aq) + H2O(l)' },
      { pattern: 'Nonmetal oxide + base → salt + water', example: 'SO2(g) + 2NaOH(aq) → Na2SO3(aq) + H2O(l)' },
      { pattern: 'Ammonia + acid → ammonium salt', example: 'NH3(g) + HCl(g) → NH4Cl(s)' },
    ],
    identify: 'An acid reacts with a base (hydroxide, ammonia or basic oxide), giving a salt (+ water).',
  },
  {
    id: 'combustion',
    name: 'Combustion',
    alias: 'Burning',
    definition: 'Reaction of an element or compound with oxygen, releasing energy. Hydrocarbons give CO2 + H2O with excess O2, and CO + H2O with limited O2.',
    generalForm: 'Fuel + O2 → oxide(s)  (CxHy + O2 → CO2 + H2O)',
    patterns: [
      { pattern: 'Carbon, limited O2', example: '2C(s) + O2(g) → 2CO(g)' },
      { pattern: 'Carbon, excess O2', example: 'C(s) + O2(g) → CO2(g)' },
      { pattern: 'Hydrocarbon, limited O2', example: 'C2H4(g) + 2O2(g) → 2CO(g) + 2H2O(g)' },
      { pattern: 'Hydrocarbon, excess O2', example: 'C2H4(g) + 3O2(g) → 2CO2(g) + 2H2O(g)' },
    ],
    identify: 'O2 is a reactant and the products are oxides (CO2/CO and H2O for organic fuels).',
  },
];

export const TYPE_MAP: Record<ReactionType, ReactionTypeInfo> = Object.fromEntries(REACTION_TYPES.map((t) => [t.id, t])) as Record<
  ReactionType,
  ReactionTypeInfo
>;
