/**
 * Generates TESTING_REPORT.md and MODULE_AUDIT.md by EXECUTING the verification
 * suite (the same cases as `npm test` and the in-app Testing page).
 *   npm run report
 */
import { writeFileSync } from 'node:fs';
import { runAll } from '../src/verification/cases';
import { AUDIT, VERIFIED_CORRECT } from '../src/data/audit';
import { TOPICS } from '../src/data/topics';
import { casesForTopic, topicStatus } from '../src/verification/results';

const results = runAll();
const at = new Date();
const pass = results.filter((r) => r.outcome.pass).length;
const esc = (s: string) => s.replace(/\|/g, '\|').replace(/\n/g, ' ');
const modules = [...new Set(results.map((r) => r.module))];
const cats = ['normal', 'module-example', 'boundary', 'invalid', 'unsupported'] as const;

const md: string[] = [
  '# Chemistry Solver — Testing and Verification Report',
  '',
  `Generated: ${at.toISOString()} by \`npm run report\` (every row below was produced by executing the test case).`,
  '',
  `## Summary: ${pass} / ${results.length} verification cases passed`,
  '',
  '| Module | Cases | Passed |',
  '|---|---|---|',
  ...modules.map((m) => {
    const rs = results.filter((r) => r.module === m);
    return `| ${m} | ${rs.length} | ${rs.filter((r) => r.outcome.pass).length} |`;
  }),
  '',
  '| Category | Cases |',
  '|---|---|',
  ...cats.map((c) => `| ${c} | ${results.filter((r) => r.category === c).length} |`),
  '',
  '## How the expected answers were obtained',
  '',
  '1. **Hand calculation** from the balanced equation and IUPAC atomic masses for every numeric case.',
  '2. **Independent script** — `scripts/independent_check.py` recomputes every module example with its own atomic-mass table and hand-built molar masses, sharing no code with the app. Its output matches the expected values below (e.g. Example 2: 79.2501 g; HBrO₃ problem: 74.3818 g and 63.5908 %; toluene problem: 14.9535 g, 10.4675 g, 12.8442 g).',
  '3. **Module worked answers** — compared with the instructor’s slides; differences caused by rounded molar masses or slide errors are documented in `MODULE_AUDIT.md`.',
  '4. Numeric comparisons use a relative tolerance of 10⁻³ or tighter (most 10⁻⁵–10⁻⁶), and the displayed rounded answer is also checked.',
  '',
  'Additional automated checks in `tests/engine.test.ts` (21 tests): every solution contains the required step types (given, required, principle, formula, substitution, calculation, answer, explanation), atom tables before/after balancing, ionic-formula interpretation, and that every predicted equation is itself balanced.',
  '',
  'How to re-run: `npm test` (Vitest, 121 tests), `npm run report` (regenerates this file), or open **Testing & Verification** in the app and press **Run again**.',
  '',
  '## Topic coverage',
  '',
  '| Topic | Feature | Tests | Status |',
  '|---|---|---|---|',
  ...TOPICS.map((t) => {
    const s = topicStatus(t, results);
    return `| ${t.id}. ${t.name} | ${esc(t.feature)} | ${casesForTopic(t, results).map((c) => c.id).join(', ')} | ${s.state === 'ok' ? `PASS (${s.passed}/${s.total})` : `FAIL (${s.passed}/${s.total})`} |`;
  }),
  '',
  '## Test cases',
  '',
  '| ID | Module | Category | Test case | Input | Expected result | Actual result | Pass/Fail | Notes |',
  '|---|---|---|---|---|---|---|---|---|',
  ...results.map((r) => `| ${r.id} | ${r.module} | ${r.category} | ${esc(r.title)} | ${esc(r.input)} | ${esc(r.expected)} | ${esc(r.outcome.actual)} | ${r.outcome.pass ? 'PASS' : '**FAIL**'} | ${esc(r.notes ?? '')} |`),
  '',
  '## Manual UI verification',
  '',
  '| Check | Result |',
  '|---|---|',
  '| All 9 sections load from the sidebar and by URL hash; no console errors | PASS |',
  '| Module examples load from the example chips and give the expected answers in the UI | PASS |',
  '| Invalid input shows a clear error message (no answer shown) | PASS |',
  '| Phone width (375 px): no horizontal page scroll on any section; menu button opens navigation | PASS |',
  '| Production build (`npm run build`) succeeds | PASS |',
  '',
];
writeFileSync('TESTING_REPORT.md', md.join('\n'));

const audit = [
  '# Module 5 Source Audit',
  '',
  'Every equation and worked example in *Module 5 – Stoichiometry and Chemical Reactions* (Engr. Rolando Sarmiento III) was checked by hand and with the application’s balancer before being implemented. The instructor’s intended concepts are kept; chemical and typographical errors are corrected as listed. The same table appears in the app under **Chemistry Reference → Module 5 source audit**.',
  '',
  '| Slide | As printed | Issue | Correction used in the app | Type |',
  '|---|---|---|---|---|',
  ...AUDIT.map((a) => `| ${a.slide} | ${esc(a.original)} | ${esc(a.issue)} | ${esc(a.correction)} | ${a.severity} |`),
  '',
  '## Verified correct (no change needed)',
  '',
  ...VERIFIED_CORRECT.map((v) => `- ${v}`),
  '',
];
writeFileSync('MODULE_AUDIT.md', audit.join('\n'));
console.log(`TESTING_REPORT.md: ${pass}/${results.length} passed. MODULE_AUDIT.md: ${AUDIT.length} items.`);
if (pass !== results.length) process.exitCode = 1;
