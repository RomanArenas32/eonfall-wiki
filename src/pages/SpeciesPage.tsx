import { Link, useParams } from 'react-router-dom';
import { BehaviorBadge, ElementBadge, NatureTag, RarityBadge, StatBar } from '../components/Badges';
import { useGame } from '../data';
import { NATURES, REGIONS, RINGS, STAGES, STAT_NAMES, elementName, maxHp, powerAt, totalStats } from '../game';
import type { Stats } from '../api';

const STAT_COLORS: Record<keyof Stats, string> = { hp: '#6fcf7a', attack: '#ef5d5d', defense: '#4c9bff', speed: '#f2c51f' };

/** Ficha de una especie: sus formas, habilidades y dónde aparece. */
export function SpeciesPage() {
  const { code } = useParams();
  const { catalog, types, spawns } = useGame();
  const species = catalog.species.find((s) => s.code === code);
  if (!species) return <div className="panel">No existe la especie «{code}».</div>;

  const abilities = new Map(catalog.abilities.map((a) => [a.code, a]));
  const maxStat = Math.max(...species.forms.flatMap((f) => Object.values(f.baseStats)));
  const strong = types.elementMatchups.filter((m) => m.attacker === species.element && m.multiplier > 1);
  const weak = types.elementMatchups.filter((m) => m.defender === species.element && m.multiplier > 1);
  const natureStrong = types.natureMatchups?.filter((m) => m.attacker === species.nature && m.multiplier > 1) ?? [];
  const natureWeak = types.natureMatchups?.filter((m) => m.defender === species.nature && m.multiplier > 1) ?? [];
  const wild = spawns
    .filter((s) => s.species === species.code)
    .sort((a, b) => (RINGS[a.ring]?.order ?? 0) - (RINGS[b.ring]?.order ?? 0));

  return (
    <div className="page">
      <p className="crumbs">
        <Link to="/criaturas">Tabla de poder</Link> › {species.name}
      </p>
      <header className="page-head species-head">
        <h1>{species.name}</h1>
        <div className="badges">
          <ElementBadge code={species.element} />
          <NatureTag code={species.nature} />
          <RarityBadge code={species.rarity} />
          {species.isStarter && <span className="tag">Inicial elegible</span>}
          <span className="tag" title="Multiplicador de la experiencia necesaria para subir de nivel">
            Crecimiento ×{species.growthRate}
          </span>
        </div>
      </header>

      <div className="forms-grid">
        {species.forms.map((form) => (
          <section key={form.stage} className="panel form-card">
            <div className="panel-head">
              <h3>{form.name}</h3>
              <span className="tag">
                {STAGES[form.stage] ?? form.stage} · nivel {form.requiredLevel}
              </span>
            </div>
            {(Object.keys(STAT_NAMES) as (keyof Stats)[]).map((k) => (
              <div key={k} className="stat-row">
                <span>{STAT_NAMES[k]}</span>
                <StatBar value={form.baseStats[k]} max={maxStat} color={STAT_COLORS[k]} />
              </div>
            ))}
            <div className="stat-summary">
              <span>
                Total <strong>{totalStats(form.baseStats)}</strong>
              </span>
              <span title="Vida máxima al nivel en que aparece esta forma">
                Vida nv {form.requiredLevel}: <strong>{maxHp(form.baseStats.hp, form.requiredLevel)}</strong>
              </span>
              <span>
                Poder nv {form.requiredLevel}: <strong className="power">{powerAt(form.baseStats, form.requiredLevel)}</strong>
              </span>
            </div>
            {form.canFly && <p className="muted">Puede volar.</p>}
            <h4>Ataque básico</h4>
            <AbilityLine ability={abilities.get(form.basicAttack)} code={form.basicAttack} />
            <h4>Habilidades</h4>
            {form.abilities.map((a) => (
              <AbilityLine key={a} ability={abilities.get(a)} code={a} />
            ))}
          </section>
        ))}
      </div>

      <div className="two-cols">
        <section className="panel">
          <h3>Ventajas y debilidades</h3>
          <p>
            <strong>Pega fuerte a:</strong>{' '}
            {strong.length ? strong.map((m) => `${elementName(m.defender)} (×${m.multiplier})`).join(', ') : '—'}
            {natureStrong.length > 0 && ` · ${natureStrong.map((m) => `${NATURES[m.defender] ?? m.defender} (×${m.multiplier})`).join(', ')}`}
          </p>
          <p>
            <strong>Le pegan fuerte:</strong>{' '}
            {weak.length ? weak.map((m) => `${elementName(m.attacker)} (×${m.multiplier})`).join(', ') : '—'}
            {natureWeak.length > 0 && ` · ${natureWeak.map((m) => `${NATURES[m.attacker] ?? m.attacker} (×${m.multiplier})`).join(', ')}`}
          </p>
          <p className="muted">
            Ver la <Link to="/tipos">tabla de tipos</Link> completa.
          </p>
        </section>

        <section className="panel">
          <h3>Dónde aparece salvaje</h3>
          {wild.length === 0 ? (
            <p className="muted">No aparece salvaje (solo de huevo).</p>
          ) : (
            <table className="table compact">
              <thead>
                <tr>
                  <th>Región</th>
                  <th>Anillo</th>
                  <th>Niveles</th>
                  <th>Conducta</th>
                  <th className="align-right">Grupos</th>
                </tr>
              </thead>
              <tbody>
                {wild.map((s, i) => (
                  <tr key={i}>
                    <td>
                      <Link to={`/mapas/${s.region}`}>{REGIONS[s.region]?.name ?? s.region}</Link>
                    </td>
                    <td>{RINGS[s.ring]?.name ?? s.ring}</td>
                    <td>
                      {s.minLevel}–{s.maxLevel}
                    </td>
                    <td>
                      <BehaviorBadge code={s.behavior} />
                    </td>
                    <td className="align-right">
                      {s.count} × {s.groupSize}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      </div>
    </div>
  );
}

function AbilityLine({ ability, code }: { ability?: import('../api').Ability; code: string }) {
  if (!ability) return <p className="muted">{code}</p>;
  return (
    <div className="ability-line">
      <div>
        <strong>{ability.name}</strong> {ability.element && <ElementBadge code={ability.element} />}
        <span className="muted"> · {ability.category}</span>
      </div>
      <div className="muted small">
        {ability.power > 0 && `Poder ${ability.power}${ability.hits > 1 ? ` ×${ability.hits}` : ''} · `}
        {ability.cooldownSeconds > 0 && `Recarga ${ability.cooldownSeconds}s · `}
        {ability.description}
      </div>
    </div>
  );
}
