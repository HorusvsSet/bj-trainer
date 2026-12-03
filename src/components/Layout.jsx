import { Outlet, NavLink, useLocation } from 'react-router-dom';
import { useGame } from '../context/GameContext';
import './Layout.css';

const CATEGORIES = [
  { path: '/', label: 'General', icon: '🎯' },
  { path: '/hard', label: 'Hard Totals', icon: '🔢' },
  { path: '/soft', label: 'Soft Totals', icon: '🃏' },
  { path: '/splits', label: 'Splits', icon: '✂️' },
  { path: '/surrender', label: 'Surrender', icon: '🏳️' },
  { path: '/reference', label: 'Tablas', icon: '📊' },
  { path: '/settings', label: 'Config', icon: '⚙️' },
];

export default function Layout() {
  const location = useLocation();
  const { rules, getOverallStats } = useGame();
  const overall = getOverallStats();

  return (
    <div className="app-layout">
      <header className="app-header">
        <div className="header-left">
          <h1>🃏 Blackjack Trainer</h1>
          <span className="rules-badge">
            {rules.s17 ? 'S17' : 'H17'} | {rules.dasAllowed ? 'DAS' : 'NDAS'} |
            {rules.surrenderAllowed ? 'LS' : 'No Surr'} | {rules.decks}D
          </span>
        </div>
        <div className="header-right">
          <div className="stats-summary">
            <span className="stat-item">
              <strong>{overall.correct}</strong> / {overall.total} ({overall.accuracy}%)
            </span>
          </div>
        </div>
      </header>

      <nav className="app-nav" role="navigation" aria-label="Categorías de práctica">
        <ul>
          {CATEGORIES.map(cat => (
            <li key={cat.path}>
              <NavLink
                to={cat.path}
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                title={cat.label}
              >
                <span className="nav-icon">{cat.icon}</span>
                <span className="nav-label">{cat.label}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <main className="app-main" role="main">
        <Outlet />
      </main>

      <footer className="app-footer">
        <p>Basic Strategy Trainer • Basado en matemáticas óptimas • <a href="https://github.com" target="_blank" rel="noopener">GitHub</a></p>
      </footer>
    </div>
  );
}