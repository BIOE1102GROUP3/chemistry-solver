import { useState } from 'react';
import { Search, FlaskConical } from 'lucide-react';
import { BlockButton, CalcLayout, EmptyOutput, ErrorBox, ExamplePicker, Field, Notice, PageHeader, Panel, Segmented, StepList } from '../components/ui';
import { PlainEquation, Rich } from '../components/Chem';
import { classifyEquation, type Classification } from '../chem/classify';
import { predictProducts, type OxygenSupply, type Prediction } from '../chem/predict';
import { describe, KIND_LABEL } from '../chem/substance';
import { REACTION_TYPES, TYPE_MAP } from '../data/reactionTypes';
import { eqLine, note, step, table, text, type Step } from '../chem/solution';
import { ActivitySeries, HalogenSeries } from './Reference';
import { logActivity } from '../activity';

const CLASSIFY_EXAMPLES = [
  { label: 'A. 2KClO3 → 2KCl + 3O2', eq: '2KClO3 -> 2KCl + 3O2', note: 'Module 5 quiz A' },
  { label: 'B. N2 + 3H2 → 2NH3', eq: 'N2 + 3H2 -> 2NH3', note: 'Module 5 quiz B' },
  { label: 'C. Fe + CuSO4 → …', eq: 'Fe(s) + CuSO4(aq) -> FeSO4(aq) + Cu(s)', note: 'Module 5 quiz C' },
  { label: 'D. C3H8 + 5O2 → …', eq: 'C3H8 + 5O2 -> 3CO2 + 4H2O', note: 'Module 5 quiz D' },
  { label: 'HCl + NaOH', eq: 'HCl(aq) + NaOH(aq) -> NaCl(aq) + H2O(l)' },
  { label: 'AgNO3 + HCl', eq: 'AgNO3(aq) + HCl(aq) -> AgCl(s) + HNO3(aq)' },
  { label: 'CaCO3 + 2HCl', eq: 'CaCO3(s) + 2HCl(aq) -> CaCl2(aq) + H2O(l) + CO2(g)' },
  { label: 'Zn + MgSO4 → NR', eq: 'Zn(s) + MgSO4(aq) -> no reaction' },
  { label: 'Cu + HNO3 (redox)', eq: '3Cu + 8HNO3 -> 3Cu(NO3)2 + 2NO + 4H2O' },
];

const PREDICT_EXAMPLES = [
  { label: 'Fe + CuSO4', r: 'Fe + CuSO4' },
  { label: 'Zn + MgSO4', r: 'Zn + MgSO4' },
  { label: 'Al + HCl', r: 'Al + HCl' },
  { label: 'Cl2 + NaBr', r: 'Cl2 + NaBr' },
  { label: 'I2 + NaBr', r: 'I2 + NaBr' },
  { label: 'Na2SO4 + Pb(NO3)2', r: 'Na2SO4 + Pb(NO3)2' },
  { label: 'H2SO4 + NaOH', r: 'H2SO4 + NaOH' },
  { label: 'CaO + H2O', r: 'CaO + H2O' },
  { label: 'KClO3', r: 'KClO3' },
  { label: 'C2H4 + O2', r: 'C2H4 + O2' },
  { label: 'Cu + HNO3', r: 'Cu + HNO3' },
];

export default function Classifier() {
  const [mode, setMode] = useState<'classify' | 'predict'>('classify');
  const [hit, setHit] = useState<string | null>(null);
  return (
    <>
      <PageHeader
        icon="atom"
        title="Reaction Classifier"
        subtitle="Classify a complete equation into the six Module 5 reaction types, or enter reactants only and predict the products using the activity series, halogen order and solubility rules."
        topics={['Chemical reactions', 'Reaction types', 'Product prediction', 'Activity series']}
      />
      <div className="mode-tabs" role="tablist">
        <button role="tab" aria-selected={mode === 'classify'} className={`mode-tab ${mode === 'classify' ? 'on' : ''}`} onClick={() => setMode('classify')}>
          Classify an equation
        </button>
        <button role="tab" aria-selected={mode === 'predict'} className={`mode-tab ${mode === 'predict' ? 'on' : ''}`} onClick={() => setMode('predict')}>
          Predict products
        </button>
      </div>
      {mode === 'classify' ? <ClassifyMode onType={setHit} /> : <PredictMode onType={setHit} />}

      <Panel title="The six reaction types (Module 5)" icon="book">
        <div className="type-cards">
          {REACTION_TYPES.map((t) => (
            <div key={t.id} className={`type-card ${hit === t.id ? 'hit' : ''}`}>
              <h4>
                {t.name} <span className="muted small">/ {t.alias}</span>
              </h4>
              <div className="small">{t.definition}</div>
              <div className="gf">{t.generalForm}</div>
              <ul>
                {t.patterns.map((p, i) => (
                  <li key={i}>
                    {p.pattern}: <PlainEquation eq={p.example} />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Panel>
      <div className="ref-grid">
        <Panel title="Metal activity series" icon="ingot"><ActivitySeries /></Panel>
        <Panel title="Halogen reactivity" icon="flask"><HalogenSeries /></Panel>
      </div>
    </>
  );
}

function classificationSteps(c: Classification, raw: string): Step[] {
  const steps: Step[] = [
    step('given', 'Given equation', [eqLine(raw.replace(/\s*(->|→|=)\s*/, ' → ').replace(/(\S+)/g, (m) => (/^[A-Z(]/.test(m) || /^\d+[A-Z(]/.test(m) ? `[[${m}]]` : m)))]),
    step('required', 'Required', [text('Identify the type of reaction and explain why it belongs to that category.')]),
    step('calculation', 'Identify the reactants and products', [
      table(['Substance', 'Side', 'Type'], c.substances.map((s) => [`[[${s.formula}]]`, s.side, s.kind]), ['l', 'l', 'l']),
    ]),
  ];
  if (c.type) {
    const info = TYPE_MAP[c.type];
    steps.push(step('principle', `Principle — ${info.name} (${info.alias})`, [text(info.definition), text(`General form: **${info.generalForm}**`)]));
  }
  steps.push(step('explanation', 'Analysis — why this category', [...c.reasons.map((r) => text(r)), ...c.warnings.map((w) => note(w, 'warn'))]));
  if (c.balance) steps.push(step('formula', 'Balanced equation', [eqLine(c.balance.balancedText)]));
  steps.push(
    step('answer', 'Classification', [
      text(`**${c.title}**${c.secondary.length ? ` — also a ${c.secondary.map((s) => TYPE_MAP[s].name.toLowerCase()).join(' and ')} reaction` : ''}`),
    ]),
  );
  return steps;
}

function ClassifyMode({ onType }: { onType: (t: string | null) => void }) {
  const [eq, setEq] = useState('Fe(s) + CuSO4(aq) -> FeSO4(aq) + Cu(s)');
  const [res, setRes] = useState<{ c: Classification; raw: string } | null>(null);
  const [error, setError] = useState<unknown>(null);
  const go = (v = eq) => {
    setError(null);
    setRes(null);
    try {
      const c = classifyEquation(v);
      setRes({ c, raw: v });
      onType(c.type);
      logActivity(`Classified: ${c.title}`, 'classifier');
    } catch (e) {
      setError(e);
      onType(null);
    }
  };
  return (
    <CalcLayout
      inputs={
        <Panel title="Input" icon="atom">
          <form onSubmit={(e) => { e.preventDefault(); go(); }}>
            <Field label="Complete chemical equation" hint='Coefficients are optional. Write "no reaction" as the product side to check a no-reaction claim.'>
              {(id) => <textarea id={id} className="input" rows={3} value={eq} onChange={(e) => setEq(e.target.value)} spellCheck={false} />}
            </Field>
            <BlockButton type="submit"><Search size={18} /> Classify</BlockButton>
          </form>
          <div style={{ marginTop: 16 }}>
            <ExamplePicker examples={CLASSIFY_EXAMPLES} onPick={(i) => { setEq(CLASSIFY_EXAMPLES[i].eq); go(CLASSIFY_EXAMPLES[i].eq); }} />
          </div>
        </Panel>
      }
      output={
        <>
          <ErrorBox error={error} />
          {!res && !error && <EmptyOutput text="The reaction type, the reasoning and the balanced equation will appear here." />}
          {res && (
            <>
              <div className="answer-box">
                <div className="answer-title">Reaction type</div>
                <div style={{ padding: 14 }}>
                  <div className="result-head">
                    <span className={`type-badge ${res.c.noReaction ? 'nr' : res.c.type ? '' : 'none'}`}>{res.c.title}</span>
                    {res.c.secondary.map((s) => (
                      <span key={s} className="tag">also {TYPE_MAP[s].name}</span>
                    ))}
                  </div>
                  {res.c.balance && (
                    <div className="prediction-eq"><Rich text={res.c.balance.balancedText} /></div>
                  )}
                  {res.c.balanceError && <Notice tone="error">{res.c.balanceError}</Notice>}
                </div>
              </div>
              <Panel title="Step-by-step reasoning" icon="clipboard" tone="stone">
                <StepList steps={classificationSteps(res.c, res.raw)} />
              </Panel>
            </>
          )}
        </>
      }
    />
  );
}

function predictionSteps(p: Prediction, raw: string): Step[] {
  let kinds: string[][] = [];
  try {
    kinds = raw.split('+').map((r) => {
      const d = describe(r.trim());
      return [`[[${d.formula}]]`, KIND_LABEL[d.kind]];
    });
  } catch {
    /* already validated */
  }
  const steps: Step[] = [
    step('given', 'Given reactants', [text(raw.split('+').map((r) => `[[${r.trim()}]]`).join(' + '))]),
    step('required', 'Required', [text('Predict the products (if a reaction occurs) and write the balanced equation.')]),
    step('calculation', 'Step 1 — Identify each reactant', [table(['Reactant', 'Type'], kinds, ['l', 'l'])]),
    step('principle', `Step 2 — Decide the reaction pattern${p.type ? `: ${TYPE_MAP[p.type].name}` : ''}`, [text(`Matched rule: **${p.rule}**`), ...(p.type ? [text(`General form: ${TYPE_MAP[p.type].generalForm}`)] : [])]),
    step('explanation', 'Step 3 — Reasoning', p.reasoning.map((r) => text(r))),
  ];
  if (p.status === 'reaction') {
    steps.push(step('formula', 'Step 4 — Write product formulas and balance', [text(`Products: ${p.products.map((x) => `[[${x.formula}${x.state ? `(${x.state})` : ''}]]`).join(' + ')}`), eqLine(p.equation!)]));
    steps.push(step('answer', 'Predicted equation', [eqLine(p.equation!)]));
  } else if (p.status === 'no-reaction') {
    steps.push(step('answer', 'Prediction', [eqLine(p.equation!), text('**No reaction occurs.**')]));
  } else {
    steps.push(step('answer', 'Prediction', [note('Not supported by the implemented rules — no products are predicted, to avoid giving a misleading answer.', 'warn')]));
  }
  if (p.notes.length) steps.push(step('explanation', 'Notes', p.notes.map((n) => note(n, 'info'))));
  return steps;
}

function PredictMode({ onType }: { onType: (t: string | null) => void }) {
  const [r, setR] = useState('Fe + CuSO4');
  const [o2, setO2] = useState<OxygenSupply>('excess');
  const [res, setRes] = useState<{ p: Prediction; raw: string } | null>(null);
  const [error, setError] = useState<unknown>(null);
  const go = (v = r, ox = o2) => {
    setError(null);
    setRes(null);
    try {
      const p = predictProducts(v, ox);
      setRes({ p, raw: v });
      onType(p.type ?? null);
      logActivity(p.status === 'reaction' ? `Predicted: ${p.equation!.replace(/\((s|l|g|aq)\)/g, '')}` : `Predicted: ${v} → ${p.status === 'no-reaction' ? 'no reaction' : 'unsupported'}`, 'classifier');
    } catch (e) {
      setError(e);
      onType(null);
    }
  };
  const statusLabel = res && (res.p.status === 'reaction' ? (res.p.type ? TYPE_MAP[res.p.type].name : 'Reaction') : res.p.status === 'no-reaction' ? 'No reaction' : 'Unsupported');
  return (
    <CalcLayout
      inputs={
        <Panel title="Input" icon="atom">
          <form onSubmit={(e) => { e.preventDefault(); go(); }}>
            <Field label="Reactants only" hint="One reactant (decomposition) or two reactants, separated by +.">
              {(id) => <input id={id} className="input" value={r} onChange={(e) => setR(e.target.value)} spellCheck={false} placeholder="e.g. Zn + HCl" />}
            </Field>
            <Field label="Oxygen supply (combustion only)">
              {() => <Segmented label="Oxygen supply" value={o2} onChange={setO2} options={[{ value: 'excess', label: 'Excess O₂' }, { value: 'limited', label: 'Limited O₂' }]} />}
            </Field>
            <BlockButton type="submit"><FlaskConical size={18} /> Predict</BlockButton>
          </form>
          <div style={{ marginTop: 16 }}>
            <ExamplePicker examples={PREDICT_EXAMPLES} onPick={(i) => { setR(PREDICT_EXAMPLES[i].r); go(PREDICT_EXAMPLES[i].r); }} />
          </div>
          <Notice tone="info">
            Supported patterns: synthesis (metal + nonmetal, oxides + water, oxide + oxide), decomposition (hydrates, bicarbonates, carbonates, chlorates, oxides, water), single displacement (activity series, halogens, metal + acid/water), double displacement (solubility rules, gas formation), neutralization and combustion. Anything else is reported as unsupported.
          </Notice>
        </Panel>
      }
      output={
        <>
          <ErrorBox error={error} />
          {!res && !error && <EmptyOutput text="Predicted products and the balanced equation will appear here." />}
          {res && (
            <>
              <div className="answer-box">
                <div className="answer-title">Prediction</div>
                <div style={{ padding: 14 }}>
                  <div className="result-head">
                    <span className={`type-badge ${res.p.status === 'no-reaction' ? 'nr' : res.p.status === 'unsupported' ? 'none' : ''}`}>{statusLabel}</span>
                    {res.p.secondary?.map((s) => <span key={s} className="tag">also {TYPE_MAP[s].name}</span>)}
                  </div>
                  {res.p.equation && <div className="prediction-eq"><Rich text={res.p.equation} /></div>}
                  {res.p.status === 'unsupported' && (
                    <Notice tone="warn">
                      This combination is outside the implemented rules, so no products are predicted rather than guessed. See the reasoning below.
                    </Notice>
                  )}
                </div>
              </div>
              <Panel title="Step-by-step reasoning" icon="clipboard" tone="stone">
                <StepList steps={predictionSteps(res.p, res.raw)} />
              </Panel>
            </>
          )}
        </>
      }
    />
  );
}
