/**
 * Source audit of "Module 5 – Stoichiometry and Chemical Reactions".
 * Every item was checked by hand and with the application's balancer.
 */
export interface AuditItem {
  slide: string;
  original: string;
  issue: string;
  correction: string;
  severity: 'error' | 'typo' | 'note';
}

export const AUDIT: AuditItem[] = [
  {
    slide: 'Example 2 (solution)',
    original: '12.5 g Al × (1 mol Al / 27 g Al) × (1 mol Al₂(SO₄)₃ / 1 mol Al) × (342 g / 1 mol) = 79.2 g',
    issue: 'The written mole ratio 1 mol Al₂(SO₄)₃ : 1 mol Al contradicts the balanced equation 2Al + 3H₂SO₄ → Al₂(SO₄)₃ + 3H₂. With 1:1 the result would be 158 g; the printed 79.2 g actually uses the correct 1:2 ratio.',
    correction: 'Mole ratio = 1 mol Al₂(SO₄)₃ / 2 mol Al. With precise molar masses (26.982, 342.132 g/mol) the answer is 79.3 g (79.2 g with the module’s rounded 27 and 342).',
    severity: 'error',
  },
  {
    slide: 'Decomposition table',
    original: 'Mg(HCO₃)₂(s) → Mg0(s) + H₂O + CO₂',
    issue: '“Mg0” uses the digit zero instead of the letter O, and the equation is not balanced (C: 2 → 1, O: 6 → 4).',
    correction: 'Mg(HCO₃)₂(s) → MgO(s) + H₂O(g) + 2CO₂(g)',
    severity: 'error',
  },
  {
    slide: 'Decomposition table',
    original: 'CaO(s) → Ca(s) + O₂(g)',
    issue: 'Not balanced (O: 1 → 2). Also, CaO is extremely stable; this decomposition does not occur on ordinary heating.',
    correction: '2CaO(s) → 2Ca(s) + O₂(g) — shown as a pattern only. A realistic example is 2HgO(s) → 2Hg(l) + O₂(g).',
    severity: 'error',
  },
  {
    slide: 'Decomposition table',
    original: 'H₂O(l) → H₂(g) + O₂(g)',
    issue: 'Not balanced (O: 1 → 2).',
    correction: '2H₂O(l) → 2H₂(g) + O₂(g) (by electrolysis)',
    severity: 'error',
  },
  {
    slide: 'Decomposition table',
    original: '2KClO₃(s) → 2KCl(l) + 3O₂(g)',
    issue: 'Potassium chloride is a solid at the decomposition temperature of the classroom experiment; “(l)/(I)” is a typo.',
    correction: '2KClO₃(s) → 2KCl(s) + 3O₂(g) (MnO₂ catalyst, heat)',
    severity: 'typo',
  },
  {
    slide: 'Decomposition table',
    original: 'Na₂CO₃(s) → Na₂O(s) + CO₂(g)',
    issue: 'Balanced, but Group IA carbonates (except Li₂CO₃) are thermally very stable and do not decompose on ordinary heating.',
    correction: 'Kept as the module’s pattern “carbonate → metal oxide + CO₂”, with a caution note. A better example is CaCO₃(s) → CaO(s) + CO₂(g).',
    severity: 'note',
  },
  {
    slide: 'Metathesis table',
    original: 'AgNO₃(aq) + HCl(aq) → AgCl(aq) + HNO₃(aq)',
    issue: 'AgCl is insoluble in water — it is the precipitate that drives this reaction, so it must be (s), not (aq).',
    correction: 'AgNO₃(aq) + HCl(aq) → AgCl(s) + HNO₃(aq)',
    severity: 'error',
  },
  {
    slide: 'Metathesis table',
    original: 'Na₂SO₄(aq) + Pb(NO₃)₂(aq) → 2NaNO₃9aq) + PbSO₄(aq)',
    issue: 'PbSO₄ is insoluble (precipitate) and must be (s); “9aq)” is a typo for “(aq)”.',
    correction: 'Na₂SO₄(aq) + Pb(NO₃)₂(aq) → 2NaNO₃(aq) + PbSO₄(s)',
    severity: 'error',
  },
  {
    slide: 'Metathesis table',
    original: 'CaCo₃(s) + 2HCl(aq) → …',
    issue: '“Co” is cobalt; carbonate is CO₃ (capital O).',
    correction: 'CaCO₃(s) + 2HCl(aq) → CaCl₂(aq) + H₂O(l) + CO₂(g)',
    severity: 'typo',
  },
  {
    slide: 'Displacement table',
    original: 'I₂(g) + 2NaBr(aq) → no reaction',
    issue: 'Iodine is a solid at room temperature. (The “no reaction” conclusion is correct.)',
    correction: 'I₂(s) + NaBr(aq) → no reaction',
    severity: 'typo',
  },
  {
    slide: 'Reactivity series chart',
    original: '… Copper, Tungsten, Mercury, Silver, Gold, Platinum',
    issue: 'Tungsten’s position is questionable (E°(WO₂/W) ≈ −0.12 V places it near Sn/Pb, above H), and Pt is generally placed above Au (E° Pt²⁺/Pt = +1.18 V, Au³⁺/Au = +1.50 V). Carbon is a nonmetal, included for metal extraction, not for displacement in solution.',
    correction: 'The app uses the module order for all metals it lists, adds Sr, Mn, Cr, Cd, Co from the standard series, places Pt above Au, and does not use C or W for displacement predictions.',
    severity: 'note',
  },
  {
    slide: 'Limiting-reagent practice',
    original: 'H₂ + O₂ → H₂O',
    issue: 'The question’s equation is unbalanced (the worked solution correctly uses 2H₂ + O₂ → 2H₂O).',
    correction: '2H₂ + O₂ → 2H₂O; O₂ limiting, 4.0 mol H₂O, 1.0 mol H₂ left over',
    severity: 'typo',
  },
  {
    slide: 'Example 3 (solution)',
    original: '5.25 mol Cu × (3 mol Cu(NO₃)₂ / 3 mol Cu) × 188 g/mol = 987 g',
    issue: 'Method correct. The rounded molar mass 188 g/mol gives 987 g; the precise value 187.554 g/mol gives 984.7 g.',
    correction: '985 g Cu(NO₃)₂ (3 significant figures, precise molar mass). Also “Cu(NO3)2” is written with a non-subscript 3 in the slide.',
    severity: 'note',
  },
  {
    slide: 'Example 1 (solution)',
    original: 'Uses 170 g/mol for AgNO₃ although 169.9 g/mol is given in the question',
    issue: 'Minor inconsistency; both give 7.47 g to 3 significant figures.',
    correction: '7.47 g AgNO₃ and 6.06 g Ag₂CO₃ (confirmed).',
    severity: 'note',
  },
  {
    slide: 'Combustion table',
    original: 'C₂H₄ + O₂ (limited) → CO + H₂O; C₂H₄ + O₂ (excess) → CO₂ + H₂O',
    issue: 'Skeleton (unbalanced) equations — intended to show products only.',
    correction: 'C₂H₄ + 2O₂ → 2CO + 2H₂O (limited); C₂H₄ + 3O₂ → 2CO₂ + 2H₂O (excess)',
    severity: 'note',
  },
];

export const VERIFIED_CORRECT = [
  'All five combination examples (4Al + 3O₂ → 2Al₂O₃, 2C + O₂ → 2CO, C + O₂ → CO₂, CaO + H₂O → Ca(OH)₂, SO₂ + H₂O → H₂SO₃, CaO + SO₂ → CaSO₃)',
  'CuSO₄·5H₂O → CuSO₄ + 5H₂O and 2KHCO₃ → K₂CO₃ + H₂O + CO₂',
  'Fe + CuSO₄ → FeSO₄ + Cu; Zn + MgSO₄ → no reaction; 2Al + 6HCl → 2AlCl₃ + 3H₂; Cl₂ + 2NaBr → 2NaCl + Br₂',
  'All four neutralization examples',
  'Quiz answers A–D (decomposition, synthesis, displacement, combustion)',
  'Balancing exercises: 2Na + 2H₂O → 2NaOH + H₂ and C₂H₅OH + 3O₂ → 2CO₂ + 3H₂O',
  'Limiting reagent: N₂ + 3H₂ → 2NH₃ with 2.0 mol N₂ / 4.0 mol H₂ → H₂ limiting, 2.67 mol NH₃',
  'Percent yield: 42.5 g / 50.0 g → 85.0%; HBrO₃ problem → 74.4 g Br₂, 63.6%; toluene problem → 15.0 g, 10.5 g, 12.8 g',
];
