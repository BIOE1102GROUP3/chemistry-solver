import { ChemError } from './formula';
import { getBalancedReaction, type BalancedReaction } from './balance';
import { fmt, fmtMM, formatSig, parseQuantity, type Quantity } from './numbers';
import { molarMassStep, speciesList, type AmountUnit, type SpeciesRef } from './stoich';
import { eqLine, frac, math, note, step, table, text, type FinalAnswer, type Step } from './solution';

export interface ReactantAmount {
  formula: string;
  amount: string;
  unit: AmountUnit;
}

export interface LimitingInput {
  equation: string;
  amounts: ReactantAmount[];
  productFormula: string;
  productUnit: AmountUnit;
}

export interface ReactantAnalysis {
  ref: SpeciesRef;
  quantity: Quantity;
  unit: AmountUnit;
  moles: number;
  productPossible: number; // mol of product
  consumed: number; // mol actually consumed
  remaining: number; // mol left over
}

export interface LimitingResult {
  reaction: BalancedReaction;
  product: SpeciesRef;
  analyses: ReactantAnalysis[];
  limiting: ReactantAnalysis[];
  excess: ReactantAnalysis[];
  stoichiometricMixture: boolean;
  theoreticalMol: number;
  theoreticalMass: number;
  sigFigs: number;
  answers: FinalAnswer[];
  steps: Step[];
}

const REL_TOL = 1e-9;

export function solveLimiting(input: LimitingInput): LimitingResult {
  const rx = getBalancedReaction(input.equation);
  const list = speciesList(rx);
  const reactants = list.filter((s) => s.side === 'reactant');
  if (reactants.length < 2) {
    throw new ChemError('A limiting-reagent problem needs at least two reactants.', 'With a single reactant, that reactant always limits the product — use the Stoichiometry Calculator.');
  }
  const product = list.find((s) => s.formula === input.productFormula.replace(/\s+/g, '') && s.side === 'product');
  if (!product) throw new ChemError(`Choose a product from the equation (${list.filter((s) => s.side === 'product').map((s) => s.formula).join(', ')}).`);

  const analyses: ReactantAnalysis[] = reactants.map((r) => {
    const a = input.amounts.find((x) => x.formula.replace(/\s+/g, '') === r.formula);
    if (!a || a.amount.trim() === '') {
      throw new ChemError(`Amount of ${r.formula} is required.`, 'Enter an amount for every reactant.');
    }
    const q = parseQuantity(a.amount, `Amount of ${r.formula}`);
    const moles = a.unit === 'g' ? q.value / r.molarMass : q.value;
    return { ref: r, quantity: q, unit: a.unit, moles, productPossible: (moles * product.coefficient) / r.coefficient, consumed: 0, remaining: 0 };
  });

  const minProduct = Math.min(...analyses.map((a) => a.productPossible));
  const limiting = analyses.filter((a) => Math.abs(a.productPossible - minProduct) <= REL_TOL * minProduct);
  const lim = limiting[0];
  const extentMol = lim.moles / lim.ref.coefficient; // "reaction extent"
  analyses.forEach((a) => {
    a.consumed = extentMol * a.ref.coefficient;
    a.remaining = Math.max(0, a.moles - a.consumed);
    if (a.remaining < REL_TOL * a.moles) a.remaining = 0;
  });
  const excess = analyses.filter((a) => !limiting.includes(a));
  const stoichiometricMixture = excess.length === 0;

  const theoreticalMol = minProduct;
  const theoreticalMass = theoreticalMol * product.molarMass;
  const sigFigs = Math.min(...analyses.map((a) => a.quantity.sigFigs));

  const steps: Step[] = [];
  steps.push(
    step('given', 'Given', [
      table(
        ['Reactant', 'Amount given', 'Significant figures'],
        analyses.map((a) => [`[[${a.ref.formula}]]`, `${a.quantity.text} ${a.unit}`, String(a.quantity.sigFigs)]),
        ['l', 'r', 'r'],
      ),
    ]),
  );
  steps.push(
    step('required', 'Required', [
      text(`Identify the limiting and excess reagent(s) and calculate the theoretical amount of [[${product.formula}]] (${input.productUnit === 'g' ? 'grams' : 'moles'}).`),
    ]),
  );
  steps.push(
    step('principle', 'Principle — the limiting reagent', [
      text('When reactants are not mixed in the exact mole ratio of the balanced equation, one runs out first. That reactant — the **limiting reagent** — determines the maximum (theoretical) amount of product. Any reactant left over is the **excess reagent**.'),
      text('Method (Module 5): convert each reactant to moles, calculate how much product each could form, and the reactant giving the **smallest** amount of product is limiting.'),
    ]),
  );
  steps.push(step('formula', 'Balanced chemical equation', [eqLine(rx.text), ...(rx.userWasBalanced ? [] : [note('The equation was balanced automatically before solving.', 'warn')])]));
  const mmNeeded = analyses.filter((a) => a.unit === 'g').map((a) => a.ref.formula);
  if (input.productUnit === 'g') mmNeeded.push(product.formula);
  if (mmNeeded.length) steps.push(molarMassStep([...new Set(mmNeeded)]));

  const gramLines = analyses.filter((a) => a.unit === 'g').map((a) =>
    math(`n([[${a.ref.formula}]]) = ${a.quantity.text} g × `, frac('1 mol', `${fmtMM(a.ref.molarMass)} g`), ` = ${fmt(a.moles)} mol`),
  );
  steps.push(
    step('calculation', 'Step 1 — Convert every reactant to moles', [
      ...gramLines,
      ...analyses.filter((a) => a.unit === 'mol').map((a) => text(`n([[${a.ref.formula}]]) = ${a.quantity.text} mol (already in moles)`)),
    ]),
  );
  steps.push(
    step('calculation', `Step 2 — Product each reactant could form (mol [[${product.formula}]])`, [
      ...analyses.map((a) =>
        math(
          `From [[${a.ref.formula}]]: ${fmt(a.moles)} mol × `,
          frac(`${product.coefficient} mol [[${product.formula}]]`, `${a.ref.coefficient} mol [[${a.ref.formula}]]`),
          ` = **${fmt(a.productPossible)} mol [[${product.formula}]]**`,
        ),
      ),
    ]),
  );

  // module-style "required vs available" check (first two reactants vs the limiting one)
  const reqLines = excess.map((e) => {
    const need = (lim.moles * e.ref.coefficient) / lim.ref.coefficient;
    return math(
      `${fmt(lim.moles)} mol [[${lim.ref.formula}]] requires ${fmt(lim.moles)} × `,
      frac(`${e.ref.coefficient} mol [[${e.ref.formula}]]`, `${lim.ref.coefficient} mol [[${lim.ref.formula}]]`),
      ` = ${fmt(need)} mol [[${e.ref.formula}]]; ${fmt(e.moles)} mol is available (more than enough).`,
    );
  });
  const otherWay = analyses
    .filter((a) => !limiting.includes(a))
    .map((a) => {
      const need = (a.moles * lim.ref.coefficient) / a.ref.coefficient;
      return text(`Conversely, all ${fmt(a.moles)} mol [[${a.ref.formula}]] would require ${fmt(need)} mol [[${lim.ref.formula}]], but only ${fmt(lim.moles)} mol is available — so [[${lim.ref.formula}]] runs out first.`);
    });
  steps.push(
    step('check', 'Step 3 — Identify the limiting reagent', [
      stoichiometricMixture
        ? note('All reactants give the same amount of product: they are present in the exact stoichiometric ratio, so they are all consumed completely and none is in excess.', 'ok')
        : note(`${limiting.map((l) => `[[${l.ref.formula}]]`).join(' and ')} gives the smallest amount of product → **limiting reagent**. ${excess.map((e) => `[[${e.ref.formula}]]`).join(', ')} → **excess reagent**.`, 'ok'),
      ...reqLines,
      ...otherWay,
    ]),
  );
  if (!stoichiometricMixture) {
    steps.push(
      step('calculation', 'Step 4 — Excess reagent remaining', [
        ...excess.map((e) =>
          math(
            `[[${e.ref.formula}]] used = ${fmt(lim.moles)} mol [[${lim.ref.formula}]] × `,
            frac(`${e.ref.coefficient} mol [[${e.ref.formula}]]`, `${lim.ref.coefficient} mol [[${lim.ref.formula}]]`),
            ` = ${fmt(e.consumed)} mol;  left over = ${fmt(e.moles)} − ${fmt(e.consumed)} = **${fmt(e.remaining)} mol** (${fmt(e.remaining * e.ref.molarMass)} g)`,
          ),
        ),
      ]),
    );
  }
  const theoreticalValue = input.productUnit === 'g' ? theoreticalMass : theoreticalMol;
  steps.push(
    step('calculation', `Step ${stoichiometricMixture ? 4 : 5} — Theoretical amount of product`, [
      math(
        `n([[${product.formula}]]) = ${fmt(lim.moles)} mol [[${lim.ref.formula}]] × `,
        frac(`${product.coefficient} mol [[${product.formula}]]`, `${lim.ref.coefficient} mol [[${lim.ref.formula}]]`),
        ` = **${fmt(theoreticalMol)} mol [[${product.formula}]]**`,
      ),
      ...(input.productUnit === 'g'
        ? [math(`m([[${product.formula}]]) = ${fmt(theoreticalMol)} mol × ${fmtMM(product.molarMass)} g/mol = **${fmt(theoreticalMass)} g**`)]
        : []),
    ]),
  );
  const rounded = formatSig(theoreticalValue, sigFigs);
  const answers: FinalAnswer[] = [
    {
      label: 'Limiting reagent',
      value: stoichiometricMixture ? 'None (stoichiometric mixture)' : limiting.map((l) => `[[${l.ref.formula}]]`).join(', '),
    },
    {
      label: 'Excess reagent',
      value: stoichiometricMixture ? 'None' : excess.map((e) => `[[${e.ref.formula}]] (${formatSig(e.remaining, sigFigs)} mol left)`).join(', '),
    },
    {
      label: `Theoretical ${product.formula}`,
      value: `${rounded} ${input.productUnit} [[${product.formula}]]`,
      raw: `${fmt(theoreticalValue)} ${input.productUnit}`,
      note: `Rounded to ${sigFigs} significant figure${sigFigs > 1 ? 's' : ''} (fewest in the given data).`,
    },
  ];
  steps.push(
    step('answer', 'Final answer', [
      table(['Result', 'Value'], answers.map((a) => [a.label, a.value]), ['l', 'l']),
      note(`Unrounded theoretical amount: ${fmt(theoreticalValue)} ${input.productUnit}. ${answers[2].note}`, 'info'),
    ]),
  );
  steps.push(
    step('explanation', 'Why the limiting reagent controls the reaction', [
      text(
        stoichiometricMixture
          ? 'Because the reactants are present in exactly the ratio of the coefficients, they are used up at the same moment and the product amount can be calculated from any of them.'
          : `The reaction can only continue while every reactant is present. [[${lim.ref.formula}]] is used up after forming ${fmt(theoreticalMol, 4)} mol of [[${product.formula}]]; at that point the reaction stops even though ${excess
              .map((e) => `${fmt(e.remaining, 4)} mol of [[${e.ref.formula}]]`)
              .join(' and ')} remain unreacted. The theoretical yield must therefore be calculated from the limiting reagent, not from the reagent in excess.`,
      ),
    ]),
  );

  return { reaction: rx, product, analyses, limiting, excess, stoichiometricMixture, theoreticalMol, theoreticalMass, sigFigs, answers, steps };
}
