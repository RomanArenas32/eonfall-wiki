import { Link } from 'react-router-dom';
import { ElementBadge } from '../components/Badges';
import { useGame } from '../data';
import { REGIONS, powerAt } from '../game';

export function HomePage() {
  const { catalog, spawns, items } = useGame();
  const forms = catalog.species.flatMap((s) => s.forms.map((f) => ({ s, f })));
  const strongest = [...forms].sort((a, b) => powerAt(b.f.baseStats, 50) - powerAt(a.f.baseStats, 50)).slice(0, 5);

  const stats: [string, number, string][] = [
    ['Especies', catalog.species.length, '/criaturas'],
    ['Formas', forms.length, '/criaturas'],
    ['Habilidades', catalog.abilities.length, '/habilidades'],
    ['Reglas de aparición', spawns.length, '/mapas'],
    ['Objetos', items.items.length, '/objetos'],
  ];

  return (
    <div className="page">
      <header className="page-head">
        <h1>Compendio de Eonfall</h1>
        <p className="muted">Todo lo que está en el juego, leído en vivo del backend.</p>
      </header>

      <div className="stat-tiles">
        {stats.map(([label, value, to]) => (
          <Link key={label} to={to} className="panel tile">
            <span className="tile-value">{value}</span>
            <span className="muted">{label}</span>
          </Link>
        ))}
      </div>

      <div className="two-cols">
        <section className="panel">
          <h3>Regiones por nivel</h3>
          <ul className="note-list">
            {Object.entries(REGIONS).map(([code, region]) => {
              const list = spawns.filter((s) => s.region === code);
              const range = list.length
                ? `nv ${Math.min(...list.map((s) => s.minLevel))}–${Math.max(...list.map((s) => s.maxLevel))}`
                : 'sin criaturas';
              return (
                <li key={code}>
                  <Link to={`/mapas/${code}`}>
                    <strong>{region.name}</strong> <ElementBadge code={region.element} />
                    <span className="muted">{range}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="panel">
          <h3>Las más fuertes a nivel 50</h3>
          <ol className="rank">
            {strongest.map(({ s, f }) => (
              <li key={`${s.code}-${f.stage}`}>
                <Link to={`/criaturas/${s.code}`}>{f.name}</Link> <ElementBadge code={s.element} />
                <span className="power">{powerAt(f.baseStats, 50).toLocaleString('es')}</span>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  );
}
