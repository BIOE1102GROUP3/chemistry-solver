# Demonstration Guide (about 8–10 minutes)

Start the app with `npm run dev` (or open the deployed link) before the presentation. Each step lists what to click and what to point out. The steps follow the six grading criteria.

## 1. Dashboard (1 min) — Usability and Organization
- Point out the sidebar: one section per topic, plus Reference, Checklist and Testing.
- **Featured Reaction**: N₂ + 3H₂ → 2NH₃ shown with ball models.
- **Topic Coverage Checklist** and **Sample Calculation** are live. They are computed by the engine when the page loads, not typed in.

## 2. Reaction Classifier (2 min) — Topic Coverage, Explanations
1. **Classify an equation** → click the chips **A**, **B**, **C**, **D** (the Module 5 quiz). Each gives decomposition, synthesis, displacement and combustion, with the reasoning.
2. Click **Zn + MgSO4 → NR**. The app confirms "no reaction" because Zn is below Mg in the activity series.
3. Click **Cu + HNO3 (redox)**. The app reports that this does not fit the six types instead of forcing it into one.
4. Switch to **Predict products** → **Na2SO4 + Pb(NO3)2**. PbSO₄(s) is predicted as a precipitate using the solubility rules.
5. **Cu + HNO3** → "Unsupported", with the reason. The app does not guess.

## 3. Equation Balancer (1.5 min) — Computational Accuracy
1. Click **Na + H2O → NaOH + H2** (the module exercise) → 2Na + 2H₂O → 2NaOH + H₂.
2. Scroll through the steps: the atom inventory, one equation per element, the solution, the before/after atom table, the mass check and the mole relationships.
3. Type `H2 + O2 -> NaOH` → clear error: Na appears only on one side.

## 4. Stoichiometry (1.5 min) — Step-by-step solutions
1. Click **Ex 2: 12.5 g Al → g Al2(SO4)3** → **79.3 g**.
2. Show the steps: given, required, mole method, balanced equation, molar masses, grams → moles, mole ratio **1 mol Al₂(SO₄)₃ / 2 mol Al**, moles → grams, and the one-line dimensional analysis.
3. Mention the audit: the slide writes the ratio as 1/1 (a typo). Its 79.2 g answer comes from rounded molar masses.

## 5. Limiting Reagent (1 min)
- Click **N2 + 3H2 → 2NH3 (2.0 / 4.0 mol)** → H₂ is limiting, NH₃ = 2.67 mol (2.7 mol to 2 significant figures), and 0.67 mol N₂ is left over. This matches the module.
- Show the table of how much product each reactant could make, and the "why the limiting reagent controls the reaction" explanation.

## 6. Yield Calculator (1 min)
- **Percent yield** → 42.5 g / 50.0 g → **85.0 %**, with the formula, substitution and interpretation.
- **From a reaction** → the HBrO₃ problem → 74.4 g Br₂ and 63.6 %.
- Optional: 55.0 g / 50.0 g shows a warning that yields over 100 % are not physical.

## 7. Topic Checklist and Testing (1.5 min) — Testing and Verification
- **Topic Checklist**: every Module 5 topic is mapped to a feature and to its test IDs, with live pass status.
- **Testing & Verification**: 100 cases covering normal inputs, module examples, boundary values, invalid inputs and unsupported reactions. Click **Run again** to show that they really run. Filter by **invalid** to show the input validation.
- Mention that the expected values were calculated independently (`scripts/independent_check.py`) and that `npm test` runs the same cases plus 21 more.

## 8. Reference and Audit (30 s)
- **Chemistry Reference → Module 5 source audit**: the 15 issues found in the slides and how each was corrected.

### Likely questions
- *How does the balancer work?* It writes one conservation equation per element and solves the system exactly with fractions, then reduces to the smallest whole numbers. It reports the equation as balanced only after checking every element.
- *Why does the answer show 2.7 and not 2.67?* The data (2.0 and 4.0 mol) have 2 significant figures. The unrounded value 2.66667 is shown under the answer.
- *What if a reaction is not covered?* The predictor says "unsupported" and explains why, rather than giving a misleading answer.
