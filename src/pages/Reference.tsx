import { useMemo, useState } from 'react';
import { PageHeader, Panel } from '../components/ui';
import { Formula, PlainEquation, Rich } from '../components/Chem';
import { ELEMENTS, HALOGEN_SERIES, type ElementInfo } from '../chem/elements';
import { ACTIVITY_SERIES, ANIONS, REACTS_WITH_COLD_WATER } from '../chem/ions';
import { REACTION_TYPES } from '../data/reactionTypes';
import { AUDIT, VERIFIED_CORRECT } from '../data/audit';

type Tab = 'formulas' | 'elements' | 'ions' | 'reactions' | 'audit';
const TABS: { id: Tab; label: string }[] = [
  { id: 'formulas', label: 'Formulas & conversions' },
  { id: 'elements', label: 'Atomic masses' },
  { id: 'ions', label: 'Polyatomic ions & solubility' },
  { id: 'reactions', label: 'Reactions & series' },
  { id: 'audit', label: 'Module 5 source audit' },
];

const SERIES_COLORS = ['#7b3fb0', '#5b49c0', '#3d5bd0', '#2f73c8', '#2a87b5', '#2a9a9a', '#2c9d78', '#3b9d55', '#5a9a3b', '#7b962f', '#9a8f2a', '#b5842a', '#c9762b', '#c4632c', '#bd512e', '#b8452f', '#a63c30', '#7a7a7a', '#8e5a2b', '#80562f', '#6f6f78', '#9c9ca4', '#c9a227'];

export function ActivitySeries() {
  return (
    <>
      <div className="series" aria-label="Metal activity series from most to least active">
        {ACTIVITY_SERIES.map((m, i) => (
          <span key={m} style={{ display: 'contents' }}>
            {i > 0 && <span className="sep">›</span>}
            <span className="blk" style={{ background: m === 'H' ? '#444' : SERIES_COLORS[i] }} title={m === 'H' ? 'Hydrogen (reference point)' : undefined}>
              {m}
            </span>
          </span>
        ))}
      </div>
      <p className="legend">
        Most active (left) → least active (right). A metal displaces any metal to its right from a solution of its salt. Metals left of <strong>H</strong> displace hydrogen from
        non-oxidizing acids; {REACTS_WITH_COLD_WATER.join(', ')} also displace hydrogen from cold water. Module 5 order is used for the metals it lists; Sr, Mn, Cr, Cd, Co are added
        from the standard textbook series (additional reference data); Pt is placed above Au according to standard reduction potentials.
      </p>
    </>
  );
}

export function HalogenSeries() {
  return (
    <>
      <div className="series">
        {HALOGEN_SERIES.map((h, i) => (
          <span key={h} style={{ display: 'contents' }}>
            {i > 0 && <span className="sep">›</span>}
            <span className="blk" style={{ background: ['#c8a51a', '#5f9e2e', '#9a4a1e', '#6a2c8a'][i] }}>
              <Formula f={`${h}2`} />
            </span>
          </span>
        ))}
      </div>
      <p className="legend">
        Reactivity decreases down Group 17 (Module 5: fluorine, chlorine, bromine, iodine). A halogen displaces any halide to its right: <PlainEquation eq="Cl2 + 2NaBr -> 2NaCl + Br2" />, but{' '}
        <PlainEquation eq="I2 + NaBr -> no reaction" />.
      </p>
    </>
  );
}

const SOLUBILITY_RULES: [string, string][] = [
  ['Group 1 (Li⁺, Na⁺, K⁺…) and NH₄⁺ compounds', 'Soluble'],
  ['Nitrates NO₃⁻, acetates CH₃COO⁻, chlorates ClO₃⁻, perchlorates ClO₄⁻', 'Soluble'],
  ['Chlorides, bromides, iodides', 'Soluble — except Ag⁺, Pb²⁺, Hg₂²⁺, Cu⁺'],
  ['Sulfates SO₄²⁻', 'Soluble — except Ba²⁺, Sr²⁺, Pb²⁺, Hg₂²⁺ (Ca²⁺, Ag⁺ slightly)'],
  ['Fluorides F⁻', 'Soluble — except Mg²⁺, Ca²⁺, Sr²⁺, Ba²⁺, Pb²⁺'],
  ['Hydroxides OH⁻', 'Insoluble — except Group 1, NH₄⁺, Ba²⁺, Sr²⁺ (Ca²⁺ slightly)'],
  ['Carbonates CO₃²⁻, phosphates PO₄³⁻, sulfites SO₃²⁻', 'Insoluble — except Group 1 and NH₄⁺'],
  ['Sulfides S²⁻', 'Insoluble — except Group 1, Group 2 and NH₄⁺'],
];

function Formulas() {
  const cards: [string, string, string][] = [
    ['Moles from mass', 'n = m / M', 'n = amount (mol), m = mass (g), M = molar mass (g/mol)'],
    ['Mass from moles', 'm = n × M', ''],
    ['Molar mass', 'M = Σ (number of atoms × atomic mass)', 'e.g. M(H₂O) = 2(1.008) + 15.999 = 18.015 g/mol'],
    ['Mole ratio', 'n(B) = n(A) × (coefficient B / coefficient A)', 'From the balanced equation only'],
    ['Number of particles', 'N = n × Nₐ', 'Nₐ = 6.02214076 × 10²³ mol⁻¹ (exact)'],
    ['Percent yield', 'Percent yield = (actual yield / theoretical yield) × 100%', 'Same units for both yields'],
    ['Actual yield', 'Actual = (percent yield / 100) × theoretical', ''],
    ['Theoretical yield needed', 'Theoretical = actual / (percent yield / 100)', ''],
    ['Excess remaining', 'n(excess left) = n(given) − n(limiting) × (coef. excess / coef. limiting)', ''],
  ];
  return (
    <div className="ref-grid">
      <Panel title="Key formulas" icon="book">
        {cards.map(([t, f, n]) => (
          <div className="formula-card" key={t}>
            <h4>{t}</h4>
            <div style={{ fontFamily: 'var(--mono)', fontWeight: 600 }}>{f}</div>
            {n && <div className="small muted">{n}</div>}
          </div>
        ))}
      </Panel>
      <div>
        <Panel title="Stoichiometric relationships" icon="flask">
          <p style={{ marginTop: 0 }}>
            <strong>Stoichiometry</strong> is the quantitative study of reactants and products in a chemical reaction. In the <strong>mole method</strong>, the coefficients of a balanced
            equation are read as numbers of moles.
          </p>
          <div className="ln-equation"><Rich text="[[Al2O3]] + 3[[H2O]] → 2[[Al(OH)3]]" /></div>
          <p>1 mol Al₂O₃ reacts with 3 mol H₂O to give 2 mol Al(OH)₃, so 1 mol Al₂O₃ ≙ 2 mol Al(OH)₃ and 1 mol Al₂O₃ ≙ 3 mol H₂O.</p>
          <ol>
            <li>Write a balanced equation.</li>
            <li>Convert the given amount to moles.</li>
            <li>Use the mole ratio to find moles of the required substance.</li>
            <li>Convert moles to grams (or other units).</li>
          </ol>
          <div className="ln-math">grams A → (÷ M<sub>A</sub>) → mol A → (× ratio) → mol B → (× M<sub>B</sub>) → grams B</div>
        </Panel>
        <Panel title="Unit conversions" icon="scales">
          <div className="table-wrap">
            <table className="data">
              <tbody>
                <tr><td>1 kg</td><td>1000 g</td></tr>
                <tr><td>1 g</td><td>1000 mg</td></tr>
                <tr><td>1 mol</td><td>6.022 × 10²³ particles</td></tr>
                <tr><td>1 L</td><td>1000 mL = 1 dm³</td></tr>
                <tr><td>Molar volume of an ideal gas at STP (0 °C, 1 atm)*</td><td>22.414 L/mol</td></tr>
                <tr><td>0 °C</td><td>273.15 K</td></tr>
              </tbody>
            </table>
          </div>
          <p className="small muted">* Additional reference data, not used by the calculators.</p>
        </Panel>
        <Panel title="Significant figures" icon="check">
          <ul style={{ margin: 0, paddingLeft: 18 }}>
            <li>Multiplication/division: round the answer to the fewest significant figures in the measured data.</li>
            <li>Coefficients and the 100 in percent yield are exact; molar masses carry more digits than the data.</li>
            <li>The calculators keep full precision in intermediate steps and round <strong>once</strong>, at the final answer.</li>
          </ul>
        </Panel>
      </div>
    </div>
  );
}

function Elements() {
  const [q, setQ] = useState('');
  const [sel, setSel] = useState<ElementInfo | null>(ELEMENTS[0]);
  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return s ? ELEMENTS.filter((e) => e.symbol.toLowerCase() === s || e.name.toLowerCase().includes(s) || String(e.z) === s) : ELEMENTS;
  }, [q]);
  // place elements in periodic grid
  const pos = (e: ElementInfo): [number, number] | null => {
    const z = e.z;
    const periodStarts = [1, 3, 11, 19, 37, 55, 87];
    let period = 0;
    for (let i = 0; i < periodStarts.length; i++) if (z >= periodStarts[i]) period = i + 1;
    if ((z >= 57 && z <= 70) || (z >= 89 && z <= 102)) return [period === 6 ? 9 : 10, (z >= 89 ? z - 89 : z - 57) + 3];
    if (!e.group) return null;
    return [period, e.group];
  };
  return (
    <>
      <Panel title="Periodic table — click an element" icon="cube">
        <div className="table-wrap">
          <div className="periodic">
            {ELEMENTS.map((e) => {
              const p = pos(e);
              if (!p) return null;
              return (
                <button
                  key={e.z}
                  type="button"
                  className={`pt-cell ${e.category} ${sel?.z === e.z ? 'sel' : ''}`}
                  style={{ gridRow: p[0], gridColumn: p[1] }}
                  onClick={() => setSel(e)}
                  title={`${e.name} — ${e.mass} g/mol`}
                >
                  <span>{e.z}</span>
                  <b>{e.symbol}</b>
                  <span>{e.radioactive ? `[${e.mass}]` : e.mass}</span>
                </button>
              );
            })}
          </div>
        </div>
        {sel && (
          <div className="msg info" style={{ marginTop: 12 }}>
            <div>
              <strong>
                {sel.name} ({sel.symbol}), Z = {sel.z}
              </strong>{' '}
              — atomic mass {sel.radioactive ? `[${sel.mass}] (mass number of longest-lived isotope)` : `${sel.mass} g/mol`} · {sel.category}
              {sel.group ? ` · group ${sel.group}` : ''}
            </div>
          </div>
        )}
        <p className="legend">
          <span className="pt-cell metal" style={{ display: 'inline-block', width: 14, height: 14, verticalAlign: 'middle' }} /> metal &nbsp;
          <span className="pt-cell metalloid" style={{ display: 'inline-block', width: 14, height: 14, verticalAlign: 'middle' }} /> metalloid &nbsp;
          <span className="pt-cell nonmetal" style={{ display: 'inline-block', width: 14, height: 14, verticalAlign: 'middle' }} /> nonmetal. Atomic masses: IUPAC (CIAAW) abridged standard atomic
          weights — the same values used in the module’s worked examples (H 1.008, O 15.999, Br 79.904).
        </p>
      </Panel>
      <Panel title="Atomic mass table" icon="book">
        <input className="input search" placeholder="Search by name, symbol or Z…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search elements" />
        <div className="table-wrap" style={{ maxHeight: 420, overflowY: 'auto', marginTop: 10 }}>
          <table className="data">
            <thead>
              <tr><th>Z</th><th>Symbol</th><th>Name</th><th>Atomic mass (g/mol)</th><th>Type</th></tr>
            </thead>
            <tbody>
              {list.map((e) => (
                <tr key={e.z}>
                  <td className="al-r">{e.z}</td>
                  <td><strong>{e.symbol}</strong></td>
                  <td>{e.name}</td>
                  <td className="al-r">{e.radioactive ? `[${e.mass}]` : e.mass}</td>
                  <td>{e.category}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </>
  );
}

function Ions() {
  const poly = ANIONS.filter((a) => a.polyatomic);
  return (
    <div className="ref-grid">
      <Panel title="Common polyatomic ions" icon="atom">
        <div className="table-wrap">
          <table className="data">
            <thead><tr><th>Ion</th><th>Formula</th><th>Charge</th></tr></thead>
            <tbody>
              <tr><td>ammonium</td><td><Formula f="NH4" /></td><td>1+</td></tr>
              {poly.map((a) => (
                <tr key={a.formula}>
                  <td>{a.name}</td>
                  <td><Formula f={a.formula} />{a.aliases ? <> or <Formula f={a.aliases[0]} /></> : null}</td>
                  <td>{a.charge}−</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
      <div>
        <Panel title="Solubility rules (water, 25 °C)" icon="flask">
          <div className="table-wrap">
            <table className="data">
              <thead><tr><th>Compounds containing</th><th>Solubility</th></tr></thead>
              <tbody>{SOLUBILITY_RULES.map(([a, b]) => <tr key={a}><td>{a}</td><td>{b}</td></tr>)}</tbody>
            </table>
          </div>
          <p className="small muted">Additional reference data (standard general-chemistry rules) used to decide whether a double-displacement reaction forms a precipitate.</p>
        </Panel>
        <Panel title="Monatomic ions" icon="cube">
          <div className="table-wrap">
            <table className="data">
              <thead><tr><th>Ion</th><th>Formula</th><th>Charge</th></tr></thead>
              <tbody>
                {ANIONS.filter((a) => !a.polyatomic).map((a) => (
                  <tr key={a.formula}><td>{a.name}</td><td>{a.formula}</td><td>{a.charge}−</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      </div>
    </div>
  );
}

function Reactions() {
  return (
    <>
      <Panel title="Chemical reactions and equations" icon="book">
        <p style={{ marginTop: 0 }}>
          A <strong>chemical reaction</strong> is a process in which a substance (or substances) is changed into one or more new substances. A <strong>chemical equation</strong> uses
          symbols and formulas to show the <strong>reactants</strong> (left of the arrow) and the <strong>products</strong> (right). Physical states: (s) solid, (l) liquid, (g) gas, (aq)
          aqueous (dissolved in water).
        </p>
        <div className="ln-equation"><Rich text="[[KBr(aq)]] + [[AgNO3(aq)]] → [[KNO3(aq)]] + [[AgBr(s)]]" /></div>
        <p><strong>Writing equations:</strong> (1) write the correct formulas of the reactants, (2) decide the reaction type and thus the products, (3) write the correct product formulas, (4) balance the equation.</p>
      </Panel>
      <div className="ref-grid" style={{ marginBottom: 20 }}>
        <Panel title="Metal activity series" icon="ingot"><ActivitySeries /></Panel>
        <Panel title="Halogen reactivity order" icon="flask"><HalogenSeries /></Panel>
      </div>
      <Panel title="Reaction classifications" icon="atom">
        <div className="type-cards">
          {REACTION_TYPES.map((t) => (
            <div key={t.id} className="type-card">
              <h4>{t.name} <span className="muted small">/ {t.alias}</span></h4>
              <div className="small">{t.definition}</div>
              <div className="gf">{t.generalForm}</div>
              <div className="small"><em>How to identify:</em> {t.identify}</div>
              <ul>{t.patterns.map((p, i) => <li key={i}>{p.pattern}: <PlainEquation eq={p.example} /></li>)}</ul>
            </div>
          ))}
        </div>
      </Panel>
    </>
  );
}

function Audit() {
  return (
    <>
      <Panel title="Source audit — corrections to the Module 5 slides" icon="info">
        <p style={{ marginTop: 0 }}>
          Every equation and worked example in the module was checked by hand and with this application’s balancer. The instructor’s intended concepts are preserved; only chemical or
          typographical errors are corrected. Corrected versions are used throughout the app.
        </p>
        <div className="table-wrap">
          <table className="data">
            <thead><tr><th>Slide</th><th>As printed</th><th>Issue</th><th>Correction used in app</th><th>Type</th></tr></thead>
            <tbody>
              {AUDIT.map((a, i) => (
                <tr key={i}>
                  <td>{a.slide}</td>
                  <td>{a.original}</td>
                  <td>{a.issue}</td>
                  <td><strong>{a.correction}</strong></td>
                  <td><span className={`status-pill ${a.severity === 'error' ? 'fail' : a.severity === 'typo' ? 'pending' : 'ok'}`}>{a.severity}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
      <Panel title="Verified correct (no change needed)" icon="check">
        <ul style={{ margin: 0, paddingLeft: 18 }}>{VERIFIED_CORRECT.map((v) => <li key={v}>{v}</li>)}</ul>
      </Panel>
    </>
  );
}

export default function Reference({ params }: { params: URLSearchParams }) {
  const initial = (TABS.find((t) => t.id === params.get('tab'))?.id ?? 'formulas') as Tab;
  const [tab, setTab] = useState<Tab>(initial);
  return (
    <>
      <PageHeader
        icon="book"
        title="Chemistry Reference"
        subtitle="Formulas, atomic masses, ions, solubility rules, reaction classifications, the activity series — and an audit of the Module 5 source material."
      />
      <div className="mode-tabs" role="tablist">
        {TABS.map((t) => (
          <button key={t.id} role="tab" aria-selected={tab === t.id} className={`mode-tab ${tab === t.id ? 'on' : ''}`} onClick={() => setTab(t.id)}>
            {t.label}
          </button>
        ))}
      </div>
      {tab === 'formulas' && <Formulas />}
      {tab === 'elements' && <Elements />}
      {tab === 'ions' && <Ions />}
      {tab === 'reactions' && <Reactions />}
      {tab === 'audit' && <Audit />}
    </>
  );
}
