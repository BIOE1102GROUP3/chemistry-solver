# Module 5 Source Audit

Every equation and worked example in *Module 5 – Stoichiometry and Chemical Reactions* (Engr. Rolando Sarmiento III) was checked by hand and with the application’s balancer before being implemented. The instructor’s intended concepts are kept; chemical and typographical errors are corrected as listed. The same table appears in the app under **Chemistry Reference → Module 5 source audit**.

| Slide | As printed | Issue | Correction used in the app | Type |
|---|---|---|---|---|
| Example 2 (solution) | 12.5 g Al × (1 mol Al / 27 g Al) × (1 mol Al₂(SO₄)₃ / 1 mol Al) × (342 g / 1 mol) = 79.2 g | The written mole ratio 1 mol Al₂(SO₄)₃ : 1 mol Al contradicts the balanced equation 2Al + 3H₂SO₄ → Al₂(SO₄)₃ + 3H₂. With 1:1 the result would be 158 g; the printed 79.2 g actually uses the correct 1:2 ratio. | Mole ratio = 1 mol Al₂(SO₄)₃ / 2 mol Al. With precise molar masses (26.982, 342.132 g/mol) the answer is 79.3 g (79.2 g with the module’s rounded 27 and 342). | error |
| Decomposition table | Mg(HCO₃)₂(s) → Mg0(s) + H₂O + CO₂ | “Mg0” uses the digit zero instead of the letter O, and the equation is not balanced (C: 2 → 1, O: 6 → 4). | Mg(HCO₃)₂(s) → MgO(s) + H₂O(g) + 2CO₂(g) | error |
| Decomposition table | CaO(s) → Ca(s) + O₂(g) | Not balanced (O: 1 → 2). Also, CaO is extremely stable; this decomposition does not occur on ordinary heating. | 2CaO(s) → 2Ca(s) + O₂(g) — shown as a pattern only. A realistic example is 2HgO(s) → 2Hg(l) + O₂(g). | error |
| Decomposition table | H₂O(l) → H₂(g) + O₂(g) | Not balanced (O: 1 → 2). | 2H₂O(l) → 2H₂(g) + O₂(g) (by electrolysis) | error |
| Decomposition table | 2KClO₃(s) → 2KCl(l) + 3O₂(g) | Potassium chloride is a solid at the decomposition temperature of the classroom experiment; “(l)/(I)” is a typo. | 2KClO₃(s) → 2KCl(s) + 3O₂(g) (MnO₂ catalyst, heat) | typo |
| Decomposition table | Na₂CO₃(s) → Na₂O(s) + CO₂(g) | Balanced, but Group IA carbonates (except Li₂CO₃) are thermally very stable and do not decompose on ordinary heating. | Kept as the module’s pattern “carbonate → metal oxide + CO₂”, with a caution note. A better example is CaCO₃(s) → CaO(s) + CO₂(g). | note |
| Metathesis table | AgNO₃(aq) + HCl(aq) → AgCl(aq) + HNO₃(aq) | AgCl is insoluble in water — it is the precipitate that drives this reaction, so it must be (s), not (aq). | AgNO₃(aq) + HCl(aq) → AgCl(s) + HNO₃(aq) | error |
| Metathesis table | Na₂SO₄(aq) + Pb(NO₃)₂(aq) → 2NaNO₃9aq) + PbSO₄(aq) | PbSO₄ is insoluble (precipitate) and must be (s); “9aq)” is a typo for “(aq)”. | Na₂SO₄(aq) + Pb(NO₃)₂(aq) → 2NaNO₃(aq) + PbSO₄(s) | error |
| Metathesis table | CaCo₃(s) + 2HCl(aq) → … | “Co” is cobalt; carbonate is CO₃ (capital O). | CaCO₃(s) + 2HCl(aq) → CaCl₂(aq) + H₂O(l) + CO₂(g) | typo |
| Displacement table | I₂(g) + 2NaBr(aq) → no reaction | Iodine is a solid at room temperature. (The “no reaction” conclusion is correct.) | I₂(s) + NaBr(aq) → no reaction | typo |
| Reactivity series chart | … Copper, Tungsten, Mercury, Silver, Gold, Platinum | Tungsten’s position is questionable (E°(WO₂/W) ≈ −0.12 V places it near Sn/Pb, above H), and Pt is generally placed above Au (E° Pt²⁺/Pt = +1.18 V, Au³⁺/Au = +1.50 V). Carbon is a nonmetal, included for metal extraction, not for displacement in solution. | The app uses the module order for all metals it lists, adds Sr, Mn, Cr, Cd, Co from the standard series, places Pt above Au, and does not use C or W for displacement predictions. | note |
| Limiting-reagent practice | H₂ + O₂ → H₂O | The question’s equation is unbalanced (the worked solution correctly uses 2H₂ + O₂ → 2H₂O). | 2H₂ + O₂ → 2H₂O; O₂ limiting, 4.0 mol H₂O, 1.0 mol H₂ left over | typo |
| Example 3 (solution) | 5.25 mol Cu × (3 mol Cu(NO₃)₂ / 3 mol Cu) × 188 g/mol = 987 g | Method correct. The rounded molar mass 188 g/mol gives 987 g; the precise value 187.554 g/mol gives 984.7 g. | 985 g Cu(NO₃)₂ (3 significant figures, precise molar mass). Also “Cu(NO3)2” is written with a non-subscript 3 in the slide. | note |
| Example 1 (solution) | Uses 170 g/mol for AgNO₃ although 169.9 g/mol is given in the question | Minor inconsistency; both give 7.47 g to 3 significant figures. | 7.47 g AgNO₃ and 6.06 g Ag₂CO₃ (confirmed). | note |
| Combustion table | C₂H₄ + O₂ (limited) → CO + H₂O; C₂H₄ + O₂ (excess) → CO₂ + H₂O | Skeleton (unbalanced) equations — intended to show products only. | C₂H₄ + 2O₂ → 2CO + 2H₂O (limited); C₂H₄ + 3O₂ → 2CO₂ + 2H₂O (excess) | note |

## Verified correct (no change needed)

- All five combination examples (4Al + 3O₂ → 2Al₂O₃, 2C + O₂ → 2CO, C + O₂ → CO₂, CaO + H₂O → Ca(OH)₂, SO₂ + H₂O → H₂SO₃, CaO + SO₂ → CaSO₃)
- CuSO₄·5H₂O → CuSO₄ + 5H₂O and 2KHCO₃ → K₂CO₃ + H₂O + CO₂
- Fe + CuSO₄ → FeSO₄ + Cu; Zn + MgSO₄ → no reaction; 2Al + 6HCl → 2AlCl₃ + 3H₂; Cl₂ + 2NaBr → 2NaCl + Br₂
- All four neutralization examples
- Quiz answers A–D (decomposition, synthesis, displacement, combustion)
- Balancing exercises: 2Na + 2H₂O → 2NaOH + H₂ and C₂H₅OH + 3O₂ → 2CO₂ + 3H₂O
- Limiting reagent: N₂ + 3H₂ → 2NH₃ with 2.0 mol N₂ / 4.0 mol H₂ → H₂ limiting, 2.67 mol NH₃
- Percent yield: 42.5 g / 50.0 g → 85.0%; HBrO₃ problem → 74.4 g Br₂, 63.6%; toluene problem → 15.0 g, 10.5 g, 12.8 g
