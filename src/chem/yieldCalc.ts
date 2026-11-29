import { ChemError } from './formula';
import { fmt, fmtMM, formatSig, parseQuantity } from './numbers';
import { solveStoichiometry, type AmountUnit } from './stoich';
import { eqLine, frac, math, note, step, text, type FinalAnswer, type Step } from './solution';
import { getBalancedReaction } from './balance';
import { molarMass } from './formula';

export interface YieldOutput {
  steps: Step[];
  answers: FinalAnswer[];
  percent?: number;
  actual?: number;
  theoretical?: number;
  reactantNeeded?: number;
  warnings: string[];
}

const PRINCIPLE = step('principle', 'Principle — theoretical, actual and percent yield', [
  text('**Theoretical yield**: the maximum amount of product predicted by stoichiometry (from the limiting reagent). **Actual yield**: the amount actually obtained in the experiment. **Percent yield** compares the two and measures the efficiency of product formation.'),
  math('Percent Yield = ', frac('Actual Yield', 'Theoretical Yield'), ' × 100%'),
  text('Both yields must be expressed in the same unit.'),
]);

function percentWarnings(p: number): string[] {
  const w: string[] = [];
  if (p > 100) w.push('A percent yield above 100% is not physically possible for a pure, dry product. It usually means the product is still wet or impure, or there is a measurement/calculation error.');
  return w;
}

/** Mode 1: percent yield from actual and theoretical yield. */
export function percentYield(actualIn: string, theoreticalIn: string, unit: string): YieldOutput {
  const actual = parseQuantity(actualIn, 'Actual yield', { allowZero: true });
  const theo = parseQuantity(theoreticalIn, 'Theoretical yield');
  const p = (actual.value / theo.value) * 100;
  const sig = Math.min(actual.sigFigs, theo.sigFigs);
  const rounded = formatSig(p, sig);
  const warnings = percentWarnings(p);
  const steps: Step[] = [
    step('given', 'Given', [text(`Actual yield = **${actual.text} ${unit}**`), text(`Theoretical yield = **${theo.text} ${unit}**`)]),
    step('required', 'Required', [text('Percent yield (%)')]),
    PRINCIPLE,
    step('substitution', 'Substitution', [math('Percent Yield = ', frac(`${actual.text} ${unit}`, `${theo.text} ${unit}`), ' × 100%')]),
    step('calculation', 'Calculation', [math(`= ${fmt(actual.value / theo.value)} × 100% = ${fmt(p)}%`)]),
    step('answer', 'Final answer', [
      math(`**Percent yield = ${rounded}%**`),
      note(`Rounded to ${sig} significant figures (the fewest in the data).`, 'info'),
      ...warnings.map((w) => note(w, 'warn')),
    ]),
    step('explanation', 'Interpretation', [
      text(
        p > 100
          ? 'See the warning above — the result is not physically meaningful as a measure of efficiency.'
          : `Only ${rounded}% of the maximum possible product was recovered; ${formatSig(100 - p, sig)}% was lost to incomplete reaction, side reactions, or losses during separation and handling. ${p >= 90 ? 'This is a high (efficient) yield.' : p >= 60 ? 'This is a moderate yield.' : 'This is a low yield.'}`,
      ),
    ]),
  ];
  return { steps, answers: [{ label: 'Percent yield', value: `${rounded}%`, raw: `${fmt(p)}%` }], percent: p, warnings };
}

/** Mode 2: actual yield expected from a theoretical yield and percent yield. */
export function actualFromPercent(theoreticalIn: string, percentIn: string, unit: string): YieldOutput {
  const theo = parseQuantity(theoreticalIn, 'Theoretical yield');
  const pct = parseQuantity(percentIn, 'Percent yield', { allowZero: true });
  const actual = (pct.value / 100) * theo.value;
  const sig = Math.min(theo.sigFigs, pct.sigFigs);
  const rounded = formatSig(actual, sig);
  const warnings = percentWarnings(pct.value);
  const steps: Step[] = [
    step('given', 'Given', [text(`Theoretical yield = **${theo.text} ${unit}**`), text(`Percent yield = **${pct.text}%**`)]),
    step('required', 'Required', [text(`Actual yield (${unit})`)]),
    PRINCIPLE,
    step('formula', 'Rearranged formula', [math('Actual Yield = ', frac('Percent Yield', '100'), ' × Theoretical Yield')]),
    step('substitution', 'Substitution', [math(`Actual Yield = `, frac(`${pct.text}`, '100'), ` × ${theo.text} ${unit}`)]),
    step('calculation', 'Calculation', [math(`= ${fmt(pct.value / 100)} × ${theo.text} = ${fmt(actual)} ${unit}`)]),
    step('answer', 'Final answer', [math(`**Actual yield = ${rounded} ${unit}**`), note(`${sig} significant figures.`, 'info'), ...warnings.map((w) => note(w, 'warn'))]),
    step('explanation', 'Interpretation', [text(`At ${pct.text}% efficiency, ${rounded} ${unit} of product can actually be collected out of a possible ${theo.text} ${unit}.`)]),
  ];
  return { steps, answers: [{ label: 'Actual yield', value: `${rounded} ${unit}`, raw: fmt(actual) }], actual, warnings };
}

export interface ReverseInput {
  actual: string;
  percent: string;
  /** optional: back-calculate the reactant mass needed */
  equation?: string;
  productFormula?: string;
  reactantFormula?: string;
}

/** Mode 3: theoretical yield needed (and optionally reactant mass needed) for a desired actual yield. */
export function reverseYield(input: ReverseInput): YieldOutput {
  const act = parseQuantity(input.actual, 'Desired actual yield');
  const pct = parseQuantity(input.percent, 'Percent yield');
  if (pct.value > 100) throw new ChemError('Percent yield cannot exceed 100% when planning a synthesis.');
  const theo = act.value / (pct.value / 100);
  const sig = Math.min(act.sigFigs, pct.sigFigs);
  const steps: Step[] = [
    step('given', 'Given', [text(`Desired actual yield = **${act.text} g**`), text(`Expected percent yield = **${pct.text}%**`)]),
    step('required', 'Required', [text(`Theoretical yield needed${input.equation ? ` and the mass of [[${input.reactantFormula}]] required` : ''}`)]),
    PRINCIPLE,
    step('formula', 'Rearranged formula', [math('Theoretical Yield = ', frac('Actual Yield', 'Percent Yield / 100'))]),
    step('substitution', 'Substitution and calculation', [math('Theoretical Yield = ', frac(`${act.text} g`, `${fmt(pct.value / 100)}`), ` = **${fmt(theo)} g**`)]),
  ];
  const answers: FinalAnswer[] = [{ label: 'Theoretical yield needed', value: `${formatSig(theo, sig)} g`, raw: fmt(theo) }];
  let reactantNeeded: number | undefined;
  if (input.equation && input.equation.trim()) {
    if (!input.productFormula || !input.reactantFormula) throw new ChemError('Choose the product and the reactant.');
    // theoretical product mass → reactant mass
    const s = solveStoichiometry({
      equation: input.equation,
      givenFormula: input.productFormula,
      givenAmount: String(theo),
      givenUnit: 'g',
      targetFormula: input.reactantFormula,
      targetUnit: 'g',
    });
    reactantNeeded = s.result;
    const mmP = molarMass(input.productFormula).molarMass;
    const mmR = molarMass(input.reactantFormula).molarMass;
    steps.push(
      step('formula', 'Balanced chemical equation', [eqLine(s.reaction.text)]),
      step('calculation', 'Convert the theoretical product mass to reactant mass', [
        math(
          `${fmt(theo)} g [[${input.productFormula}]] × `,
          frac(`1 mol [[${input.productFormula}]]`, `${fmtMM(mmP)} g`),
          ' × ',
          frac(`${s.target.coefficient} mol [[${input.reactantFormula}]]`, `${s.given.coefficient} mol [[${input.productFormula}]]`),
          ' × ',
          frac(`${fmtMM(mmR)} g`, `1 mol [[${input.reactantFormula}]]`),
          ` = **${fmt(reactantNeeded)} g [[${input.reactantFormula}]]**`,
        ),
      ]),
    );
    answers.push({ label: `${input.reactantFormula} required`, value: `${formatSig(reactantNeeded, sig)} g [[${input.reactantFormula}]]`, raw: fmt(reactantNeeded) });
  }
  steps.push(
    step('answer', 'Final answer', [...answers.map((a) => math(`**${a.label}: ${a.value}**`)), note(`${sig} significant figures.`, 'info')]),
    step('explanation', 'Interpretation', [
      text(`Because only ${pct.text}% of the theoretical product is actually recovered, the reaction must be planned for more product (${formatSig(theo, sig)} g) than is finally wanted (${act.text} g).`),
    ]),
  );
  return { steps, answers, theoretical: theo, reactantNeeded, warnings: [] };
}

export interface FromReactionInput {
  equation: string;
  reactantFormula: string;
  reactantAmount: string;
  reactantUnit: AmountUnit;
  productFormula: string;
  actual?: string;
}

/** Mode 4: theoretical yield from a reaction (excess of other reactants) + percent yield. */
export function yieldFromReaction(input: FromReactionInput): YieldOutput {
  const rx = getBalancedReaction(input.equation);
  const reactant = rx.reactants.find((r) => r.formula === input.reactantFormula);
  const product = rx.products.find((p) => p.formula === input.productFormula);
  if (!reactant) throw new ChemError('Choose a reactant from the equation.');
  if (!product) throw new ChemError('Choose a product from the equation.');
  const s = solveStoichiometry({
    equation: input.equation,
    givenFormula: input.reactantFormula,
    givenAmount: input.reactantAmount,
    givenUnit: input.reactantUnit,
    targetFormula: input.productFormula,
    targetUnit: 'g',
  });
  const steps: Step[] = s.steps
    .filter((st) => st.kind !== 'answer' && st.kind !== 'explanation')
    .map((st) => (st.kind === 'required' ? step('required', 'Required', [text(`Theoretical yield of [[${input.productFormula}]] (g)${input.actual ? ' and the percent yield' : ''}`)]) : st));
  steps.splice(3, 0, PRINCIPLE);
  const theoRounded = formatSig(s.result, s.sigFigs);
  steps.push(step('answer', 'Theoretical yield', [math(`**Theoretical yield = ${theoRounded} g [[${input.productFormula}]]**`), note(`Assumes all other reactants are in excess. Unrounded: ${fmt(s.result)} g.`, 'info')]));
  const answers: FinalAnswer[] = [{ label: 'Theoretical yield', value: `${theoRounded} g [[${input.productFormula}]]`, raw: fmt(s.result) }];
  let percent: number | undefined;
  const warnings: string[] = [];
  if (input.actual && input.actual.trim()) {
    const act = parseQuantity(input.actual, 'Actual yield', { allowZero: true });
    percent = (act.value / s.result) * 100;
    const sig = Math.min(act.sigFigs, s.sigFigs);
    warnings.push(...percentWarnings(percent));
    steps.push(
      step('substitution', 'Percent yield — substitution', [math('Percent Yield = ', frac(`${act.text} g`, `${fmt(s.result)} g`), ' × 100%')]),
      step('calculation', 'Percent yield — calculation', [math(`= ${fmt(percent)}%`)]),
      step('answer', 'Percent yield', [math(`**Percent yield = ${formatSig(percent, sig)}%**`), note('The unrounded theoretical yield is used here to avoid premature rounding.', 'info'), ...warnings.map((w) => note(w, 'warn'))]),
    );
    answers.push({ label: 'Percent yield', value: `${formatSig(percent, sig)}%`, raw: fmt(percent) });
  }
  steps.push(
    step('explanation', 'Interpretation', [
      text(`From ${input.reactantAmount} ${input.reactantUnit} of [[${input.reactantFormula}]], at most ${theoRounded} g of [[${input.productFormula}]] can form.${percent !== undefined ? ` The experiment recovered ${formatSig(percent, 3)}% of this maximum.` : ''}`),
    ]),
  );
  return { steps, answers, theoretical: s.result, percent, warnings };
}
