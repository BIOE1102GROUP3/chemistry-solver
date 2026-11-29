import { useMemo, useState } from 'react';
import { Download, Play } from 'lucide-react';
import { BlockButton, Notice, PageHeader, Panel } from '../components/ui';
import { getResults } from '../verification/results';
import type { CaseCategory, CaseModule, CaseResult } from '../verification/cases';

export function reportMarkdown(results: CaseResult[], at: Date): string {
  const pass = results.filter((r) => r.outcome.pass).length;
  const esc = (s: string) => s.replace(/\|/g, '\\|').replace(/\n/g, ' ');
  const lines = [
    '# Chemistry Solver — Verification Report',
    '',
    `Run at: ${at.toISOString()}`,
    '',
    `**${pass} / ${results.length} test cases passed.**`,
    '',
    '| ID | Module | Category | Test case | Input | Expected | Actual | Result | Notes |',
    '|---|---|---|---|---|---|---|---|---|',
    ...results.map((r) =>
      `| ${r.id} | ${r.module} | ${r.category} | ${esc(r.title)} | ${esc(r.input)} | ${esc(r.expected)} | ${esc(r.outcome.actual)} | ${r.outcome.pass ? 'PASS' : 'FAIL'} | ${esc(r.notes ?? '')} |`,
    ),
  ];
  return lines.join('\n');
}

export default function Testing() {
  const [{ results, at }, setRun] = useState(() => getResults());
  const [mod, setMod] = useState<CaseModule | 'all'>('all');
  const [cat, setCat] = useState<CaseCategory | 'all'>('all');
  const [onlyFail, setOnlyFail] = useState(false);

  const modules = useMemo(() => [...new Set(results.map((r) => r.module))], [results]);
  const shown = results.filter((r) => (mod === 'all' || r.module === mod) && (cat === 'all' || r.category === cat) && (!onlyFail || !r.outcome.pass));
  const pass = results.filter((r) => r.outcome.pass).length;
  const fail = results.length - pass;
  const byCat = (c: CaseCategory) => results.filter((r) => r.category === c).length;

  const download = () => {
    const blob = new Blob([reportMarkdown(results, at)], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'chemistry-solver-test-report.md';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <PageHeader
        icon="clipboard"
        title="Testing & Verification"
        subtitle="Every calculator is tested with normal inputs, module examples, boundary values, invalid inputs and unsupported reactions. Expected answers were calculated independently of the app. The suite below runs live in your browser — the same cases run in the automated Vitest suite (npm test)."
      />
      <div className="stats-row">
        <div className={`stat ${fail === 0 ? 'ok' : 'bad'}`}>
          <div className="label">Passed</div>
          <div className="big-stat">{pass}/{results.length}</div>
        </div>
        <div className={`stat ${fail === 0 ? 'ok' : 'bad'}`}>
          <div className="label">Failed</div>
          <div className="big-stat">{fail}</div>
        </div>
        <div className="stat"><div className="label">Module examples</div><div className="big-stat">{byCat('module-example')}</div></div>
        <div className="stat"><div className="label">Boundary</div><div className="big-stat">{byCat('boundary')}</div></div>
        <div className="stat"><div className="label">Invalid input</div><div className="big-stat">{byCat('invalid')}</div></div>
        <div className="stat"><div className="label">Unsupported</div><div className="big-stat">{byCat('unsupported')}</div></div>
      </div>
      <Panel
        title="Verification suite"
        icon="clipboard"
        actions={
          <>
            <BlockButton small variant="green" onClick={() => setRun(getResults(true))}>
              <Play size={16} /> Run again
            </BlockButton>
            <BlockButton small variant="gold" onClick={download}>
              <Download size={16} /> Report (.md)
            </BlockButton>
          </>
        }
      >
        <div className="filters">
          <select className="input" style={{ width: 'auto' }} value={mod} onChange={(e) => setMod(e.target.value as CaseModule | 'all')} aria-label="Filter by module">
            <option value="all">All modules</option>
            {modules.map((m) => <option key={m}>{m}</option>)}
          </select>
          <select className="input" style={{ width: 'auto' }} value={cat} onChange={(e) => setCat(e.target.value as CaseCategory | 'all')} aria-label="Filter by category">
            <option value="all">All categories</option>
            <option value="normal">normal</option>
            <option value="module-example">module-example</option>
            <option value="boundary">boundary</option>
            <option value="invalid">invalid</option>
            <option value="unsupported">unsupported</option>
          </select>
          <label className="small" style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            <input type="checkbox" checked={onlyFail} onChange={(e) => setOnlyFail(e.target.checked)} /> Failures only
          </label>
          <span className="small muted">Last run {at.toLocaleTimeString()} · showing {shown.length}</span>
        </div>
        {fail === 0 ? <Notice tone="ok">All {results.length} cases pass. Each result below was produced by actually executing the case just now.</Notice> : <Notice tone="error">{fail} case(s) failed — see the rows marked FAIL.</Notice>}
        <div className="table-wrap">
          <table className="data test-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Module</th>
                <th>Category</th>
                <th>Test case</th>
                <th>Input</th>
                <th>Expected</th>
                <th>Actual</th>
                <th>Result</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((r) => (
                <tr key={r.id}>
                  <td className="mono">{r.id}</td>
                  <td>{r.module}</td>
                  <td>{r.category}</td>
                  <td>
                    {r.title}
                    {r.notes && <div className="small muted">{r.notes}</div>}
                  </td>
                  <td className="mono">{r.input}</td>
                  <td>{r.expected}</td>
                  <td className="mono">{r.outcome.actual}</td>
                  <td><span className={`status-pill ${r.outcome.pass ? 'ok' : 'fail'}`}>{r.outcome.pass ? 'PASS' : 'FAIL'}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </>
  );
}
