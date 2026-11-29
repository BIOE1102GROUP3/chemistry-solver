import { useEffect, useState } from 'react';
import { Calculator } from 'lucide-react';
import { AnswerBox, BlockButton, CalcLayout, EmptyOutput, ErrorBox, ExamplePicker, Field, Notice, PageHeader, Panel, Segmented, StepList } from '../components/ui';
import { Rich } from '../components/Chem';
import { useReaction } from '../components/useReaction';
import { actualFromPercent, percentYield, reverseYield, yieldFromReaction, type YieldOutput } from '../chem/yieldCalc';
import type { AmountUnit } from '../chem/stoich';
import { logActivity } from '../activity';

type Mode = 'percent' | 'actual' | 'reverse' | 'reaction';

const MODES: { id: Mode; label: string }[] = [
  { id: 'percent', label: 'Percent yield' },
  { id: 'actual', label: 'Actual yield' },
  { id: 'reaction', label: 'From a reaction' },
  { id: 'reverse', label: 'Plan a synthesis' },
];

export default function Yield() {
  const [mode, setMode] = useState<Mode>('percent');
  const [result, setResult] = useState<YieldOutput | null>(null);
  const [error, setError] = useState<unknown>(null);

  const run = (fn: () => YieldOutput, label: (r: YieldOutput) => string) => {
    setError(null);
    setResult(null);
    try {
      const r = fn();
      setResult(r);
      logActivity(label(r), 'yield');
    } catch (e) {
      setError(e);
    }
  };

  return (
    <>
      <PageHeader
        icon="ingot"
        title="Yield Calculator"
        subtitle="Theoretical yield is the maximum product predicted by stoichiometry; actual yield is what the experiment gives. Percent yield = (actual ÷ theoretical) × 100%."
        topics={['Theoretical yield', 'Actual yield', 'Percent yield']}
      />
      <div className="mode-tabs" role="tablist">
        {MODES.map((m) => (
          <button
            key={m.id}
            role="tab"
            aria-selected={mode === m.id}
            className={`mode-tab ${mode === m.id ? 'on' : ''}`}
            onClick={() => {
              setMode(m.id);
              setResult(null);
              setError(null);
            }}
          >
            {m.label}
          </button>
        ))}
      </div>
      <CalcLayout
        inputs={
          <Panel title="Input" icon="ingot">
            {mode === 'percent' && <PercentForm run={run} />}
            {mode === 'actual' && <ActualForm run={run} />}
            {mode === 'reaction' && <ReactionForm run={run} />}
            {mode === 'reverse' && <ReverseForm run={run} />}
          </Panel>
        }
        output={
          <>
            <ErrorBox error={error} />
            {!result && !error && <EmptyOutput text="Fill in the values and press Calculate." />}
            {result && (
              <>
                <AnswerBox answers={result.answers} />
                {result.warnings.map((w, i) => (
                  <Notice key={i} tone="warn">{w}</Notice>
                ))}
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

type RunFn = (fn: () => YieldOutput, label: (r: YieldOutput) => string) => void;

const UNITS = ['g', 'kg', 'mg', 'mol'];

function PercentForm({ run }: { run: RunFn }) {
  const [actual, setActual] = useState('42.5');
  const [theo, setTheo] = useState('50.0');
  const [unit, setUnit] = useState('g');
  const go = (a = actual, t = theo, u = unit) => run(() => percentYield(a, t, u), (r) => `Percent yield: ${a} ${u} / ${t} ${u} = ${r.answers[0].value}`);
  const ex = [
    { label: '42.5 g / 50.0 g', note: 'Module 5 example', a: '42.5', t: '50.0' },
    { label: '8.5 g / 10.0 g', note: 'Module 5 slide example', a: '8.5', t: '10.0' },
    { label: '47.3 g / 74.4 g', note: 'Module 5 HBrO3 problem', a: '47.3', t: '74.4' },
    { label: '55.0 g / 50.0 g (>100%)', a: '55.0', t: '50.0' },
  ];
  return (
    <form onSubmit={(e) => { e.preventDefault(); go(); }}>
      <Field label="Actual yield">{(id) => <input id={id} className="input" inputMode="decimal" value={actual} onChange={(e) => setActual(e.target.value)} />}</Field>
      <Field label="Theoretical yield">{(id) => <input id={id} className="input" inputMode="decimal" value={theo} onChange={(e) => setTheo(e.target.value)} />}</Field>
      <Field label="Unit (same for both)">
        {(id) => (
          <select id={id} className="input" value={unit} onChange={(e) => setUnit(e.target.value)}>
            {UNITS.map((u) => <option key={u}>{u}</option>)}
          </select>
        )}
      </Field>
      <BlockButton type="submit"><Calculator size={18} /> Calculate</BlockButton>
      <div style={{ marginTop: 16 }}>
        <ExamplePicker examples={ex} onPick={(i) => { setActual(ex[i].a); setTheo(ex[i].t); setUnit('g'); go(ex[i].a, ex[i].t, 'g'); }} />
      </div>
    </form>
  );
}

function ActualForm({ run }: { run: RunFn }) {
  const [theo, setTheo] = useState('15.0');
  const [pct, setPct] = useState('70.0');
  const [unit, setUnit] = useState('g');
  const go = (t = theo, p = pct) => run(() => actualFromPercent(t, p, unit), (r) => `Actual yield at ${p}%: ${r.answers[0].value}`);
  return (
    <form onSubmit={(e) => { e.preventDefault(); go(); }}>
      <Field label="Theoretical yield">{(id) => <input id={id} className="input" inputMode="decimal" value={theo} onChange={(e) => setTheo(e.target.value)} />}</Field>
      <Field label="Percent yield (%)">{(id) => <input id={id} className="input" inputMode="decimal" value={pct} onChange={(e) => setPct(e.target.value)} />}</Field>
      <Field label="Unit">
        {(id) => (
          <select id={id} className="input" value={unit} onChange={(e) => setUnit(e.target.value)}>
            {UNITS.map((u) => <option key={u}>{u}</option>)}
          </select>
        )}
      </Field>
      <BlockButton type="submit"><Calculator size={18} /> Calculate</BlockButton>
      <div style={{ marginTop: 16 }}>
        <ExamplePicker examples={[{ label: '14.95 g at 70.0%', note: 'Module 5 toluene problem (b)' }]} onPick={() => { setTheo('14.95'); setPct('70.0'); go('14.95', '70.0'); }} />
      </div>
    </form>
  );
}

const RX_EXAMPLES = [
  { label: '20.0 g HBrO3 → Br2, actual 47.3 g', note: 'Module 5 yield problem 1', eq: 'HBrO3(aq) + HBr(aq) -> H2O(l) + Br2(aq)', r: 'HBrO3', amt: '20.0', u: 'g' as AmountUnit, p: 'Br2', actual: '47.3' },
  { label: '8.60 g C7H8 → KC7H5O2', note: 'Module 5 yield problem 6(a)', eq: 'C7H8 + KMnO4 -> KC7H5O2 + MnO2 + KOH + H2O', r: 'C7H8', amt: '8.60', u: 'g' as AmountUnit, p: 'KC7H5O2', actual: '' },
];

function ReactionForm({ run }: { run: RunFn }) {
  const [eq, setEq] = useState(RX_EXAMPLES[0].eq);
  const [reactant, setReactant] = useState(RX_EXAMPLES[0].r);
  const [amt, setAmt] = useState(RX_EXAMPLES[0].amt);
  const [u, setU] = useState<AmountUnit>('g');
  const [product, setProduct] = useState(RX_EXAMPLES[0].p);
  const [actual, setActual] = useState(RX_EXAMPLES[0].actual);
  const rx = useReaction(eq);
  const rs = rx.species.filter((s) => s.side === 'reactant');
  const ps = rx.species.filter((s) => s.side === 'product');
  useEffect(() => {
    if (rs.length && !rs.some((s) => s.formula === reactant)) setReactant(rs[0].formula);
    if (ps.length && !ps.some((s) => s.formula === product)) setProduct(ps[0].formula);
  }, [rs, ps, reactant, product]);
  const go = (o?: (typeof RX_EXAMPLES)[number]) =>
    run(
      () => yieldFromReaction({ equation: o?.eq ?? eq, reactantFormula: o?.r ?? reactant, reactantAmount: o?.amt ?? amt, reactantUnit: o?.u ?? u, productFormula: o?.p ?? product, actual: o?.actual ?? actual }),
      (r) => `Yield from reaction: ${r.answers.map((a) => a.value).join(', ')}`,
    );
  return (
    <form onSubmit={(e) => { e.preventDefault(); go(); }}>
      <Field label="Chemical equation">{(id) => <input id={id} className="input" value={eq} onChange={(e) => setEq(e.target.value)} spellCheck={false} />}</Field>
      {rx.reaction && <div className="preview" style={{ marginTop: -6, marginBottom: 14 }}><Rich text={rx.reaction.text} /></div>}
      {!!rx.error && <ErrorBox error={rx.error} />}
      <div className="inputs-card">
        <Field label="Limiting reactant (others in excess)">
          {(id) => <select id={id} className="input" value={reactant} onChange={(e) => setReactant(e.target.value)}>{rs.map((s) => <option key={s.formula}>{s.formula}</option>)}</select>}
        </Field>
        <Field label="Amount of reactant">{(id) => <input id={id} className="input" inputMode="decimal" value={amt} onChange={(e) => setAmt(e.target.value)} />}</Field>
        <Segmented label="Reactant unit" value={u} onChange={setU} options={[{ value: 'g', label: 'grams' }, { value: 'mol', label: 'moles' }]} />
      </div>
      <div className="inputs-card" style={{ marginTop: 12 }}>
        <Field label="Product">
          {(id) => <select id={id} className="input" value={product} onChange={(e) => setProduct(e.target.value)}>{ps.map((s) => <option key={s.formula}>{s.formula}</option>)}</select>}
        </Field>
        <Field label="Actual yield in grams (optional)">{(id) => <input id={id} className="input" inputMode="decimal" value={actual} onChange={(e) => setActual(e.target.value)} placeholder="leave blank for theoretical only" />}</Field>
      </div>
      <div style={{ marginTop: 16 }}><BlockButton type="submit" disabled={!rx.reaction}><Calculator size={18} /> Calculate</BlockButton></div>
      <div style={{ marginTop: 16 }}>
        <ExamplePicker
          examples={RX_EXAMPLES}
          onPick={(i) => {
            const x = RX_EXAMPLES[i];
            setEq(x.eq); setReactant(x.r); setAmt(x.amt); setU(x.u); setProduct(x.p); setActual(x.actual);
            go(x);
          }}
        />
      </div>
    </form>
  );
}

function ReverseForm({ run }: { run: RunFn }) {
  const [actual, setActual] = useState('13.4');
  const [pct, setPct] = useState('60.0');
  const [useRx, setUseRx] = useState(true);
  const [eq, setEq] = useState('C7H8 + KMnO4 -> KC7H5O2 + MnO2 + KOH + H2O');
  const [product, setProduct] = useState('KC7H5O2');
  const [reactant, setReactant] = useState('C7H8');
  const rx = useReaction(useRx ? eq : '');
  const rs = rx.species.filter((s) => s.side === 'reactant');
  const ps = rx.species.filter((s) => s.side === 'product');
  useEffect(() => {
    if (rs.length && !rs.some((s) => s.formula === reactant)) setReactant(rs[0].formula);
    if (ps.length && !ps.some((s) => s.formula === product)) setProduct(ps[0].formula);
  }, [rs, ps, reactant, product]);
  const go = () =>
    run(
      () => reverseYield({ actual, percent: pct, ...(useRx ? { equation: eq, productFormula: product, reactantFormula: reactant } : {}) }),
      (r) => `Synthesis plan: ${r.answers.map((a) => a.value).join(', ')}`,
    );
  return (
    <form onSubmit={(e) => { e.preventDefault(); go(); }}>
      <Field label="Desired actual yield of product (g)">{(id) => <input id={id} className="input" inputMode="decimal" value={actual} onChange={(e) => setActual(e.target.value)} />}</Field>
      <Field label="Expected percent yield (%)">{(id) => <input id={id} className="input" inputMode="decimal" value={pct} onChange={(e) => setPct(e.target.value)} />}</Field>
      <label className="small" style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 10 }}>
        <input type="checkbox" checked={useRx} onChange={(e) => setUseRx(e.target.checked)} /> Also calculate the reactant mass needed
      </label>
      {useRx && (
        <div className="inputs-card">
          <Field label="Chemical equation">{(id) => <input id={id} className="input" value={eq} onChange={(e) => setEq(e.target.value)} spellCheck={false} />}</Field>
          {!!rx.error && <ErrorBox error={rx.error} />}
          <Field label="Product">{(id) => <select id={id} className="input" value={product} onChange={(e) => setProduct(e.target.value)}>{ps.map((s) => <option key={s.formula}>{s.formula}</option>)}</select>}</Field>
          <Field label="Reactant">{(id) => <select id={id} className="input" value={reactant} onChange={(e) => setReactant(e.target.value)}>{rs.map((s) => <option key={s.formula}>{s.formula}</option>)}</select>}</Field>
        </div>
      )}
      <div style={{ marginTop: 16 }}><BlockButton type="submit"><Calculator size={18} /> Calculate</BlockButton></div>
      <p className="small muted">Default values reproduce Module 5 yield problem 6(c): 13.4 g KC₇H₅O₂ at 60.0% yield.</p>
    </form>
  );
}
