# Chemistry Solver — Testing and Verification Report

Generated: 2026-11-29T11:17:41.481Z by `npm run report` (every row below was produced by executing the test case).

## Summary: 100 / 100 verification cases passed

| Module | Cases | Passed |
|---|---|---|
| Formula & Molar Mass | 11 | 11 |
| Equation Balancer | 17 | 17 |
| Stoichiometry | 12 | 12 |
| Limiting Reagent | 7 | 7 |
| Yield | 9 | 9 |
| Reaction Classifier | 17 | 17 |
| Product Prediction | 21 | 21 |
| Significant Figures | 6 | 6 |

| Category | Cases |
|---|---|
| normal | 24 |
| module-example | 35 |
| boundary | 17 |
| invalid | 20 |
| unsupported | 4 |

## How the expected answers were obtained

1. **Hand calculation** from the balanced equation and IUPAC atomic masses for every numeric case.
2. **Independent script** — `scripts/independent_check.py` recomputes every module example with its own atomic-mass table and hand-built molar masses, sharing no code with the app. Its output matches the expected values below (e.g. Example 2: 79.2501 g; HBrO₃ problem: 74.3818 g and 63.5908 %; toluene problem: 14.9535 g, 10.4675 g, 12.8442 g).
3. **Module worked answers** — compared with the instructor’s slides; differences caused by rounded molar masses or slide errors are documented in `MODULE_AUDIT.md`.
4. Numeric comparisons use a relative tolerance of 10⁻³ or tighter (most 10⁻⁵–10⁻⁶), and the displayed rounded answer is also checked.

Additional automated checks in `tests/engine.test.ts` (21 tests): every solution contains the required step types (given, required, principle, formula, substitution, calculation, answer, explanation), atom tables before/after balancing, ionic-formula interpretation, and that every predicted equation is itself balanced.

How to re-run: `npm test` (Vitest, 121 tests), `npm run report` (regenerates this file), or open **Testing & Verification** in the app and press **Run again**.

## Topic coverage

| Topic | Feature | Tests | Status |
|---|---|---|---|
| A1. Definition of a chemical reaction | Reference › Reactions; Classifier explanations | CL-01, CL-02 | PASS (2/2) |
| A2. Chemical equations | Equation parser (→, ->, =), formatted equation display | BAL-01, BAL-15, BAL-17 | PASS (3/3) |
| A3. Reactants and products | Classifier substance table (role and type of each species) | CL-05, CL-06 | PASS (2/2) |
| A4. Physical states (s), (l), (g), (aq) | State symbols parsed, preserved and displayed; predicted products are given states | MM-05, BAL-09, PR-05 | PASS (3/3) |
| A5. Writing chemical equations | Product predictor follows the module’s 4-step procedure | PR-01, PR-04, PR-07 | PASS (3/3) |
| A6. Predicting reaction products | Predict Products tab (activity series, solubility rules, oxide rules) | PR-01, PR-02, PR-03, PR-04, PR-05, PR-06, PR-07, PR-08, PR-09, PR-10, PR-11, PR-12, PR-13, PR-14, PR-15, PR-16, PR-17, PR-18, PR-19, PR-20, PR-21 | PASS (21/21) |
| B1. Synthesis / Combination | Classification + prediction | CL-02, CL-08, PR-09, PR-10, PR-13 | PASS (5/5) |
| B2. Decomposition | Classification + prediction | CL-01, CL-13, PR-07, PR-12 | PASS (4/4) |
| B3. Single displacement / replacement | Classification, prediction and feasibility check | CL-03, CL-12, CL-16, CL-17, PR-01, PR-02, PR-14 | PASS (7/7) |
| B4. Double displacement / metathesis | Classification + prediction with solubility rules | CL-06, CL-07, PR-05, PR-06, PR-17 | PASS (5/5) |
| B5. Neutralization | Classification + prediction | CL-05, CL-09, CL-10, CL-11, PR-04 | PASS (5/5) |
| B6. Combustion | Classification + prediction with O₂ supply option | CL-04, CL-14, PR-08, PR-21 | PASS (4/4) |
| B7. Metal activity series & halogen order | Reference tables; used by predictor and classifier | PR-03, PR-15, PR-16 | PASS (3/3) |
| B8. Unsupported reactions | Predictor “unsupported” result with explanation | CL-15, PR-18, PR-19, PR-20 | PASS (4/4) |
| C1. Equation balancer | Exact rational null-space balancer | MM-02, MM-03, BAL-01, BAL-02, BAL-03, BAL-04, BAL-05, BAL-06, BAL-07, BAL-08, BAL-09 | PASS (11/11) |
| C2. Atom counts & Law of Conservation of Mass | Before/after atom tables and mass check | BAL-10, BAL-11, BAL-12 | PASS (3/3) |
| C3. Coefficients as mole relationships | Mole-relationship table | BAL-01, BAL-03 | PASS (2/2) |
| C4. Invalid / impossible equations | Validation with explanatory errors | MM-06, MM-07, MM-08, MM-09, BAL-13, BAL-14, BAL-16 | PASS (7/7) |
| D1. Stoichiometry & the mole method | Step-by-step mole-method solutions | ST-01, ST-03 | PASS (2/2) |
| D2. Molar mass | Molar mass calculator with breakdown | MM-01, MM-02, MM-03, MM-04 | PASS (4/4) |
| D3. Mole ratios | Mole-ratio conversion factor shown as a fraction | ST-05 | PASS (1/1) |
| D4. Mole ↔ mass conversions | Single-substance converter + stoichiometry modes | MM-11, ST-04, ST-06 | PASS (3/3) |
| D5. Mole-to-mole calculations | mol → mol mode | ST-05 | PASS (1/1) |
| D6. Mass-to-mass calculations | g → g mode | ST-01, ST-02, ST-03 | PASS (3/3) |
| E1. Limiting reagent | Limiting reagent calculator (2+ reactants, g or mol) | LR-01, LR-02, LR-03 | PASS (3/3) |
| E2. Excess reagent | Excess remaining in mol and g | LR-01, LR-03, LR-04 | PASS (3/3) |
| E3. Theoretical amount of product | Product possible from each reactant compared | LR-01, LR-03 | PASS (2/2) |
| F1. Theoretical yield | From-reaction mode | YD-03, YD-04 | PASS (2/2) |
| F2. Actual yield | Actual-yield and reverse modes | YD-04, YD-05 | PASS (2/2) |
| F3. Percent yield | Percent-yield mode with formula, substitution and interpretation | YD-01, YD-02, YD-06, YD-07 | PASS (4/4) |
| G1. Significant figures & no premature rounding | Sig-fig counter and formatter | SF-01, SF-02, SF-03, SF-04, SF-05, SF-06 | PASS (6/6) |
| G2. Input validation | Validation in every calculator | MM-10, ST-08, ST-09, ST-10, ST-11, ST-12, LR-05, LR-06, LR-07, YD-08, YD-09 | PASS (11/11) |

## Test cases

| ID | Module | Category | Test case | Input | Expected result | Actual result | Pass/Fail | Notes |
|---|---|---|---|---|---|---|---|---|
| MM-01 | Formula & Molar Mass | normal | Molar mass of water | H2O | 18.015 g/mol | 18.015 g/mol | PASS |  |
| MM-02 | Formula & Molar Mass | normal | Parentheses: Al2(SO4)3 | Al2(SO4)3 | Al 2, S 3, O 12; 342.132 g/mol | Al 2, S 3, O 12; 342.132 g/mol | PASS |  |
| MM-03 | Formula & Molar Mass | normal | Hydrate: CuSO4·5H2O | CuSO4·5H2O | Cu 1, S 1, O 9, H 10; 249.677 g/mol | Cu 1, S 1, O 9, H 10; 249.677 g/mol | PASS |  |
| MM-04 | Formula & Molar Mass | module-example | Module 5 molar mass of HBrO3 | HBrO3 | 128.909 g/mol (module: 128.909) | 128.909 g/mol | PASS |  |
| MM-05 | Formula & Molar Mass | normal | Nested groups and state: (NH4)2SO4(aq) | (NH4)2SO4(aq) | N 2, H 8, S 1, O 4; state aq | N 2, H 8, S 1, O 4; state aq | PASS |  |
| MM-06 | Formula & Molar Mass | invalid | Unknown element symbol | XyO2 | Error: unknown element | Error: Unknown element symbol "Xy" in "XyO2". | PASS |  |
| MM-07 | Formula & Molar Mass | invalid | Lower-case formula | co2 | Error: must start with a capital letter | Error: Element symbols must start with a capital letter ("c" in "co2"). | PASS |  |
| MM-08 | Formula & Molar Mass | invalid | Digit zero typed for letter O (module typo "Mg0") | Mg0 | Error: subscript 0 not allowed | Error: Subscript 0 is not allowed in "Mg0". | PASS |  |
| MM-09 | Formula & Molar Mass | invalid | Unbalanced parentheses | Ca(OH2 | Error: unbalanced brackets | Error: Unbalanced brackets in "Ca(OH2". | PASS |  |
| MM-10 | Formula & Molar Mass | invalid | Empty formula | (empty) | Error: formula is empty | Error: Formula is empty. | PASS |  |
| MM-11 | Formula & Molar Mass | normal | Mass → moles: 36.0 g H2O | 36.0 g H2O → mol | 1.998 mol (36.0 / 18.015 = 1.99833) | 2.00 mol (unrounded 1.99833) | PASS |  |
| BAL-01 | Equation Balancer | module-example | Module: Na + H2O | Na + H2O -> NaOH + H2 | 2Na + 2H2O → 2NaOH + H2 | 2Na + 2H2O → 2NaOH + H2  [2, 2, 2, 1], atoms verified | PASS |  |
| BAL-02 | Equation Balancer | module-example | Module: ethanol combustion | C2H5OH + O2 -> CO2 + H2O | C2H5OH + 3O2 → 2CO2 + 3H2O | C2H5OH + 3O2 → 2CO2 + 3H2O  [1, 3, 2, 3], atoms verified | PASS |  |
| BAL-03 | Equation Balancer | module-example | Module Example 2: Al + H2SO4 | Al + H2SO4 -> Al2(SO4)3 + H2 | 2Al + 3H2SO4 → Al2(SO4)3 + 3H2 | 2Al + 3H2SO4 → Al2(SO4)3 + 3H2  [2, 3, 1, 3], atoms verified | PASS |  |
| BAL-04 | Equation Balancer | module-example | Module Example 3: Cu + HNO3 (redox) | Cu + HNO3 -> Cu(NO3)2 + NO + H2O | 3Cu + 8HNO3 → 3Cu(NO3)2 + 2NO + 4H2O | 3Cu + 8HNO3 → 3Cu(NO3)2 + 2NO + 4H2O  [3, 8, 3, 2, 4], atoms verified | PASS |  |
| BAL-05 | Equation Balancer | module-example | Module Example 1: Na2CO3 + AgNO3 | Na2CO3 + AgNO3 -> Ag2CO3 + NaNO3 | Na2CO3 + 2AgNO3 → Ag2CO3 + 2NaNO3 | Na2CO3 + 2AgNO3 → Ag2CO3 + 2NaNO3  [1, 2, 1, 2], atoms verified | PASS |  |
| BAL-06 | Equation Balancer | module-example | Module audit: Mg(HCO3)2 decomposition | Mg(HCO3)2 -> MgO + H2O + CO2 | Mg(HCO3)2 → MgO + H2O + 2CO2 (module omits the 2) | Mg(HCO3)2 → MgO + H2O + 2CO2  [1, 1, 1, 2], atoms verified | PASS |  |
| BAL-07 | Equation Balancer | module-example | Module: toluene + KMnO4 | C7H8 + KMnO4 -> KC7H5O2 + MnO2 + KOH + H2O | C7H8 + 2KMnO4 → KC7H5O2 + 2MnO2 + KOH + H2O | C7H8 + 2KMnO4 → KC7H5O2 + 2MnO2 + KOH + H2O  [1, 2, 1, 2, 1, 1], atoms verified | PASS |  |
| BAL-08 | Equation Balancer | normal | Propane combustion | C3H8 + O2 -> CO2 + H2O | C3H8 + 5O2 → 3CO2 + 4H2O | C3H8 + 5O2 → 3CO2 + 4H2O  [1, 5, 3, 4], atoms verified | PASS |  |
| BAL-09 | Equation Balancer | normal | Hydrate with states | CuSO4·5H2O(s) -> CuSO4(s) + H2O(g) | CuSO4·5H2O → CuSO4 + 5H2O | CuSO4·5H2O(s) → CuSO4(s) + 5H2O(g)  [1, 1, 5], atoms verified | PASS |  |
| BAL-10 | Equation Balancer | boundary | Already-balanced input | 2H2 + O2 -> 2H2O | Recognised as already balanced | Already balanced: yes | PASS |  |
| BAL-11 | Equation Balancer | boundary | Conservation of mass check | Fe + O2 -> Fe2O3 | 4Fe + 3O2 → 2Fe2O3; mass in = mass out (319.374 g) | 4Fe + 3O2 → 2Fe2O3; 319.374 g → 319.374 g | PASS |  |
| BAL-12 | Equation Balancer | boundary | Unbalanced user coefficients are detected | 2Na + H2O -> NaOH + H2 | Before: not balanced; after: 2,2,2,1 | before balanced=false; after [2,2,2,1] | PASS |  |
| BAL-13 | Equation Balancer | invalid | Element missing on one side | H2 + O2 -> NaOH | Error: cannot be balanced (Na only among products) | Error: This equation cannot be balanced: Na appear(s) only among the products. | PASS |  |
| BAL-14 | Equation Balancer | invalid | Impossible equation | H2O -> H2O2 | Error: no positive coefficients | Error: This equation cannot be balanced with the formulas given. | PASS |  |
| BAL-15 | Equation Balancer | invalid | No arrow | H2 + O2 H2O | Error: no reaction arrow | Error: No reaction arrow found. | PASS |  |
| BAL-16 | Equation Balancer | invalid | Non-unique (two reactions combined) | H2 + O2 -> H2O + H2O2 | Error: no unique balanced form | Error: This equation does not have a unique balanced form. | PASS |  |
| BAL-17 | Equation Balancer | invalid | Empty term | H2 + + O2 -> H2O | Error: empty term | Error: Empty term on the reactant side. | PASS |  |
| ST-01 | Stoichiometry | module-example | Module Example 1a: mass of AgNO3 needed | 2.33 g Na2CO3; Na2CO3 + AgNO3 → Ag2CO3 + NaNO3 | 7.47 g AgNO3 (7.46880) | 7.47 g AgNO3 (7.46880) | PASS |  |
| ST-02 | Stoichiometry | module-example | Module Example 1b: mass of Ag2CO3 formed | 2.33 g Na2CO3 | 6.06 g Ag2CO3 (6.06185) | 6.06 g Ag2CO3 (6.06185) | PASS |  |
| ST-03 | Stoichiometry | module-example | Module Example 2: Al2(SO4)3 from 12.5 g Al | 12.5 g Al; Al + H2SO4 → Al2(SO4)3 + H2 | 79.3 g (79.2501). Module shows 79.2 g using rounded molar masses 27 and 342 | 79.3 g Al2(SO4)3 (79.2501) | PASS | Module’s written factor “1 mol Al2(SO4)3 / 1 mol Al” is a typo; correct ratio is 1/2. |
| ST-04 | Stoichiometry | module-example | Module Example 3: Cu(NO3)2 from 5.25 mol Cu (mole-to-mass) | 5.25 mol Cu; 3Cu + 8HNO3 → … | 985 g (984.659). Module: 987 g using M = 188 g/mol | 985 g Cu(NO3)2 (984.659) | PASS |  |
| ST-05 | Stoichiometry | normal | Mole-to-mole: O2 for 3.00 mol C3H8 | 3.00 mol C3H8 → mol O2 | 15.0 mol O2 | 15.0 mol O2 | PASS |  |
| ST-06 | Stoichiometry | normal | Mass-to-mole: 10.0 g Fe → mol Cu | Fe + CuSO4 → FeSO4 + Cu | 0.179 mol Cu (0.179067) | 0.179 mol Cu (0.179067) | PASS |  |
| ST-07 | Stoichiometry | boundary | Very small amount (scientific notation) | 1.0e-6 g H2 → g H2O | 8.9 × 10⁻⁶ g H2O (8.9360e-6) | 8.9 × 10⁻⁶ g H2O (8.9360e-6) | PASS |  |
| ST-08 | Stoichiometry | invalid | Negative mass rejected | -5 g Al | Error: cannot be negative | Error: Amount of Al cannot be negative. | PASS |  |
| ST-09 | Stoichiometry | invalid | Zero amount rejected | 0 g Al | Error: must be greater than zero | Error: Amount of Al must be greater than zero. | PASS |  |
| ST-10 | Stoichiometry | invalid | Missing amount | (blank) g Al | Error: is required | Error: Amount of Al is required. | PASS |  |
| ST-11 | Stoichiometry | invalid | Non-numeric amount | "abc" g Al | Error: must be a number | Error: Amount of Al must be a number (got "abc"). | PASS |  |
| ST-12 | Stoichiometry | invalid | Substance not in equation | given NaCl for Al + O2 → Al2O3 | Error: not in the equation | Error: Given substance "NaCl" is not in the equation. | PASS |  |
| LR-01 | Limiting Reagent | module-example | Module: N2 + 3H2 → 2NH3, 2.0 mol N2 + 4.0 mol H2 | 2.0 mol N2, 4.0 mol H2 | H2 limiting; NH3 = 2.67 mol (2.6667); N2 excess 0.67 mol | limiting H2; NH3 2.6667 mol; N2 left 0.6667 | PASS |  |
| LR-02 | Limiting Reagent | module-example | Module: H2 + O2 → H2O, 5.0 mol H2 + 2.0 mol O2 | 5.0 mol H2, 2.0 mol O2 | O2 limiting; 4.0 mol H2O; 1.0 mol H2 left | limiting O2; H2O 4 mol; H2 left 1 | PASS |  |
| LR-03 | Limiting Reagent | normal | Grams input: 10.0 g H2 + 50.0 g N2 | 10.0 g H2, 50.0 g N2 → g NH3 | H2 limiting; 56.3 g NH3 (56.3194); 0.131 mol N2 left | limiting H2; 56.3194 g NH3; N2 left 0.1314 mol | PASS |  |
| LR-04 | Limiting Reagent | boundary | Exact stoichiometric mixture | 1.0 mol N2, 3.0 mol H2 | No excess reagent; 2.0 mol NH3 | stoichiometric=true; NH3 2 mol | PASS |  |
| LR-05 | Limiting Reagent | invalid | Missing reactant amount | N2 = 2.0 mol, H2 = (blank) | Error: amount of H2 is required | Error: Amount of H2 is required. | PASS |  |
| LR-06 | Limiting Reagent | invalid | Single-reactant equation | KClO3 → KCl + O2 | Error: needs at least two reactants | Error: A limiting-reagent problem needs at least two reactants. | PASS |  |
| LR-07 | Limiting Reagent | invalid | Negative quantity | N2 = -1 mol | Error: cannot be negative | Error: Amount of N2 cannot be negative. | PASS |  |
| YD-01 | Yield | module-example | Module: 42.5 g actual / 50.0 g theoretical | actual 42.5 g, theoretical 50.0 g | 85.0% | 85.0% | PASS |  |
| YD-02 | Yield | module-example | Module: 8.5 g / 10.0 g | actual 8.5 g, theoretical 10.0 g | 85% (2 s.f.) | 85% | PASS |  |
| YD-03 | Yield | module-example | Module problem 1: 20.0 g HBrO3 → Br2, 47.3 g actual | HBrO3 + 5HBr → 3H2O + 3Br2 | Theoretical 74.4 g Br2 (74.3818); 63.6% (63.5908) | 74.3818 g; 63.5908% | PASS |  |
| YD-04 | Yield | module-example | Module problem 6a/b: toluene → KC7H5O2, 70.0% | 8.60 g C7H8; 70.0% | Theoretical 15.0 g (14.9535); actual 10.5 g (10.4675) | 14.9535 g; actual 10.4675 g | PASS |  |
| YD-05 | Yield | module-example | Module problem 6c: C7H8 needed for 13.4 g at 60.0% | 13.4 g KC7H5O2 actual, 60.0% | Theoretical 22.3 g (22.3333); 12.8 g C7H8 (12.8442) | 22.3333 g; 12.8442 g C7H8 | PASS |  |
| YD-06 | Yield | boundary | Yield above 100% is flagged | actual 55.0 g, theoretical 50.0 g | 110% with warning | 110%; warnings: 1 | PASS |  |
| YD-07 | Yield | boundary | Zero actual yield allowed | actual 0 g, theoretical 50.0 g | 0% | 0% | PASS |  |
| YD-08 | Yield | invalid | Theoretical yield of zero (division by zero) | actual 5 g, theoretical 0 g | Error: must be greater than zero | Error: Theoretical yield must be greater than zero. | PASS |  |
| YD-09 | Yield | invalid | Negative actual yield | actual -3 g | Error: cannot be negative | Error: Actual yield cannot be negative. | PASS |  |
| CL-01 | Reaction Classifier | module-example | Module quiz A | 2KClO3 -> 2KCl + 3O2 | decomposition | decomposition | PASS |  |
| CL-02 | Reaction Classifier | module-example | Module quiz B | N2 + 3H2 -> 2NH3 | synthesis | synthesis | PASS |  |
| CL-03 | Reaction Classifier | module-example | Module quiz C | Fe + CuSO4 -> FeSO4 + Cu | single-displacement | single-displacement | PASS |  |
| CL-04 | Reaction Classifier | module-example | Module quiz D | C3H8 + 5O2 -> 3CO2 + 4H2O | combustion | combustion | PASS |  |
| CL-05 | Reaction Classifier | module-example | Acid + base | HCl + NaOH -> NaCl + H2O | neutralization | neutralization | PASS |  |
| CL-06 | Reaction Classifier | module-example | Metathesis (precipitate) | AgNO3 + HCl -> AgCl + HNO3 | double-displacement | double-displacement | PASS |  |
| CL-07 | Reaction Classifier | module-example | Carbonate + acid | CaCO3 + 2HCl -> CaCl2 + H2O + CO2 | double-displacement | double-displacement | PASS |  |
| CL-08 | Reaction Classifier | module-example | Metal oxide + water | CaO + H2O -> Ca(OH)2 | synthesis | synthesis | PASS |  |
| CL-09 | Reaction Classifier | module-example | Metal oxide + acid | CaO + 2HCl -> CaCl2 + H2O | neutralization | neutralization | PASS |  |
| CL-10 | Reaction Classifier | module-example | Nonmetal oxide + base | SO2 + 2NaOH -> Na2SO3 + H2O | neutralization | neutralization | PASS |  |
| CL-11 | Reaction Classifier | module-example | Ammonia + acid | NH3 + HCl -> NH4Cl | neutralization | neutralization | PASS |  |
| CL-12 | Reaction Classifier | module-example | Halogen displacement | Cl2 + 2NaBr -> 2NaCl + Br2 | single-displacement | single-displacement | PASS |  |
| CL-13 | Reaction Classifier | module-example | Hydrate | CuSO4·5H2O -> CuSO4 + 5H2O | decomposition | decomposition | PASS |  |
| CL-14 | Reaction Classifier | module-example | Limited-O2 combustion (unbalanced input) | C2H4 + O2 -> CO + H2O | combustion | combustion | PASS |  |
| CL-15 | Reaction Classifier | unsupported | Redox with oxidizing acid is not forced into a category | 3Cu + 8HNO3 -> 3Cu(NO3)2 + 2NO + 4H2O | Not one of the six basic types | Not one of the six basic types | PASS |  |
| CL-16 | Reaction Classifier | boundary | "No reaction" statement verified | Zn + MgSO4 -> no reaction | Confirmed: no reaction (Zn below Mg) | No reaction (attempted single displacement); prediction no-reaction | PASS |  |
| CL-17 | Reaction Classifier | boundary | Impossible displacement flagged | Cu + FeSO4 -> CuSO4 + Fe | single-displacement with activity-series warning | single-displacement; warnings 1 | PASS |  |
| PR-01 | Product Prediction | normal | Fe + CuSO4 (Fe above Cu) | Fe + CuSO4 | FeSO4 + Cu | FeSO4 + Cu  ⇒ Fe(s) + CuSO4(aq) → FeSO4(aq) + Cu(s) | PASS |  |
| PR-02 | Product Prediction | normal | Al + HCl (2Al + 6HCl → 2AlCl3 + 3H2) | Al + HCl | AlCl3 + H2 | AlCl3 + H2  ⇒ 2Al(s) + 6HCl(aq) → 2AlCl3(aq) + 3H2(g) | PASS |  |
| PR-03 | Product Prediction | normal | Cl2 + NaBr (Cl2 more reactive than Br2) | Cl2 + NaBr | NaCl + Br2 | NaCl + Br2  ⇒ Cl2(g) + 2NaBr(aq) → 2NaCl(aq) + Br2(aq) | PASS |  |
| PR-04 | Product Prediction | normal | HCl + NaOH (neutralization) | HCl + NaOH | NaCl + H2O | NaCl + H2O  ⇒ HCl(aq) + NaOH(aq) → NaCl(aq) + H2O(l) | PASS |  |
| PR-05 | Product Prediction | normal | Na2SO4 + Pb(NO3)2 (PbSO4 precipitate) | Na2SO4 + Pb(NO3)2 | NaNO3 + PbSO4 | NaNO3 + PbSO4  ⇒ Na2SO4(aq) + Pb(NO3)2(aq) → 2NaNO3(aq) + PbSO4(s) | PASS |  |
| PR-06 | Product Prediction | normal | CaCO3 + HCl (carbonate + acid) | CaCO3 + HCl | CaCl2 + H2O + CO2 | CaCl2 + H2O + CO2  ⇒ CaCO3(s) + 2HCl(aq) → CaCl2(aq) + H2O(l) + CO2(g) | PASS |  |
| PR-07 | Product Prediction | normal | KClO3 (chlorate decomposition) | KClO3 | KCl + O2 | KCl + O2  ⇒ 2KClO3(s) → 2KCl(s) + 3O2(g) | PASS |  |
| PR-08 | Product Prediction | normal | C2H5OH + O2 (complete combustion) | C2H5OH + O2 | CO2 + H2O | CO2 + H2O  ⇒ C2H5OH(l) + 3O2(g) → 2CO2(g) + 3H2O(g) | PASS |  |
| PR-09 | Product Prediction | normal | CaO + SO2 (metal oxide + nonmetal oxide) | CaO + SO2 | CaSO3 | CaSO3  ⇒ CaO(s) + SO2(g) → CaSO3(s) | PASS |  |
| PR-10 | Product Prediction | normal | SO2 + H2O (nonmetal oxide + water) | SO2 + H2O | H2SO3 | H2SO3  ⇒ SO2(g) + H2O(l) → H2SO3(aq) | PASS |  |
| PR-11 | Product Prediction | normal | Na + H2O (active metal + water) | Na + H2O | NaOH + H2 | NaOH + H2  ⇒ 2Na(s) + 2H2O(l) → 2NaOH(aq) + H2(g) | PASS |  |
| PR-12 | Product Prediction | normal | KHCO3 (Group IA bicarbonate) | KHCO3 | K2CO3 + H2O + CO2 | K2CO3 + H2O + CO2  ⇒ 2KHCO3(s) → K2CO3(s) + H2O(g) + CO2(g) | PASS |  |
| PR-13 | Product Prediction | normal | Al + O2 (metal + oxygen) | Al + O2 | Al2O3 | Al2O3  ⇒ 4Al(s) + 3O2(g) → 2Al2O3(s) | PASS |  |
| PR-14 | Product Prediction | module-example | Zn + MgSO4 (module: no reaction) | Zn + MgSO4 | no reaction | no-reaction | PASS |  |
| PR-15 | Product Prediction | module-example | I2 + NaBr (module: no reaction) | I2 + NaBr | no reaction | no-reaction | PASS |  |
| PR-16 | Product Prediction | boundary | Cu + HCl (Cu below H) | Cu + HCl | no reaction | no-reaction | PASS |  |
| PR-17 | Product Prediction | boundary | NaCl + KNO3 (all products soluble) | NaCl + KNO3 | no reaction | no-reaction | PASS |  |
| PR-18 | Product Prediction | unsupported | Cu + HNO3 (oxidizing acid) | Cu + HNO3 | unsupported (explained, no guess) | unsupported | PASS |  |
| PR-19 | Product Prediction | unsupported | Fe + O2 (variable oxidation state) | Fe + O2 | unsupported (Fe²⁺/Fe³⁺ ambiguous) | unsupported | PASS |  |
| PR-20 | Product Prediction | unsupported | CH4 + Cl2 (no implemented pattern) | CH4 + Cl2 | unsupported | unsupported | PASS |  |
| PR-21 | Product Prediction | normal | C2H4 + O2 with limited oxygen | C2H4 + O2 (limited) | C2H4 + 2O2 → 2CO + 2H2O | C2H4 + 2O2 → 2CO + 2H2O | PASS |  |
| SF-01 | Significant Figures | boundary | Count sig figs in "0.00450" | 0.00450 | 3 | 3 | PASS |  |
| SF-02 | Significant Figures | boundary | Count sig figs in "2.0" | 2.0 | 2 | 2 | PASS |  |
| SF-03 | Significant Figures | boundary | Count sig figs in "100" | 100 | 1 | 1 | PASS |  |
| SF-04 | Significant Figures | boundary | Count sig figs in "100." | 100. | 3 | 3 | PASS |  |
| SF-05 | Significant Figures | boundary | Count sig figs in "6.022e23" | 6.022e23 | 4 | 4 | PASS |  |
| SF-06 | Significant Figures | boundary | Round keeps significant trailing zero | formatSig(84.9996, 3) | 85.0 | 85.0 | PASS |  |

## Manual UI verification

| Check | Result |
|---|---|
| All 9 sections load from the sidebar and by URL hash; no console errors | PASS |
| Module examples load from the example chips and give the expected answers in the UI | PASS |
| Invalid input shows a clear error message (no answer shown) | PASS |
| Phone width (375 px): no horizontal page scroll on any section; menu button opens navigation | PASS |
| Production build (`npm run build`) succeeds | PASS |
