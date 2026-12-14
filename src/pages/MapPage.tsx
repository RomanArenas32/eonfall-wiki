import type { CSSProperties } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import type { WildSpawn } from '../api';
import { BehaviorBadge, ElementBadge } from '../components/Badges';
import { SortableTable, type Column } from '../components/SortableTable';
import { useGame } from '../data';
import { REGIONS, RINGS } from '../game';

/** Tierras Indómitas: las seis regiones con sus niveles y todos los enemigos del mapa. */
export function MapPage() {
  const { catalog, spawns } = useGame();
  const navigate = useNavigate();
  const name = new Map(catalog.species.map((s) => [s.code, s.name]));

  const columns: Column<WildSpawn>[] = [
    { key: 'region', label: 'Región', sort: (s) => REGIONS[s.region]?.name ?? s.region, render: (s) => REGIONS[s.region]?.name ?? s.region },
    { key: 'ring', label: 'Anillo', sort: (s) => RINGS[s.ring]?.order ?? 0, render: (s) => RINGS[s.ring]?.name ?? s.ring },
    {
      key: 'species',
      label: 'Criatura',
      sort: (s) => name.get(s.species) ?? s.species,
      render: (s) => (
        <Link to={`/criaturas/${s.species}`} onClick={(e) => e.stopPropagation()}>
          {name.get(s.species) ?? s.species}
        </Link>
      ),
    },
    { key: 'levels', label: 'Niveles', align: 'right', sort: (s) => s.minLevel * 100 + s.maxLevel, render: (s) => `${s.minLevel}–${s.maxLevel}` },
    {
      key: 'behavior',
      label: 'Conducta',
      sort: (s) => (s.boss ? 'z' : s.behavior),
      render: (s) => (s.boss ? <span className="badge" style={{ '--c': '#e1322d' } as CSSProperties}>👑 Jefe</span> : <BehaviorBadge code={s.behavior} />),
    },
    { key: 'count', label: 'Grupos', align: 'right', title: 'Grupos a la vez × criaturas por grupo', sort: (s) => s.count * s.groupSize, render: (s) => `${s.count} × ${s.groupSize}` },
    { key: 'respawn', label: 'Reaparece', align: 'right', sort: (s) => s.respawnSeconds, render: (s) => `${s.respawnSeconds}s` },
    { key: 'aggro', label: 'Ataca a', align: 'right', title: 'Distancia a la que ataca al jugador', sort: (s) => s.aggroRadius, render: (s) => (s.aggroRadius ? `${s.aggroRadius} m` : '—') },
  ];

  return (
    <div className="page">
      <header className="page-head">
        <h1>Tierras Indómitas</h1>
        <p className="muted">
          Seis regiones alrededor de Vadoluz. Cada una tiene cuatro anillos: más adentro, más nivel y mejores huevos. {spawns.length}{' '}
          reglas de aparición.
        </p>
      </header>

      <div className="region-grid">
        {Object.entries(REGIONS).map(([code, region]) => {
          const list = spawns.filter((s) => s.region === code);
          const min = Math.min(...list.map((s) => s.minLevel));
          const max = Math.max(...list.map((s) => s.maxLevel));
          const species = [...new Set(list.filter((s) => !s.boss).map((s) => s.species))];
          const boss = list.find((s) => s.boss);
          return (
            <Link key={code} to={`/mapas/${code}`} className="panel region-card">
              <div className="panel-head">
                <h3>{region.name}</h3>
                <ElementBadge code={region.element} />
              </div>
              <p className="muted small">
                Al {region.side} · niveles {list.length ? `${min}–${max}` : '—'}
              </p>
              <p className="small">{species.map((s) => name.get(s) ?? s).join(' · ') || 'Sin criaturas todavía'}</p>
              {boss && <p className="small boss-line">👑 Jefe: {name.get(boss.species) ?? boss.species} (nv {boss.minLevel})</p>}
            </Link>
          );
        })}
      </div>

      <section className="panel">
        <h3>Vadoluz</h3>
        <p className="muted">La ciudad: zona segura, sin enemigos. Tienda, Mercado, Incubadora y Establo.</p>
      </section>

      <h2>Todos los enemigos</h2>
      <SortableTable
        rows={spawns}
        columns={columns}
        rowKey={(s) => `${s.region}-${s.ring}-${s.species}`}
        initialSort={{ key: 'levels' }}
        onRowClick={(s) => navigate(`/mapas/${s.region}`)}
      />
    </div>
  );
}
