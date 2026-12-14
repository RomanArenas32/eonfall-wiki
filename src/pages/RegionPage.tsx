import { Link, useParams } from 'react-router-dom';
import { BehaviorBadge, ElementBadge, RarityBadge } from '../components/Badges';
import { BossCard } from '../components/BossCard';
import { useGame } from '../data';
import { REGIONS, RINGS, maxHp, powerAt } from '../game';

/** Una región: sus anillos de afuera hacia adentro, con cada enemigo y su poder. */
export function RegionPage() {
  const { region: code = '' } = useParams();
  const { catalog, spawns } = useGame();
  const region = REGIONS[code];
  if (!region) return <div className="panel">No existe la región «{code}».</div>;
  const species = new Map(catalog.species.map((s) => [s.code, s]));
  const rings = Object.entries(RINGS).sort((a, b) => a[1].order - b[1].order);
  const bosses = spawns.filter((s) => s.region === code && s.boss);
  const abilityName = (c: string) => catalog.abilities.find((a) => a.code === c)?.name ?? c;

  /** Forma que tiene la criatura a ese nivel (la última que alcanzó). */
  const formAt = (speciesCode: string, level: number) => {
    const s = species.get(speciesCode);
    return s?.forms.filter((f) => f.requiredLevel <= level).at(-1) ?? s?.forms[0];
  };

  return (
    <div className="page">
      <p className="crumbs">
        <Link to="/mapas">Tierras Indómitas</Link> › {region.name}
      </p>
      <header className="page-head species-head">
        <h1>{region.name}</h1>
        <div className="badges">
          <ElementBadge code={region.element} />
          <span className="tag">Al {region.side} de Vadoluz</span>
        </div>
      </header>

      {bosses.map((b) => (
        <BossCard key={b.species} spawn={b} species={species.get(b.species)} abilityName={abilityName} />
      ))}

      <div className="ring-grid">
        {rings.map(([ringCode, ring]) => {
          const list = spawns.filter((s) => s.region === code && s.ring === ringCode && !s.boss);
          return (
            <section key={ringCode} className="panel">
              <div className="panel-head">
                <h3>{ring.name}</h3>
                <span className="muted small">{ring.hint}</span>
              </div>
              {list.length === 0 && <p className="muted">Sin criaturas.</p>}
              {list.map((s) => {
                const sp = species.get(s.species);
                const low = formAt(s.species, s.minLevel);
                const high = formAt(s.species, s.maxLevel);
                return (
                  <div key={s.species} className="enemy">
                    <div className="enemy-head">
                      <Link to={`/criaturas/${s.species}`}>
                        <strong>{sp?.name ?? s.species}</strong>
                      </Link>
                      {sp && <RarityBadge code={sp.rarity} />}
                      <BehaviorBadge code={s.behavior} />
                    </div>
                    <div className="enemy-stats small">
                      <span>
                        Nivel <strong>{s.minLevel}–{s.maxLevel}</strong>
                      </span>
                      <span>
                        {s.count} grupo{s.count > 1 ? 's' : ''} de {s.groupSize}
                      </span>
                      <span>Reaparece en {s.respawnSeconds}s</span>
                      {s.aggroRadius > 0 && <span>Ataca a {s.aggroRadius} m</span>}
                    </div>
                    {low && high && (
                      <div className="enemy-stats small muted">
                        <span>
                          Vida {maxHp(low.baseStats.hp, s.minLevel)}–{maxHp(high.baseStats.hp, s.maxLevel)}
                        </span>
                        <span>
                          Poder {powerAt(low.baseStats, s.minLevel)}–{powerAt(high.baseStats, s.maxLevel)}
                        </span>
                        <span>{low.name === high.name ? low.name : `${low.name} → ${high.name}`}</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </section>
          );
        })}
      </div>
    </div>
  );
}
