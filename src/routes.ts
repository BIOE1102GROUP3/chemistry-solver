import type { PixelIconName } from './components/PixelIcon';

export type Route =
  | 'dashboard'
  | 'classifier'
  | 'balancer'
  | 'stoichiometry'
  | 'limiting'
  | 'yield'
  | 'reference'
  | 'checklist'
  | 'testing';

export const NAV: { route: Route; label: string; icon: PixelIconName; blurb: string }[] = [
  { route: 'dashboard', label: 'Dashboard', icon: 'house', blurb: 'Overview' },
  { route: 'classifier', label: 'Reaction Classifier', icon: 'atom', blurb: 'Identify reaction types and predict products.' },
  { route: 'balancer', label: 'Equation Balancer', icon: 'scales', blurb: 'Balance equations and verify conservation of mass.' },
  { route: 'stoichiometry', label: 'Stoichiometry Calculator', icon: 'flask', blurb: 'Mole and mass conversions with the mole method.' },
  { route: 'limiting', label: 'Limiting Reagent', icon: 'beaker', blurb: 'Find the limiting and excess reagents.' },
  { route: 'yield', label: 'Yield Calculator', icon: 'ingot', blurb: 'Theoretical, actual and percent yield.' },
  { route: 'reference', label: 'Chemistry Reference', icon: 'book', blurb: 'Formulas, tables and the module audit.' },
  { route: 'checklist', label: 'Topic Checklist', icon: 'check', blurb: 'Every Module 5 topic mapped to a feature.' },
  { route: 'testing', label: 'Testing & Verification', icon: 'clipboard', blurb: 'Run the verification suite live.' },
];

export function navigate(route: Route, params?: Record<string, string>) {
  const q = params ? `?${new URLSearchParams(params).toString()}` : '';
  window.location.hash = `#/${route}${q}`;
}

export function parseHash(): { route: Route; params: URLSearchParams } {
  const h = window.location.hash.replace(/^#\/?/, '');
  const [path, query] = h.split('?');
  const route = (NAV.find((n) => n.route === path)?.route ?? 'dashboard') as Route;
  return { route, params: new URLSearchParams(query ?? '') };
}
