import { useGame } from '../data';
import { ELEMENTS } from '../game';
import type { Named } from '../api';

/** Tablas de ventajas: elemento contra elemento y naturaleza contra naturaleza. */
export function TypesPage() {
  const { types } = useGame();
  return (
    <div className="page">
      <header className="page-head">
        <h1>Tipos</h1>
        <p className="muted">
          Fila = el que ataca, columna = el que recibe. Más de ×1 pega fuerte; menos de ×1 pega flojo. Elemento y naturaleza se
          multiplican entre sí.
        </p>
      </header>
      <Matrix title="Elementos" list={types.elements} matchups={types.elementMatchups} emoji />
      {types.natureMatchups && <Matrix title="Naturalezas" list={types.natures} matchups={types.natureMatchups} />}
    </div>
  );
}

function Matrix({
  title,
  list,
  matchups,
  emoji,
}: {
  title: string;
  list: Named[];
  matchups: { attacker: string; defender: string; multiplier: number }[];
  emoji?: boolean;
}) {
  const value = (a: string, d: string) => matchups.find((m) => m.attacker === a && m.defender === d)?.multiplier ?? 1;
  const label = (n: Named) => (emoji ? `${ELEMENTS[n.code]?.emoji ?? ''} ${n.name}` : n.name);
  return (
    <section className="panel">
      <h3>{title}</h3>
      <div className="table-wrap">
        <table className="table matrix">
          <thead>
            <tr>
              <th>Ataca ↓ / Recibe →</th>
              {list.map((d) => (
                <th key={d.code} className="align-center">
                  {label(d)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {list.map((a) => (
              <tr key={a.code}>
                <th>{label(a)}</th>
                {list.map((d) => {
                  const v = value(a.code, d.code);
                  return (
                    <td key={d.code} className={`align-center mult ${v > 1 ? 'mult-up' : v < 1 ? 'mult-down' : ''}`}>
                      {v === 1 ? '·' : `×${v}`}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
