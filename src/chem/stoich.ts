import { ChemError, molarMass } from './formula';
import { getBalancedReaction, type BalancedReaction } from './balance';
import { fmt, fmtMM, formatSig, parseQuantity, type Quantity } from './numbers';
import { eqLine, frac, math, note, step, table, text, type FinalAnswer, type Step } from './solution';

export type AmountUnit = 'g' | 'mol';

export interface SpeciesRef {
  index: number; // index into [...reactants, ...products]
  formula: string;
  coefficient: number;
  molarMass: number;
  side: 'reactant' | 'product';
}

export function speciesList(rx: BalancedReaction): SpeciesRef[] {
  const all = [...rx.reactants, ...rx.products];
  return all.map((s, i) => ({
    index: i,
    formula: s.formula,
    coefficient: rx.coefficients[i],
    molarMass: molarMass(s.formula).molarMass,
    side: i < rx.reactants.length ? 'reactant' : 'product',
  }));
}

/** Step showing the molar-mass breakdown of one or more formulas. */
export function molarMassStep(formulas: string[], title = 'Molar masses (from atomic masses)'): Step {
  const lines = formulas.map((f) => {
    const mm = molarMass(f);
    const parts = mm.terms.map((t) => (t.count === 1 ? `${t.atomicMass}` : `${t.count}(${t.atomicMass})`)).join(' + ');
    return math(`M([[${f}]]) = ${parts} = **${fmtMM(mm.molarMass)} g/mol**`);
  });
  return step('formula', title, lines);
}

export interface StoichInput {
  equation: string;
  givenFormula: string;
  givenAmount: string;
  givenUnit: AmountUnit;
  targetFormula: string;
  targetUnit: AmountUnit;
}

export interface StoichResult {
  reaction: BalancedReaction;
  given: SpeciesRef;
  target: SpeciesRef;
  molesGiven: number;
  molesTarget: number;
  result: number; // in target unit
  sigFigs: number;
  answer: FinalAnswer;
  steps: Step[];
  conversionType: string;
}

function findSpecies(list: SpeciesRef[], formula: string, label: string): SpeciesRef {
  const f = formula.replace(/\s+/g, '');
  const s = list.find((x) => x.formula === f);
  if (!s) {
    throw new ChemError(
      `${label} "${formula}" is not in the equation.`,
      `Choose one of: ${list.map((x) => x.formula).join(', ')}.`,
    );
  }
  return s;
}

const unitWord = (u: AmountUnit) => (u === 'g' ? 'mass' : 'moles');

export function solveStoichiometry(input: StoichInput): StoichResult {
  const rx = getBalancedReaction(input.equation);
  const list = speciesList(rx);
  const given = findSpecies(list, input.givenFormula, 'Given substance');
  const target = findSpecies(list, input.targetFormula, 'Required substance');
  const q: Quantity = parseQuantity(input.givenAmount, `Amount of ${given.formula}`);
  if (given.index === target.index && input.givenUnit === input.targetUnit) {
    throw new ChemError('The given and required quantities are identical.', 'Choose a different substance or unit for the answer.');
  }

  const conversionType = `${input.givenUnit === 'g' ? 'Mass' : 'Mole'}-to-${input.targetUnit === 'g' ? 'mass' : 'mole'}`;
  const steps: Step[] = [];
  steps.push(
    step('given', 'Given', [
      text(`${unitWord(input.givenUnit) === 'mass' ? 'Mass' : 'Amount'} of [[${given.formula}]] = **${q.text} ${input.givenUnit}** (${q.sigFigs} significant figure${q.sigFigs > 1 ? 's' : ''})`),
      ...(q.ambiguous ? [note(`"${q.text}" has trailing zeros without a decimal point; they are treated as not significant.`, 'info')] : []),
    ]),
  );
  steps.push(
    step('required', 'Required', [
      text(`${input.targetUnit === 'g' ? 'Mass (g)' : 'Amount (mol)'} of [[${target.formula}]] — a **${conversionType.toLowerCase()}** conversion.`),
    ]),
  );
  steps.push(
    step('principle', 'Principle — the mole method', [
      text('Coefficients in a balanced equation give the ratio of **moles**, not grams. So we always (1) convert the given quantity to moles, (2) use the mole ratio from the balanced equation, and (3) convert moles of the required substance to the requested unit.'),
      math('grams A', ' → ', 'mol A', ' → ', 'mol B', ' → ', 'grams B'),
    ]),
  );
  steps.push(
    step('formula', 'Balanced chemical equation', [
      eqLine(rx.text),
      ...(rx.userWasBalanced ? [] : [note('The equation entered was not balanced; it was balanced automatically before using its coefficients.', 'warn')]),
    ]),
  );
  const needMM = new Set<string>();
  if (input.givenUnit === 'g') needMM.add(given.formula);
  if (input.targetUnit === 'g') needMM.add(target.formula);
  if (needMM.size) steps.push(molarMassStep([...needMM]));

  // Step 1: to moles
  let molesGiven = q.value;
  if (input.givenUnit === 'g') {
    molesGiven = q.value / given.molarMass;
    steps.push(
      step('calculation', 'Step 1 — Convert mass of the given substance to moles', [
        math('n = ', frac('m', 'M')),
        math(`n([[${given.formula}]]) = ${q.text} g [[${given.formula}]] × `, frac(`1 mol [[${given.formula}]]`, `${fmtMM(given.molarMass)} g [[${given.formula}]]`), ` = **${fmt(molesGiven)} mol [[${given.formula}]]**`),
      ]),
    );
  } else {
    steps.push(step('calculation', 'Step 1 — Moles of the given substance', [text(`Already in moles: n([[${given.formula}]]) = ${q.text} mol.`)]));
  }

  // Step 2: mole ratio
  const ratio = target.coefficient / given.coefficient;
  const molesTarget = molesGiven * ratio;
  if (given.index !== target.index) {
    steps.push(
      step('calculation', 'Step 2 — Apply the mole ratio from the balanced equation', [
        text(`From the coefficients: ${given.coefficient} mol [[${given.formula}]] ≙ ${target.coefficient} mol [[${target.formula}]]`),
        math(`n([[${target.formula}]]) = ${fmt(molesGiven)} mol [[${given.formula}]] × `, frac(`${target.coefficient} mol [[${target.formula}]]`, `${given.coefficient} mol [[${given.formula}]]`), ` = **${fmt(molesTarget)} mol [[${target.formula}]]**`),
      ]),
    );
  }

  // Step 3: to target unit
  let result = molesTarget;
  if (input.targetUnit === 'g') {
    result = molesTarget * target.molarMass;
    steps.push(
      step('calculation', 'Step 3 — Convert moles of the required substance to mass', [
        math('m = n × M'),
        math(`m([[${target.formula}]]) = ${fmt(molesTarget)} mol × `, frac(`${fmtMM(target.molarMass)} g [[${target.formula}]]`, `1 mol [[${target.formula}]]`), ` = **${fmt(result)} g [[${target.formula}]]**`),
      ]),
    );
  }

  // combined dimensional analysis line
  const chain: (string | { frac: [string, string] })[] = [`${q.text} ${input.givenUnit} [[${given.formula}]]`];
  if (input.givenUnit === 'g') chain.push(' × ', frac(`1 mol [[${given.formula}]]`, `${fmtMM(given.molarMass)} g [[${given.formula}]]`));
  if (given.index !== target.index) chain.push(' × ', frac(`${target.coefficient} mol [[${target.formula}]]`, `${given.coefficient} mol [[${given.formula}]]`));
  if (input.targetUnit === 'g') chain.push(' × ', frac(`${fmtMM(target.molarMass)} g [[${target.formula}]]`, `1 mol [[${target.formula}]]`));
  chain.push(` = ${fmt(result)} ${input.targetUnit}`);
  steps.push(step('substitution', 'Complete calculation in one line (dimensional analysis)', [{ type: 'math', parts: chain }]));

  const sig = q.sigFigs;
  const rounded = formatSig(result, sig);
  const answer: FinalAnswer = {
    label: `${input.targetUnit === 'g' ? 'Mass' : 'Amount'} of ${target.formula}`,
    value: `${rounded} ${input.targetUnit} [[${target.formula}]]`,
    raw: `${fmt(result)} ${input.targetUnit}`,
    note: `Rounded to ${sig} significant figure${sig > 1 ? 's' : ''} (limited by the given ${q.text} ${input.givenUnit}; coefficients are exact and molar masses carry more digits).`,
  };
  steps.push(
    step('answer', 'Final answer', [
      math(`**${rounded} ${input.targetUnit} [[${target.formula}]]**`),
      note(answer.note!, 'info'),
    ]),
  );
  steps.push(
    step('explanation', 'Interpretation', [
      text(
        `${q.text} ${input.givenUnit} of [[${given.formula}]] corresponds to ${fmt(molesGiven, 4)} mol. Because the balanced equation relates [[${given.formula}]] and [[${target.formula}]] in a ${given.coefficient} : ${target.coefficient} mole ratio, ${
          target.side === 'product' && given.side === 'reactant' ? 'it can produce' : target.side === 'reactant' && given.side === 'reactant' ? 'it reacts with' : 'it corresponds to'
        } ${fmt(molesTarget, 4)} mol of [[${target.formula}]]${input.targetUnit === 'g' ? `, which has a mass of ${rounded} g` : ''}.${
          given.side === 'reactant' && target.side === 'product' ? ' This assumes the other reactants are present in excess.' : ''
        }`,
      ),
    ]),
  );

  return { reaction: rx, given, target, molesGiven, molesTarget, result, sigFigs: sig, answer, steps, conversionType };
}

/** Standalone molar-mass / mass↔mole conversion for a single substance. */
export interface ConversionResult {
  steps: Step[];
  answer: FinalAnswer;
  value: number;
  molarMass: number;
}

export function convertSingle(formula: string, amount: string, from: AmountUnit): ConversionResult {
  const mm = molarMass(formula);
  const q = parseQuantity(amount, `Amount of ${mm.formula}`);
  const to: AmountUnit = from === 'g' ? 'mol' : 'g';
  const value = from === 'g' ? q.value / mm.molarMass : q.value * mm.molarMass;
  const rounded = formatSig(value, q.sigFigs);
  const steps: Step[] = [
    step('given', 'Given', [text(`${q.text} ${from} of [[${mm.formula}]]`)]),
    step('required', 'Required', [text(`${to === 'g' ? 'Mass in grams' : 'Amount in moles'} of [[${mm.formula}]]`)]),
    step('formula', 'Molar mass', [
      table(
        ['Element', 'Atoms', 'Atomic mass (g/mol)', 'Subtotal (g/mol)'],
        mm.terms.map((t) => [`${t.symbol} (${t.name})`, String(t.count), String(t.atomicMass), fmtMM(t.subtotal)]),
        ['l', 'r', 'r', 'r'],
      ),
      math(`M([[${mm.formula}]]) = **${fmtMM(mm.molarMass)} g/mol**`),
    ]),
    step('calculation', from === 'g' ? 'Mass → moles' : 'Moles → mass', [
      from === 'g' ? math('n = ', frac('m', 'M'), ' = ', frac(`${q.text} g`, `${fmtMM(mm.molarMass)} g/mol`), ` = ${fmt(value)} mol`)
        : math(`m = n × M = ${q.text} mol × ${fmtMM(mm.molarMass)} g/mol = ${fmt(value)} g`),
    ]),
    step('answer', 'Final answer', [math(`**${rounded} ${to} [[${mm.formula}]]**`), note(`${q.sigFigs} significant figures, matching the given value.`, 'info')]),
  ];
  return { steps, answer: { label: `${mm.formula}`, value: `${rounded} ${to}`, raw: fmt(value) }, value, molarMass: mm.molarMass };
}
