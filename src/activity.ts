import { useEffect, useState } from 'react';
import type { Route } from './routes';

/** Recent activity, kept per browser in localStorage (a convenience only). */
export interface ActivityEntry {
  text: string; // may contain [[formula]] markup
  route: Route;
  time: number;
}

const KEY = 'chemsolver.activity.v1';
const EVENT = 'chemsolver-activity';

export function readActivity(): ActivityEntry[] {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as ActivityEntry[]) : [];
  } catch {
    return [];
  }
}

export function logActivity(text: string, route: Route) {
  try {
    const list = readActivity().filter((e) => e.text !== text);
    list.unshift({ text, route, time: Date.now() });
    localStorage.setItem(KEY, JSON.stringify(list.slice(0, 8)));
    window.dispatchEvent(new Event(EVENT));
  } catch {
    /* storage unavailable: ignore */
  }
}

export function useActivity(): ActivityEntry[] {
  const [list, setList] = useState<ActivityEntry[]>(() => readActivity());
  useEffect(() => {
    const h = () => setList(readActivity());
    window.addEventListener(EVENT, h);
    return () => window.removeEventListener(EVENT, h);
  }, []);
  return list;
}

export function timeAgo(t: number): string {
  const s = Math.round((Date.now() - t) / 1000);
  if (s < 60) return 'just now';
  const m = Math.round(s / 60);
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} h ago`;
  return `${Math.round(h / 24)} d ago`;
}
