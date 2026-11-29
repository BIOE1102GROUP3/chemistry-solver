import { useEffect, useState } from 'react';
import { Scale } from 'lucide-react';
import { AnswerBox, BlockButton, CalcLayout, EmptyOutput, ErrorBox, ExamplePicker, Field, Notice, PageHeader, Panel, StepList } from '../components/ui';
import { PlainEquation, Rich } from '../components/Chem';
import { balanceEquation, type BalanceResult } from '../chem/balance';
import { fmtMM } from '../chem/numbers';
import { logActivity } from '../activity';

export const BALANCER_EXAMPLES = [
  { label: 'Na + H2O → NaOH + H2', eq: 'Na(s) + H2O(l) -> NaOH(aq) + H2(g)', note: 'Module 5 balancing exercise 1' },
  { label: 'C2H5OH + O2 → CO2 + H2O', eq: 'C2H5OH + O2 -> CO2 + H2O', note: 'Module 5 balancing exercise 2' },
  { label: 'Al + H2SO4 → …', eq: 'Al + H2SO4 -> Al2(SO4)3 + H2', note: 'Module 5 Example 2' },
  { label: 'Cu + HNO3 → …', eq: 'Cu + HNO3 -> Cu(NO3)2 + NO + H2O', note: 'Module 5 Example 3' },
  { label: 'Mg(HCO3)2 → …', eq: 'Mg(HCO3)2 -> MgO + H2O + CO2', note: 'Module 5 decomposition table (corrected)' },
  { label: 'Fe + O2 → Fe2O3', eq: 'Fe + O2 -> Fe2O3' },
  { label: 'C7H8 + KMnO4 → …', eq: 'C7H8 + KMnO4 -> KC7H5O2 + MnO2 + KOH + H2O', note: 'Module 5 yield problem 6' },
  { label: 'CuSO4·5H2O → …', eq: 'CuSO4·5H2O(s) -> CuSO4(s) + H2O(g)' },
];

export default function Balancer({ params }: { params: URLSearchParams }) {
  const [eq, setEq] = useState(params.get('eq') ?? '');
  const [result, setResult] = useState<BalanceResult | null>(null);
  const [error, setError] = useState<unknown>(null);

  const run = (value = eq) => {
    setError(null);
    setResult(null);
    try {
      const r = balanceEquation(value);
      setResult(r);
      logActivity(`Balanced: ${r.balancedText.replace(/\([a-z]+\)/g, '')}`, 'balancer');
    } catch (e) {
      setError(e);
    }
  };

  useEffect(() => {
    const p = params.get('eq');
    if (p) {
      setEq(p);
      run(p);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <PageHeader
        icon="scales"
        title="Chemical Equation Balancer"
        subtitle="Enter a skeleton equation. The balancer changes only the coefficients — never the formulas — and proves the result with atom counts and a mass check."
        topics={['Balancing equations', 'Law of Conservation of Mass', 'Mole relationships']}
      />
      <CalcLayout
        inputs={
          <Panel title="Input" icon="scales">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                run();
              }}
            >
              <Field
                label="Chemical equation"
                hint={
                  <>
                    Use <code>-&gt;</code>, <code>→</code> or <code>=</code> for the arrow and <code>+</code> between species. Parentheses, hydrates
                    (<code>CuSO4·5H2O</code> or <code>CuSO4.5H2O</code>) and states <code>(s) (l) (g) (aq)</code> are supported. Formulas are case-sensitive.
                  </>
                }
              >
                {(id) => (
                  <textarea
                    id={id}
                    className="input"
                    rows={3}
                    value={eq}
                    onChange={(e) => setEq(e.target.value)}
                    placeholder="e.g. Al + H2SO4 -> Al2(SO4)3 + H2"
                    spellCheck={false}
                  />
                )}
              </Field>
              <div className="btn-row">
                <BlockButton type="submit">
                  <Scale size={18} /> Balance
                </BlockButton>
                <BlockButton
                  variant="stone"
                  onClick={() => {
                    setEq('');
                    setResult(null);
                    setError(null);
                  }}
                >
                  Clear
                </BlockButton>
              </div>
            </form>
            <div style={{ marginTop: 16 }}>
              <ExamplePicker
                examples={BALANCER_EXAMPLES}
                onPick={(i) => {
                  setEq(BALANCER_EXAMPLES[i].eq);
                  run(BALANCER_EXAMPLES[i].eq);
                }}
              />
            </div>
          </Panel>
        }
        output={
          <>
            <ErrorBox error={error} />
            {!result && !error && <EmptyOutput text="The balanced equation, atom counts and every solving step will appear here." />}
            {result && (
              <>
                <AnswerBox
                  answers={[
                    { label: 'Balanced equation', value: result.balancedText },
                    { label: 'Coefficients', value: result.coefficients.join(' : ') },
                    { label: 'Mass check', value: `${fmtMM(result.massLeft)} g = ${fmtMM(result.massRight)} g` },
                  ]}
                />
                {result.wasAlreadyBalanced ? (
                  <Notice tone="ok">The equation you entered was already balanced{result.species.some((s) => s.explicitCoefficient) ? ' (the lowest whole-number coefficients are shown above)' : ''}.</Notice>
                ) : (
                  <Notice tone="info">
                    Entered: <PlainEquation eq={result.equation.raw} /> — not balanced. All {result.elements.length} elements are balanced in the result.
                  </Notice>
                )}
                <Panel title="Step-by-step solution" icon="clipboard" tone="stone">
                  <StepList steps={result.steps} />
                </Panel>
                <Panel title="Atom counts: before vs after" icon="check" tone="stone">
                  <div className="table-wrap">
                    <table className="data">
                      <thead>
                        <tr>
                          <th>Element</th>
                          <th>Before: left</th>
                          <th>Before: right</th>
                          <th>After: left</th>
                          <th>After: right</th>
                          <th>Conserved?</th>
                        </tr>
                      </thead>
                      <tbody>
                        {result.after.map((a, i) => (
                          <tr key={a.element}>
                            <td>{a.element}</td>
                            <td className={`al-r ${result.before[i].balanced ? '' : 'bad'}`}>{result.before[i].left}</td>
                            <td className={`al-r ${result.before[i].balanced ? '' : 'bad'}`}>{result.before[i].right}</td>
                            <td className="al-r">{a.left}</td>
                            <td className="al-r">{a.right}</td>
                            <td className="good">{a.balanced ? '✓ yes' : '✗ no'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <p className="small muted" style={{ marginBottom: 0 }}>
                    <Rich text="The result is reported as balanced only after every element passes this check." />
                  </p>
                </Panel>
              </>
            )}
          </>
        }
      />
    </>
  );
}
