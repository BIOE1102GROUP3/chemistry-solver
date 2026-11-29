import { runAll, type CaseResult } from './cases';
import type { Topic } from '../data/topics';

let cache: { results: CaseResult[]; at: Date } | null = null;

/** Run the verification suite (once per page load unless forced). */
export function getResults(force = false): { results: CaseResult[]; at: Date } {
  if (!cache || force) cache = { results: runAll(), at: new Date() };
  return cache;
}

export function casesForTopic(topic: Topic, results: CaseResult[]): CaseResult[] {
  // A spec is either a full ID ("CL-01") or an ID prefix ("PR-", "BAL-0").
  return results.filter((r) => topic.tests.some((t) => r.id.startsWith(t)));
}

export interface TopicStatus {
  total: number;
  passed: number;
  state: 'ok' | 'fail' | 'pending';
}

export function topicStatus(topic: Topic, results: CaseResult[]): TopicStatus {
  const cs = casesForTopic(topic, results);
  const passed = cs.filter((c) => c.outcome.pass).length;
  return { total: cs.length, passed, state: cs.length === 0 ? 'pending' : passed === cs.length ? 'ok' : 'fail' };
}
