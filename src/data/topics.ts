import type { Route } from '../routes';

export interface Topic {
  id: string;
  group: string;
  name: string;
  description: string;
  route: Route;
  feature: string;
  /** verification case ID prefixes or exact IDs that test this topic */
  tests: string[];
}

export const TOPIC_GROUPS = [
  'A. Chemical Reactions and Equations',
  'B. Classification of Chemical Reactions',
  'C. Balancing Chemical Equations',
  'D. Stoichiometry',
  'E. Limiting and Excess Reagents',
  'F. Theoretical, Actual and Percent Yield',
  'G. Accuracy and Validation',
];

const G = TOPIC_GROUPS;

export const TOPICS: Topic[] = [
  { id: 'A1', group: G[0], name: 'Definition of a chemical reaction', description: 'A process in which substances are changed into one or more new substances.', route: 'reference', feature: 'Reference › Reactions; Classifier explanations', tests: ['CL-01', 'CL-02'] },
  { id: 'A2', group: G[0], name: 'Chemical equations', description: 'Shorthand representation of a reaction with symbols, formulas and an arrow.', route: 'balancer', feature: 'Equation parser (→, ->, =), formatted equation display', tests: ['BAL-15', 'BAL-17', 'BAL-01'] },
  { id: 'A3', group: G[0], name: 'Reactants and products', description: 'Starting materials (left of the arrow) and substances formed (right).', route: 'classifier', feature: 'Classifier substance table (role and type of each species)', tests: ['CL-05', 'CL-06'] },
  { id: 'A4', group: G[0], name: 'Physical states (s), (l), (g), (aq)', description: 'State symbols written after each formula.', route: 'balancer', feature: 'State symbols parsed, preserved and displayed; predicted products are given states', tests: ['MM-05', 'BAL-09', 'PR-05'] },
  { id: 'A5', group: G[0], name: 'Writing chemical equations', description: 'Write reactant formulas → decide reaction type → write product formulas → balance.', route: 'classifier', feature: 'Product predictor follows the module’s 4-step procedure', tests: ['PR-01', 'PR-04', 'PR-07'] },
  { id: 'A6', group: G[0], name: 'Predicting reaction products', description: 'Products predicted from supported reaction patterns; unsupported cases are explained, not guessed.', route: 'classifier', feature: 'Predict Products tab (activity series, solubility rules, oxide rules)', tests: ['PR-'] },

  { id: 'B1', group: G[1], name: 'Synthesis / Combination', description: 'A + B → AB, including all five sub-patterns in Module 5.', route: 'classifier', feature: 'Classification + prediction', tests: ['CL-02', 'CL-08', 'PR-09', 'PR-10', 'PR-13'] },
  { id: 'B2', group: G[1], name: 'Decomposition', description: 'AB → A + B: hydrates, bicarbonates, carbonates, chlorates, metal oxides, water.', route: 'classifier', feature: 'Classification + prediction', tests: ['CL-01', 'CL-13', 'PR-07', 'PR-12'] },
  { id: 'B3', group: G[1], name: 'Single displacement / replacement', description: 'A + BY → AY + B, decided with the activity series.', route: 'classifier', feature: 'Classification, prediction and feasibility check', tests: ['CL-03', 'CL-12', 'CL-16', 'CL-17', 'PR-01', 'PR-02', 'PR-14'] },
  { id: 'B4', group: G[1], name: 'Double displacement / metathesis', description: 'AX + BY → AY + BX; driven by precipitate, gas or water.', route: 'classifier', feature: 'Classification + prediction with solubility rules', tests: ['CL-06', 'CL-07', 'PR-05', 'PR-06', 'PR-17'] },
  { id: 'B5', group: G[1], name: 'Neutralization', description: 'Acid + base → salt + water (also metal oxide + acid, nonmetal oxide + base, NH₃ + acid).', route: 'classifier', feature: 'Classification + prediction', tests: ['CL-05', 'CL-09', 'CL-10', 'CL-11', 'PR-04'] },
  { id: 'B6', group: G[1], name: 'Combustion', description: 'Reaction with O₂; complete (excess O₂) vs incomplete (limited O₂).', route: 'classifier', feature: 'Classification + prediction with O₂ supply option', tests: ['CL-04', 'CL-14', 'PR-08', 'PR-21'] },
  { id: 'B7', group: G[1], name: 'Metal activity series & halogen order', description: 'Used to decide whether displacement occurs.', route: 'reference', feature: 'Reference tables; used by predictor and classifier', tests: ['PR-03', 'PR-15', 'PR-16'] },
  { id: 'B8', group: G[1], name: 'Unsupported reactions', description: 'Reactions outside the implemented rules are reported as unsupported instead of guessed.', route: 'classifier', feature: 'Predictor “unsupported” result with explanation', tests: ['CL-15', 'PR-18', 'PR-19', 'PR-20'] },

  { id: 'C1', group: G[2], name: 'Equation balancer', description: 'Accepts formulas with subscripts, parentheses, polyatomic groups and hydrates; changes only coefficients.', route: 'balancer', feature: 'Exact rational null-space balancer', tests: ['BAL-0', 'MM-02', 'MM-03'] },
  { id: 'C2', group: G[2], name: 'Atom counts & Law of Conservation of Mass', description: 'Atom counts before/after and total mass of reactants = products.', route: 'balancer', feature: 'Before/after atom tables and mass check', tests: ['BAL-10', 'BAL-11', 'BAL-12'] },
  { id: 'C3', group: G[2], name: 'Coefficients as mole relationships', description: 'Coefficients read as moles (e.g. 1 mol Al₂O₃ ≙ 3 mol H₂O).', route: 'balancer', feature: 'Mole-relationship table', tests: ['BAL-01', 'BAL-03'] },
  { id: 'C4', group: G[2], name: 'Invalid / impossible equations', description: 'Unknown elements, missing atoms, non-unique or impossible equations are rejected.', route: 'balancer', feature: 'Validation with explanatory errors', tests: ['BAL-13', 'BAL-14', 'BAL-16', 'MM-06', 'MM-07', 'MM-08', 'MM-09'] },

  { id: 'D1', group: G[3], name: 'Stoichiometry & the mole method', description: 'Quantitative relationships; convert to moles, use mole ratio, convert back.', route: 'stoichiometry', feature: 'Step-by-step mole-method solutions', tests: ['ST-01', 'ST-03'] },
  { id: 'D2', group: G[3], name: 'Molar mass', description: 'Sum of atomic masses × subscripts.', route: 'stoichiometry', feature: 'Molar mass calculator with breakdown', tests: ['MM-01', 'MM-02', 'MM-03', 'MM-04'] },
  { id: 'D3', group: G[3], name: 'Mole ratios', description: 'Ratios from balanced-equation coefficients.', route: 'stoichiometry', feature: 'Mole-ratio conversion factor shown as a fraction', tests: ['ST-05'] },
  { id: 'D4', group: G[3], name: 'Mole ↔ mass conversions', description: 'n = m / M and m = n × M.', route: 'stoichiometry', feature: 'Single-substance converter + stoichiometry modes', tests: ['MM-11', 'ST-04', 'ST-06'] },
  { id: 'D5', group: G[3], name: 'Mole-to-mole calculations', description: 'Given moles of A, find moles of B.', route: 'stoichiometry', feature: 'mol → mol mode', tests: ['ST-05'] },
  { id: 'D6', group: G[3], name: 'Mass-to-mass calculations', description: 'Given grams of A, find grams of B (Module Examples 1 and 2).', route: 'stoichiometry', feature: 'g → g mode', tests: ['ST-01', 'ST-02', 'ST-03'] },

  { id: 'E1', group: G[4], name: 'Limiting reagent', description: 'The reactant that runs out first and limits the product.', route: 'limiting', feature: 'Limiting reagent calculator (2+ reactants, g or mol)', tests: ['LR-01', 'LR-02', 'LR-03'] },
  { id: 'E2', group: G[4], name: 'Excess reagent', description: 'Reactant left over, with remaining amount.', route: 'limiting', feature: 'Excess remaining in mol and g', tests: ['LR-01', 'LR-03', 'LR-04'] },
  { id: 'E3', group: G[4], name: 'Theoretical amount of product', description: 'Calculated from the limiting reagent.', route: 'limiting', feature: 'Product possible from each reactant compared', tests: ['LR-01', 'LR-03'] },

  { id: 'F1', group: G[5], name: 'Theoretical yield', description: 'Maximum product predicted by stoichiometry.', route: 'yield', feature: 'From-reaction mode', tests: ['YD-03', 'YD-04'] },
  { id: 'F2', group: G[5], name: 'Actual yield', description: 'Product actually obtained; can be predicted from % yield.', route: 'yield', feature: 'Actual-yield and reverse modes', tests: ['YD-04', 'YD-05'] },
  { id: 'F3', group: G[5], name: 'Percent yield', description: '(Actual ÷ Theoretical) × 100%.', route: 'yield', feature: 'Percent-yield mode with formula, substitution and interpretation', tests: ['YD-01', 'YD-02', 'YD-06', 'YD-07'] },

  { id: 'G1', group: G[6], name: 'Significant figures & no premature rounding', description: 'Answers rounded once, at the end, to the fewest significant figures in the data.', route: 'testing', feature: 'Sig-fig counter and formatter', tests: ['SF-'] },
  { id: 'G2', group: G[6], name: 'Input validation', description: 'Missing, negative, zero, non-numeric inputs and division by zero are rejected with clear messages.', route: 'testing', feature: 'Validation in every calculator', tests: ['ST-08', 'ST-09', 'ST-10', 'ST-11', 'ST-12', 'LR-05', 'LR-06', 'LR-07', 'YD-08', 'YD-09', 'MM-10'] },
];
