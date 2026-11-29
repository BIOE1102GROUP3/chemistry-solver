import { useMemo } from 'react';
import { PageHeader, Panel } from '../components/ui';
import { NAV } from '../routes';
import { TOPICS, TOPIC_GROUPS } from '../data/topics';
import { casesForTopic, getResults, topicStatus } from '../verification/results';

export default function Checklist() {
  const { results, at } = useMemo(() => getResults(), []);
  const statuses = TOPICS.map((t) => ({ t, s: topicStatus(t, results) }));
  const ok = statuses.filter((x) => x.s.state === 'ok').length;

  return (
    <>
      <PageHeader
        icon="check"
        title="Topic Checklist"
        subtitle="Every required Module 5 topic mapped to the feature that implements it and to the verification tests that prove it works. Test status is computed live by running the suite in your browser."
      />
      <div className="stats-row">
        <div className={`stat ${ok === TOPICS.length ? 'ok' : 'bad'}`}>
          <div className="label">Topics verified</div>
          <div className="big-stat">{ok}/{TOPICS.length}</div>
        </div>
        <div className="stat">
          <div className="label">Topic groups</div>
          <div className="big-stat">{TOPIC_GROUPS.length}</div>
        </div>
        <div className="stat">
          <div className="label">Tests run</div>
          <div className="big-stat">{results.length}</div>
        </div>
        <div className="stat">
          <div className="label">Last run</div>
          <div style={{ fontWeight: 700, marginTop: 6 }}>{at.toLocaleTimeString()}</div>
        </div>
      </div>
      {TOPIC_GROUPS.map((g) => (
        <Panel key={g} title={g} icon="check">
          <div className="table-wrap">
            <table className="data checklist-table">
              <thead>
                <tr>
                  <th style={{ width: 44 }}>#</th>
                  <th>Topic</th>
                  <th>Description</th>
                  <th>Implemented feature</th>
                  <th>Tests</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {statuses
                  .filter((x) => x.t.group === g)
                  .map(({ t, s }) => (
                    <tr key={t.id}>
                      <td>{t.id}</td>
                      <td><strong>{t.name}</strong></td>
                      <td>{t.description}</td>
                      <td>
                        <a href={`#/${t.route}`}>{NAV.find((n) => n.route === t.route)?.label}</a>
                        <div className="small muted">{t.feature}</div>
                      </td>
                      <td className="small" style={{ fontFamily: 'var(--mono)' }} title={casesForTopic(t, results).map((c) => c.id).join(', ')}>
                        {casesForTopic(t, results).map((c) => c.id).join(', ')}
                      </td>
                      <td>
                        <span className={`status-pill ${s.state}`}>
                          {s.state === 'ok' ? `✓ Implemented & tested (${s.passed}/${s.total})` : s.state === 'fail' ? `✗ ${s.passed}/${s.total} passing` : 'No tests'}
                        </span>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </Panel>
      ))}
    </>
  );
}
