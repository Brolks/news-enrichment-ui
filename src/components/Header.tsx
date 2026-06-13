import { Link, useLocation } from 'react-router-dom';

const links = [
  { to: '/', label: 'Новости' },
  { to: '/collect', label: 'Сбор' },
  { to: '/parse', label: 'Парсинг по URL' },
];

export default function Header() {
  const { pathname } = useLocation();

  return (
    <header style={{
      background: 'var(--bg-card)',
      borderBottom: '1px solid var(--border)',
      padding: '12px 0',
      marginBottom: 24,
    }}>
      <div className="container" style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}>
        <Link to="/" style={{ fontSize: 18, fontWeight: 700, color: 'var(--text)' }}>
          News Enrichment
        </Link>
        <nav style={{ display: 'flex', gap: 16 }}>
          {links.map(l => (
            <Link
              key={l.to}
              to={l.to}
              style={{
                color: pathname === l.to ? 'var(--accent)' : 'var(--text-dim)',
                fontWeight: pathname === l.to ? 600 : 400,
                fontSize: 14,
              }}
            >
              {l.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
