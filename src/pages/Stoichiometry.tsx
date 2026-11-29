import { useEffect, useState } from 'react';
import { Calculator } from 'lucide-react';
import { AnswerBox, BlockButton, CalcLayout, EmptyOutput, ErrorBox, ExamplePicker, Field, Notice, PageHeader, Panel, Segmented, StepList } from '../components/ui';
import { Rich } from '../components/Chem';
import { useReaction } from '../components/useReaction';
import { convertSingle, solveStoichiometry, type AmountUnit, type ConversionResult, type StoichResult } from '../chem/stoich';
import { fmtMM } from '../chem/numbers';
import { logActivity } from '../activity';

const EXAMPLES: { label: string; note?: string; eq: string; given: string; amount: string; gu: AmountUnit; target: string; tu: AmountUnit }[] = [
  { label: 'Ex 1a: 2.33 g Na2CO3 → g AgNO3', note: 'Module 5 Example 1 (mass-to-mass)', eq: 'Na2CO3(aq) + AgNO3(aq) -> Ag2CO3(s) + NaNO3(aq)', given: 'Na2CO3', amount: '2.33', gu: 'g', target: 'AgNO3', tu: 'g' },
  { label: 'Ex 1b: → g Ag2CO3', note: 'Module 5 Example 1 (mass-to-mass)', eq: 'Na2CO3(aq) + AgNO3(aq) -> Ag2CO3(s) + NaNO3(aq)', given: 'Na2CO3', amount: '2.33', gu: 'g', target: 'Ag2CO3', tu: 'g' },
  { label: 'Ex 2: 12.5 g Al → g Al2(SO4)3', note: 'Module 5 Example 2 (mass-to-mass)', eq: 'Al + H2SO4 -> Al2(SO4)3 + H2', given: 'Al', amount: '12.5', gu: 'g', target: 'Al2(SO4)3', tu: 'g' },
  { label: 'Ex 3: 5.25 mol Cu → g Cu(NO3)2', note: 'Module 5 Example 3 (mole-to-mass)', eq: 'Cu + HNO3 -> Cu(NO3)2 + NO + H2O', given: 'Cu', amount: '5.25', gu: 'mol', target: 'Cu(NO3)2', tu: 'g' },
  { label: 'mol → mol: 3.00 mol C3H8 → O2', eq: 'C3H8 + O2 -> CO2 + H2O', given: 'C3H8', amount: '3.00', gu: 'mol', target: 'O2', tu: 'mol' },
  { label: 'g → mol: 10.0 g Fe → mol Cu', eq: 'Fe + CuSO4 -> FeSO4 + Cu', given: 'Fe', amount: '10.0', gu: 'g', target: 'Cu', tu: 'mol' },
];

const UNIT_OPTS: { value: AmountUnit; label: string }[] = [
  { value: 'g', label: 'grams (g)' },
  { value: 'mol', label: 'moles (mol)' },
];

export default function Stoichiometry({ params }: { params: URLSearchParams }) {
  const [mode, setMode] = useState<'reaction' | 'single'>(params.get('mode') === 'single' ? 'single' : 'reaction');
  return (
    <>
      <PageHeader
        icon="flask"
        title="Stoichiometry Calculator"
        subtitle="Solve mole-to-mole, mole-to-mass, mass-to-mole and mass-to-mass problems with the mole method: grams → moles → mole ratio → moles → grams."
        topics={['Mole method', 'Mole ratios', 'Molar mass', 'Mass ↔ mole conversions']}
      />
      <div className="mode-tabs" role="tablist">
        <button role="tab" aria-selected={mode === 'reaction'} className={`mode-tab ${mode === 'reaction' ? 'on' : ''}`} onClick={() => setMode('reaction')}>
          Reaction stoichiometry
        </button>
        <button role="tab" aria-selected={mode === 'single'} className={`mode-tab ${mode === 'single' ? 'on' : ''}`} onClick={() => setMode('single')}>
          Molar mass &amp; conversions
        </button>
      </div>
      {mode === 'reaction' ? <ReactionMode /> : <SingleMode />}
    </>
  );
}

function ReactionMode() {
  const [eq, setEq] = useState(EXAMPLES[0].eq);
  const [given, setGiven] = useState(EXAMPLES[0].given);
  const [amount, setAmount] = useState(EXAMPLES[0].amount);
  const [gu, setGu] = useState<AmountUnit>('g');
  const [target, setTarget] = useState(EXAMPLES[0].target);
  const [tu, setTu] = useState<AmountUnit>('g');
  const [result, setResult] = useState<StoichResult | null>(null);
  const [error, setError] = useState<unknown>(null);
  const rx = useReaction(eq);

  // keep selections valid when the equation changes
  useEffect(() => {
    if (!rx.species.length) return;
    const names = rx.species.map((s) => s.formula);
    if (!names.includes(given)) setGiven(names[0]);
    if (!names.includes(target)) setTarget(names[names.length - 1]);
  }, [rx.species, given, target]);

  const solve = (o?: Partial<{ eq: string; given: string; amount: string; gu: AmountUnit; target: string; tu: AmountUnit }>) => {
    const input = { equation: o?.eq ?? eq, givenFormula: o?.given ?? given, givenAmount: o?.amount ?? amount, givenUnit: o?.gu ?? gu, targetFormula: o?.target ?? target, targetUnit: o?.tu ?? tu };
    setError(null);
    setResult(null);
    try {
      const r = solveStoichiometry(input);
      setResult(r);
      logActivity(`Stoichiometry: ${input.givenAmount} ${input.givenUnit} [[${input.givenFormula}]] → ${r.answer.value}`, 'stoichiometry');
    } catch (e) {
      setError(e);
    }
  };

  return (
    <CalcLayout
      inputs={
        <Panel title="Input" icon="flask">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              solve();
            }}
          >
            <Field label="Chemical equation (balanced automatically)">
              {(id) => <input id={id} className="input" value={eq} onChange={(e) => setEq(e.target.value)} spellCheck={false} placeholder="e.g. Al + H2SO4 -> Al2(SO4)3 + H2" />}
            </Field>
            {rx.reaction && (
              <div className="preview" style={{ marginTop: -6, marginBottom: 14 }}>
                <Rich text={rx.reaction.text} />
              </div>
            )}
            {!!rx.error && <ErrorBox error={rx.error} />}
            <div className="inputs-card">
              <Field label="Given substance">
                {(id) => (
                  <select id={id} className="input" value={given} onChange={(e) => setGiven(e.target.value)} disabled={!rx.species.length}>
                    {rx.species.map((s) => (
                      <option key={s.index} value={s.formula}>
                        {s.formula} ({s.side}, {fmtMM(s.molarMass)} g/mol)
                      </option>
                    ))}
                  </select>
                )}
              </Field>
              <Field label="Given amount">
                {(id) => <input id={id} className="input" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="e.g. 2.33" />}
              </Field>
              <Segmented label="Given unit" value={gu} options={UNIT_OPTS} onChange={setGu} />
            </div>
            <div className="inputs-card" style={{ marginTop: 12 }}>
              <Field label="Required substance">
                {(id) => (
                  <select id={id} className="input" value={target} onChange={(e) => setTarget(e.target.value)} disabled={!rx.species.length}>
                    {rx.species.map((s) => (
                      <option key={s.index} value={s.formula}>
                        {s.formula} ({s.side})
                      </option>
                    ))}
                  </select>
                )}
              </Field>
              <Segmented label="Answer unit" value={tu} options={UNIT_OPTS} onChange={setTu} />
            </div>
            <div className="btn-row" style={{ marginTop: 16 }}>
              <BlockButton type="submit" disabled={!rx.reaction}>
                <Calculator size={18} /> Solve
              </BlockButton>
            </div>
          </form>
          <div style={{ marginTop: 16 }}>
            <ExamplePicker
              examples={EXAMPLES}
              onPick={(i) => {
                const x = EXAMPLES[i];
                setEq(x.eq);
                setGiven(x.given);
                setAmount(x.amount);
                setGu(x.gu);
                setTarget(x.target);
                setTu(x.tu);
                solve(x);
              }}
            />
          </div>
        </Panel>
      }
      output={
        <>
          <ErrorBox error={error} />
          {!result && !error && <EmptyOutput text="Choose a given quantity and a required substance, then press Solve." />}
          {result && (
            <>
              <AnswerBox answers={[result.answer, { label: 'Conversion type', value: result.conversionType }]} />
              {result.answer.note && <Notice tone="info">{result.answer.note}</Notice>}
              <Panel title="Step-by-step solution" icon="clipboard" tone="stone">
                <StepList steps={result.steps} />
              </Panel>
            </>
          )}
        </>
      }
    />
  );
}

function SingleMode() {
  const [formula, setFormula] = useState('Ca(OH)2');
  const [amount, setAmount] = useState('10.0');
  const [from, setFrom] = useState<AmountUnit>('g');
  const [result, setResult] = useState<ConversionResult | null>(null);
  const [error, setError] = useState<unknown>(null);
  const solve = () => {
    setError(null);
    setResult(null);
    try {
      const r = convertSingle(formula, amount, from);
      setResult(r);
      logActivity(`Converted ${amount} ${from} [[${formula}]] → ${r.answer.value}`, 'stoichiometry');
    } catch (e) {
      setError(e);
    }
  };
  return (
    <CalcLayout
      inputs={
        <Panel title="Molar mass & conversion" icon="flask">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              solve();
            }}
          >
            <Field label="Chemical formula" hint="e.g. H2O, Al2(SO4)3, CuSO4·5H2O">
              {(id) => <input id={id} className="input" value={formula} onChange={(e) => setFormula(e.target.value)} spellCheck={false} />}
            </Field>
            <Field label="Amount">
              {(id) => <input id={id} className="input" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} />}
            </Field>
            <Segmented
              label="Convert from"
              value={from}
              onChange={setFrom}
              options={[
                { value: 'g', label: 'grams → moles' },
                { value: 'mol', label: 'moles → grams' },
              ]}
            />
            <div className="btn-row" style={{ marginTop: 16 }}>
              <BlockButton type="submit">
                <Calculator size={18} /> Convert
              </BlockButton>
            </div>
          </form>
        </Panel>
      }
      output={
        <>
          <ErrorBox error={error} />
          {!result && !error && <EmptyOutput text="Enter a formula to see its molar mass breakdown and the conversion." />}
          {result && (
            <>
              <AnswerBox answers={[{ label: 'Result', value: result.answer.value, raw: result.answer.raw }, { label: 'Molar mass', value: `${fmtMM(result.molarMass)} g/mol` }]} />
              <Panel title="Step-by-step solution" icon="clipboard" tone="stone">
                <StepList steps={result.steps} />
              </Panel>
            </>
          )}
        </>
      }
    />
  );
}
