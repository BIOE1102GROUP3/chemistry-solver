import { useEffect, useState } from 'react';
import { Calculator } from 'lucide-react';
import { AnswerBox, BlockButton, CalcLayout, EmptyOutput, ErrorBox, ExamplePicker, Field, PageHeader, Panel, Segmented, StepList } from '../components/ui';
import { Formula, Rich } from '../components/Chem';
import { useReaction } from '../components/useReaction';
import { solveLimiting, type LimitingResult } from '../chem/limiting';
import type { AmountUnit } from '../chem/stoich';
import { fmt } from '../chem/numbers';
import { logActivity } from '../activity';

type Amt = { amount: string; unit: AmountUnit };

const EXAMPLES: { label: string; note?: string; eq: string; amounts: Record<string, Amt>; product: string; pu: AmountUnit }[] = [
  { label: 'N2 + 3H2 → 2NH3 (2.0 / 4.0 mol)', note: 'Module 5 limiting reagent example', eq: 'N2 + H2 -> NH3', amounts: { N2: { amount: '2.0', unit: 'mol' }, H2: { amount: '4.0', unit: 'mol' } }, product: 'NH3', pu: 'mol' },
  { label: '2H2 + O2 → 2H2O (5.0 / 2.0 mol)', note: 'Module 5 practice problem', eq: 'H2 + O2 -> H2O', amounts: { H2: { amount: '5.0', unit: 'mol' }, O2: { amount: '2.0', unit: 'mol' } }, product: 'H2O', pu: 'mol' },
  { label: 'Grams: 10.0 g H2 + 50.0 g N2', eq: 'N2 + H2 -> NH3', amounts: { N2: { amount: '50.0', unit: 'g' }, H2: { amount: '10.0', unit: 'g' } }, product: 'NH3', pu: 'g' },
  { label: 'Al + Cl2 (mixed units)', eq: 'Al + Cl2 -> AlCl3', amounts: { Al: { amount: '2.70', unit: 'g' }, Cl2: { amount: '0.150', unit: 'mol' } }, product: 'AlCl3', pu: 'g' },
  { label: 'Toluene + KMnO4 (grams)', eq: 'C7H8 + KMnO4 -> KC7H5O2 + MnO2 + KOH + H2O', amounts: { C7H8: { amount: '8.60', unit: 'g' }, KMnO4: { amount: '25.0', unit: 'g' } }, product: 'KC7H5O2', pu: 'g' },
];

export default function Limiting({ params }: { params: URLSearchParams }) {
  const [eq, setEq] = useState(EXAMPLES[0].eq);
  const [amounts, setAmounts] = useState<Record<string, Amt>>(EXAMPLES[0].amounts);
  const [product, setProduct] = useState(EXAMPLES[0].product);
  const [pu, setPu] = useState<AmountUnit>(EXAMPLES[0].pu);
  const [result, setResult] = useState<LimitingResult | null>(null);
  const [error, setError] = useState<unknown>(null);
  const rx = useReaction(eq);
  const reactants = rx.species.filter((s) => s.side === 'reactant');
  const products = rx.species.filter((s) => s.side === 'product');

  useEffect(() => {
    if (products.length && !products.some((p) => p.formula === product)) setProduct(products[0].formula);
  }, [products, product]);

  const solve = (o?: { eq: string; amounts: Record<string, Amt>; product: string; pu: AmountUnit }) => {
    const e2 = o?.eq ?? eq;
    const a2 = o?.amounts ?? amounts;
    setError(null);
    setResult(null);
    try {
      const names = o ? Object.keys(a2) : reactants.map((r) => r.formula);
      const r = solveLimiting({
        equation: e2,
        amounts: names.map((f) => ({ formula: f, amount: a2[f]?.amount ?? '', unit: a2[f]?.unit ?? 'mol' })),
        productFormula: o?.product ?? product,
        productUnit: o?.pu ?? pu,
      });
      setResult(r);
      logActivity(`Limiting reagent: [[${r.limiting[0].ref.formula}]] → ${r.answers[2].value}`, 'limiting');
    } catch (err) {
      setError(err);
    }
  };

  useEffect(() => {
    const ex = params.get('example');
    if (ex !== null && EXAMPLES[Number(ex)]) solve(EXAMPLES[Number(ex)]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setAmt = (f: string, patch: Partial<Amt>) => setAmounts((prev) => ({ ...prev, [f]: { ...(prev[f] ?? { amount: '', unit: 'mol' }), ...patch } }));

  return (
    <>
      <PageHeader
        icon="beaker"
        title="Limiting Reagent Calculator"
        subtitle="Enter two or more reactant amounts (grams or moles). The calculator finds how much product each reactant could make, identifies the limiting and excess reagents, and gives the theoretical amount of product."
        topics={['Limiting reagent', 'Excess reagent', 'Theoretical yield']}
      />
      <CalcLayout
        inputs={
          <Panel title="Input" icon="beaker">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                solve();
              }}
            >
              <Field label="Chemical equation (balanced automatically)">
                {(id) => <input id={id} className="input" value={eq} onChange={(e) => setEq(e.target.value)} spellCheck={false} />}
              </Field>
              {rx.reaction && (
                <div className="preview" style={{ marginTop: -6, marginBottom: 14 }}>
                  <Rich text={rx.reaction.text} />
                </div>
              )}
              {!!rx.error && <ErrorBox error={rx.error} />}
              {reactants.length === 1 && <ErrorBox error={new Error('A limiting-reagent problem needs at least two reactants.')} />}
              {reactants.map((r) => (
                <div className="inputs-card" key={r.formula} style={{ marginBottom: 10 }}>
                  <Field label={`Amount of ${r.formula}`}>
                    {(id) => (
                      <div className="row">
                        <div className="grow">
                          <input id={id} className="input" inputMode="decimal" value={amounts[r.formula]?.amount ?? ''} onChange={(e) => setAmt(r.formula, { amount: e.target.value })} placeholder="amount" aria-label={`Amount of ${r.formula}`} />
                        </div>
                        <Segmented
                          label={`Unit for ${r.formula}`}
                          value={amounts[r.formula]?.unit ?? 'mol'}
                          onChange={(u) => setAmt(r.formula, { unit: u })}
                          options={[
                            { value: 'g', label: 'g' },
                            { value: 'mol', label: 'mol' },
                          ]}
                        />
                      </div>
                    )}
                  </Field>
                </div>
              ))}
              {products.length > 0 && (
                <div className="inputs-card">
                  <Field label="Product to calculate">
                    {(id) => (
                      <select id={id} className="input" value={product} onChange={(e) => setProduct(e.target.value)}>
                        {products.map((p) => (
                          <option key={p.formula} value={p.formula}>{p.formula}</option>
                        ))}
                      </select>
                    )}
                  </Field>
                  <Segmented label="Product unit" value={pu} onChange={setPu} options={[{ value: 'g', label: 'grams' }, { value: 'mol', label: 'moles' }]} />
                </div>
              )}
              <div className="btn-row" style={{ marginTop: 16 }}>
                <BlockButton type="submit" disabled={!rx.reaction || reactants.length < 2}>
                  <Calculator size={18} /> Find limiting reagent
                </BlockButton>
              </div>
            </form>
            <div style={{ marginTop: 16 }}>
              <ExamplePicker
                examples={EXAMPLES}
                onPick={(i) => {
                  const x = EXAMPLES[i];
                  setEq(x.eq);
                  setAmounts(x.amounts);
                  setProduct(x.product);
                  setPu(x.pu);
                  solve(x);
                }}
              />
            </div>
          </Panel>
        }
        output={
          <>
            <ErrorBox error={error} />
            {!result && !error && <EmptyOutput text="Enter an amount for every reactant and press Find limiting reagent." />}
            {result && (
              <>
                <AnswerBox answers={result.answers} />
                <Panel title="Product each reactant could make" icon="beaker" tone="stone">
                  <div className="table-wrap">
                    <table className="data">
                      <thead>
                        <tr>
                          <th>Reactant</th>
                          <th>Given</th>
                          <th>Moles</th>
                          <th>Possible {result.product.formula} (mol)</th>
                          <th>Left over (mol)</th>
                          <th>Role</th>
                        </tr>
                      </thead>
                      <tbody>
                        {result.analyses.map((a) => {
                          const lim = result.limiting.includes(a);
                          return (
                            <tr key={a.ref.formula}>
                              <td><Formula f={a.ref.formula} /></td>
                              <td className="al-r">{a.quantity.text} {a.unit}</td>
                              <td className="al-r">{fmt(a.moles)}</td>
                              <td className={`al-r ${lim ? 'bad' : ''}`}>{fmt(a.productPossible)}</td>
                              <td className="al-r">{fmt(a.remaining)}</td>
                              <td className={lim ? 'bad' : 'good'}>{result.stoichiometricMixture ? 'fully consumed' : lim ? 'LIMITING' : 'excess'}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </Panel>
                <Panel title="Step-by-step solution" icon="clipboard" tone="stone">
                  <StepList steps={result.steps} />
                </Panel>
              </>
            )}
          </>
        }
      />
    </>
  );
}
