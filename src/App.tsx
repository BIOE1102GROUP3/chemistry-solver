import { useEffect, useState, type ComponentType } from 'react';
import { Moon, Sun, Menu, X } from 'lucide-react';
import { NAV, parseHash, type Route } from './routes';
import { PixelIcon } from './components/PixelIcon';
import { Backdrop } from './components/Backdrop';
import Dashboard from './pages/Dashboard';
import Classifier from './pages/Classifier';
import Balancer from './pages/Balancer';
import Stoichiometry from './pages/Stoichiometry';
import Limiting from './pages/Limiting';
import Yield from './pages/Yield';
import Reference from './pages/Reference';
import Checklist from './pages/Checklist';
import Testing from './pages/Testing';

const PAGES: Record<Route, ComponentType<{ params: URLSearchParams }>> = {
  dashboard: Dashboard,
  classifier: Classifier,
  balancer: Balancer,
  stoichiometry: Stoichiometry,
  limiting: Limiting,
  yield: Yield,
  reference: Reference,
  checklist: Checklist,
  testing: Testing,
};

type Theme = 'day' | 'night';

function readTheme(): Theme {
  try {
    const t = localStorage.getItem('chemsolver.theme');
    if (t === 'day' || t === 'night') return t;
  } catch {
    /* ignore */
  }
  return 'day';
}

export default function App() {
  const [{ route, params }, setLoc] = useState(parseHash);
  const [theme, setTheme] = useState<Theme>(readTheme);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const h = () => {
      setLoc(parseHash());
      setMenuOpen(false);
      document.querySelector('.main')?.scrollTo({ top: 0 });
      window.scrollTo({ top: 0 });
    };
    window.addEventListener('hashchange', h);
    return () => window.removeEventListener('hashchange', h);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem('chemsolver.theme', theme);
    } catch {
      /* ignore */
    }
  }, [theme]);

  useEffect(() => {
    const n = NAV.find((x) => x.route === route);
    document.title = route === 'dashboard' ? 'Chemistry Solver' : `${n?.label} · Chemistry Solver`;
  }, [route]);

  const Page = PAGES[route];

  return (
    <div className="app">
      <Backdrop />
      <header className="banner">
        <a className="brand" href="#/dashboard">
          <PixelIcon name="flask" size={56} />
          <div>
            <div className="brand-title">CHEMISTRY SOLVER</div>
            <div className="brand-sub">
              Chemistry for Engineers <span className="dot">•</span> <span className="muted-gold">Module 5</span>
            </div>
          </div>
        </a>
        <div className="banner-right">
          <div className="tagline">
            Calculate <span>•</span> Learn <span>•</span> Explore
          </div>
          <button
            className="icon-btn"
            onClick={() => setTheme(theme === 'day' ? 'night' : 'day')}
            aria-label={theme === 'day' ? 'Switch to night mode' : 'Switch to day mode'}
            title={theme === 'day' ? 'Night mode' : 'Day mode'}
          >
            {theme === 'day' ? <Moon size={20} /> : <Sun size={20} />}
          </button>
          <button className="icon-btn menu-btn" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle navigation" aria-expanded={menuOpen}>
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </header>

      <div className="shell">
        <nav className={`sidebar ${menuOpen ? 'open' : ''}`} aria-label="Main navigation">
          <ul>
            {NAV.map((n) => (
              <li key={n.route}>
                <a href={`#/${n.route}`} className={`nav-item ${route === n.route ? 'active' : ''}`} aria-current={route === n.route ? 'page' : undefined}>
                  <PixelIcon name={n.icon} size={30} />
                  <span>{n.label}</span>
                </a>
              </li>
            ))}
          </ul>
          <div className="sidebar-foot">
            <PixelIcon name="cube" size={40} />
            <div>
              Learn Chemistry.
              <br />
              Build Knowledge.
            </div>
          </div>
        </nav>
        <main className="main" id="main">
          <div key={route} className="page-enter">
            <Page params={params} />
          </div>
          <footer className="app-footer">
            Chemistry Solver · Chemistry for Engineers, Module 5 — Stoichiometry and Chemical Reactions · Atomic masses: IUPAC/CIAAW abridged standard atomic weights
          </footer>
        </main>
      </div>
    </div>
  );
}
