import { useMemo } from 'react';
import { ArrowRight } from 'lucide-react';
import { Panel } from '../components/ui';
import { PixelIcon } from '../components/PixelIcon';
import { Molecule } from '../components/Molecule';
import { Formula, Rich } from '../components/Chem';
import { NAV, navigate } from '../routes';
import { TOPICS, TOPIC_GROUPS } from '../data/topics';
import { getResults, topicStatus } from '../verification/results';
import { solveLimiting } from '../chem/limiting';
import { formatSig } from '../chem/numbers';
import { timeAgo, useActivity } from '../activity';

export default function Dashboard() {
  const { results } = useMemo(() => getResults(), []);
  const activity = useActivity();

  const groups = TOPIC_GROUPS.slice(0, 6).map((g) => {
    const ts = TOPICS.filter((t) => t.group === g).map((t) => topicStatus(t, results));
    const total = ts.reduce((a, s) => a + s.total, 0);
    const passed = ts.reduce((a, s) => a + s.passed, 0);
    return { name: g.replace(/^[A-G]\.\s*/, ''), total, passed, ok: total > 0 && passed === total };
  });
  const groupsDone = groups.filter((g) => g.ok).length;

  // Live sample calculation (computed by the engine, not hard-coded)
  const sample = useMemo(
    () =>
      solveLimiting({
        equation: 'N2 + H2 -> NH3',
        amounts: [
          { formula: 'N2', amount: '2.0', unit: 'mol' },
          { formula: 'H2', amount: '4.0', unit: 'mol' },
        ],
        productFormula: 'NH3',
        productUnit: 'mol',
      }),
    [],
  );

  const tools = NAV.filter((n) => ['classifier', 'balancer', 'stoichiometry', 'limiting', 'yield'].includes(n.route));

  return (
    <div className="dashboard">
      <div className="welcome">
        <div className="welcome-icon">
          <PixelIcon name="flask" size={72} />
        </div>
        <div>
          <h1>Welcome to Chemistry Solver!</h1>
          <p>A block-built chemistry calculator for Module 5 — Stoichiometry and Chemical Reactions. Every answer is shown step by step.</p>
        </div>
      </div>

      <div className="dash-grid">
        <div>
          <Panel title="Featured Reaction" icon="flask" className="featured-panel">
            <div className="featured">
              <div className="molecule-row" aria-label="Ball models: one N2 plus three H2 gives two NH3">
                <div className="mol">
                  <Molecule formula="N2" />
                  <span className="mol-label"><Formula f="N2" /></span>
                </div>
                <span className="mol-op">+</span>
                <div className="mol">
                  <div style={{ display: 'flex' }}>
                    <Molecule formula="H2" size={52} offset={1} />
                    <Molecule formula="H2" size={52} offset={2} />
                    <Molecule formula="H2" size={52} offset={3} />
                  </div>
                  <span className="mol-label"><Formula f="3H2" /></span>
                </div>
                <span className="mol-op">→</span>
                <div className="mol">
                  <div style={{ display: 'flex' }}>
                    <Molecule formula="NH3" size={68} offset={4} />
                    <Molecule formula="NH3" size={68} offset={5} />
                  </div>
                  <span className="mol-label"><Formula f="2NH3" /></span>
                </div>
              </div>
              <div className="parchment">
                <strong>Balanced Equation:</strong>
                <div className="big"><Rich text="[[N2]] + 3[[H2]] → 2[[NH3]]" /></div>
                <div>A synthesis reaction that forms ammonia. 2 N and 6 H atoms on each side.</div>
                <button className="block-btn gold small" style={{ marginTop: 10 }} onClick={() => navigate('balancer', { eq: 'N2 + H2 -> NH3' })}>
                  Balance it yourself <ArrowRight size={16} />
                </button>
              </div>
            </div>
          </Panel>

          <Panel title="Our Chemistry Tools" icon="chest">
            <div className="tools-grid">
              {tools.map((t) => (
                <a key={t.route} href={`#/${t.route}`} className="tool-tile" title={t.blurb}>
                  <PixelIcon name={t.icon} size={52} />
                  <span>{t.label.replace(' Calculator', '')}</span>
                </a>
              ))}
            </div>
          </Panel>
        </div>

        <Panel title="Quick Access" icon="bolt">
          <div className="quick-list">
            <a className="quick-item" href="#/stoichiometry"><PixelIcon name="flask" size={30} /> Solve a Problem</a>
            <a className="quick-item" href="#/reference"><PixelIcon name="book" size={30} /> View Formulas</a>
            <a className="quick-item" href="#/checklist"><PixelIcon name="check" size={30} /> Check Topics</a>
            <a className="quick-item" href="#/testing"><PixelIcon name="clipboard" size={30} /> Run Tests</a>
            <a className="quick-item" href="#/reference?tab=audit"><PixelIcon name="info" size={30} /> Module Audit</a>
          </div>
          <div className="msg info small" style={{ marginTop: 14 }}>
            <div>
              <strong>Quick facts</strong>
              <br />Avogadro’s number: 6.022 × 10²³ mol⁻¹
              <br />Molar mass of H<sub>2</sub>O: 18.015 g/mol
              <br />States: (s), (l), (g), (aq)
            </div>
          </div>
        </Panel>
      </div>

      <div className="bottom-grid">
        <Panel title="Topic Coverage Checklist" icon="check">
          <div className="small muted">{groupsDone} / {groups.length} topic groups implemented and passing their tests</div>
          <div className="progress" role="progressbar" aria-valuemin={0} aria-valuemax={groups.length} aria-valuenow={groupsDone}>
            <span style={{ width: `${(groupsDone / groups.length) * 100}%` }} />
          </div>
          <ul className="check-list">
            {groups.map((g) => (
              <li key={g.name}>
                <PixelIcon name={g.ok ? 'check' : 'info'} size={20} />
                <span className="grow">{g.name}</span>
                <span className={`status-pill ${g.ok ? 'ok' : 'fail'}`} title={`${g.passed}/${g.total} verification tests passed`}>
                  {g.ok ? `Tested ${g.passed}/${g.total}` : `${g.passed}/${g.total}`}
                </span>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel title="Sample Calculation" icon="chest">
          <div className="sample">
            <dl>
              <dt>Given:</dt>
              <dd>2.0 mol <Formula f="N2" />, 4.0 mol <Formula f="H2" /></dd>
              <dt>Find:</dt>
              <dd><Formula f="NH3" /> produced</dd>
              <dt>Answer:</dt>
              <dd>
                <span className="highlight">{sample.theoreticalMol.toFixed(2)} mol <Formula f="NH3" /></span>
              </dd>
            </dl>
            <p className="small" style={{ margin: 0 }}>
              <Formula f={sample.limiting[0].ref.formula} /> is the limiting reagent. To 2 significant figures: {formatSig(sample.theoreticalMol, 2)} mol.
            </p>
            <a href="#/limiting?example=0" className="block-btn green small" style={{ marginTop: 10, textDecoration: 'none' }}>
              See all steps <ArrowRight size={16} />
            </a>
          </div>
        </Panel>

        <Panel title="About This App" icon="info">
          <p style={{ marginTop: 0 }}>
            Covers <strong>all topics from Module 5</strong>: reactions and equations, the six reaction types, balancing, stoichiometry, limiting reagents and yield — with an audited, independently verified test suite.
          </p>
          <h4 style={{ margin: '10px 0 6px' }}>Recent activity</h4>
          {activity.length === 0 ? (
            <p className="small muted">Nothing yet — solve a problem and it will appear here.</p>
          ) : (
            <ul className="activity-list">
              {activity.slice(0, 4).map((a) => (
                <li key={a.time}>
                  <PixelIcon name="check" size={16} />
                  <a href={`#/${a.route}`}><Rich text={a.text} /></a>
                  <time>{timeAgo(a.time)}</time>
                </li>
              ))}
            </ul>
          )}
          <button className="block-btn gold" style={{ marginTop: 12 }} onClick={() => navigate('classifier')}>
            Start Exploring <ArrowRight size={18} />
          </button>
        </Panel>
      </div>
    </div>
  );
}
