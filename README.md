# Chemistry Solver

A browser-based chemistry solver for **Chemistry for Engineers, Module 5: Stoichiometry and Chemical Reactions**. It classifies and balances reactions, predicts products, and solves stoichiometry, limiting-reagent and yield problems. Every answer comes with a step-by-step solution.

Built with React, TypeScript and Vite. All calculations run in the browser. The app needs no server, database or API keys.

**Live version:** https://bioe1102group3.github.io/chemistry-solver/  
**Source code:** https://github.com/BIOE1102GROUP3/chemistry-solver  
**Made by:** Group 3 – BIOE1102

---

## 1. Requirements

- **Node.js 18 or newer** (download the LTS version from https://nodejs.org). npm comes with it.
- Any modern browser (Chrome, Edge, Firefox, Safari).

To check what you have, open a terminal and run:

```
node -v
npm -v
```

## 2. Install and run

Open a terminal in the project folder (the folder that contains `package.json`) and run:

```
npm install
npm run dev
```

Then open **http://localhost:5173** in your browser. Press `Ctrl + C` in the terminal to stop the app.

`npm install` is only needed the first time. It downloads the dependencies into `node_modules`.

## 3. Other commands

| Command | What it does |
|---|---|
| `npm test` | Runs the automated test suite (121 tests) |
| `npm run report` | Runs the verification suite and regenerates `TESTING_REPORT.md` and `MODULE_AUDIT.md` |
| `npm run build` | Type-checks and builds the production version into `dist/` |
| `npm run deploy` | Builds and publishes the site to GitHub Pages (`gh-pages` branch) |
| `npm run preview` | Serves the production build at http://localhost:4173 |
| `python scripts/independent_check.py` | Independent re-calculation of the expected answers (optional; needs Python 3) |

## 4. What is in the app

| Section | Purpose |
|---|---|
| Dashboard | Overview, featured reaction, live topic coverage, sample calculation |
| Reaction Classifier | Classifies an equation into the six Module 5 types, or predicts products from reactants using the activity series, the halogen order and solubility rules. Reactions it cannot predict reliably are reported as unsupported instead of guessed. |
| Equation Balancer | Balances with exact fractions; shows atom counts before and after, the conservation-of-mass check and the mole relationships |
| Stoichiometry Calculator | Mole↔mole, mole↔mass and mass↔mass problems by the mole method, plus a molar-mass calculator |
| Limiting Reagent | Two or more reactants in grams or moles; finds the limiting and excess reagents, the leftover amounts and the theoretical product |
| Yield Calculator | Percent yield, actual yield, theoretical yield from a reaction, and planning a synthesis backwards |
| Chemistry Reference | Formulas, periodic table and atomic masses, polyatomic ions, solubility rules, activity series, halogen order, reaction types, unit conversions |
| Topic Checklist | Every Module 5 topic mapped to its feature and to the tests that prove it, with live status |
| Testing & Verification | Runs all 100 verification cases in the browser and can download the report |

Every calculator shows the given values, the required quantity, the chemical principle, the formula or balanced equation, the substitution, the calculation, and the final answer with units and an explanation.

## 5. Accuracy notes

- Atomic masses are the IUPAC (CIAAW) abridged standard atomic weights, the same values used in the module's worked examples.
- Intermediate values keep full precision. The final answer is rounded once, to the fewest significant figures in the given data.
- Inputs are validated: missing values, text, negative numbers, zero (division by zero), unknown elements, lowercase formulas, unbalanced brackets and impossible equations all produce clear error messages.
- The module slides were audited before their examples were implemented. 15 items were found, including a wrong mole ratio in Example 2, unbalanced decomposition equations, and AgCl/PbSO₄ marked (aq) instead of (s). See `MODULE_AUDIT.md`.

## 6. Project structure

```
src/
  chem/            chemistry engine (parser, balancer, stoichiometry, limiting, yield,
                   ions and solubility, classifier, product predictor)
  pages/           one file per app section
  components/      UI building blocks, pixel-art icons, chemical formula rendering
  data/            reaction types, topic checklist, module audit
  verification/    the shared verification cases (used by npm test and the Testing page)
tests/             Vitest test files
scripts/           report generator and independent Python check
Reference/         the Module 5 PDF (included in the submission ZIP; not published to GitHub)
TESTING_REPORT.md  generated test report
MODULE_AUDIT.md    corrections to the source module
DEMO_GUIDE.md      short guide for presenting the app
```

## 7. Deploying online (GitHub Pages)

The live site is hosted free on GitHub Pages from this repository. To publish an update:

```
npm run deploy
```

This builds the app and pushes `dist/` to the `gh-pages` branch. GitHub serves it at https://bioe1102group3.github.io/chemistry-solver/ within a minute or two. The first time, GitHub Pages must be set to **Settings → Pages → Source: Deploy from a branch → `gh-pages` / root**.

The build uses relative paths (`base: './'` in `vite.config.ts`), so the same `dist/` folder also works on Vercel, Netlify or any static host.

## 8. Credits

Academic content: *Module 5 – Stoichiometry and Chemical Reactions*, Chemistry for Engineers (Engr. Rolando Sarmiento III). Solubility rules and the extended activity series are standard general-chemistry reference data and are labelled as additional data in the app. The pixel-art icons and the landscape are original artwork made for this project.
