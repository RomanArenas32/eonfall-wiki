import { Link } from 'react-router-dom';
import type { Species, WildSpawn } from '../api';
import { BOSS, REGIONS, bossHp, powerAt } from '../game';
import { ElementBadge, NatureTag } from './Badges';

/** Ficha de un jefe suelto: quién es, dónde, su vida y poder, y cómo pelea. */
export function BossCard({ spawn, species, abilityName }: { spawn: WildSpawn; species?: Species; abilityName: (code: string) => string }) {
  // Forma fija de la regla (Arbolem pelea en Era) o la final. Su ataque de área es siempre la
  // habilidad propia de la forma final (BossRules.Signature en el cliente).
  const form = species?.forms.find((f) => f.stage === spawn.stage) ?? species?.forms.at(-1);
  const signature = species?.forms.at(-1)?.abilities.at(-1);
  return (
    <section className="panel boss-card">
      <div className="panel-head">
        <h3>
          👑 Jefe:{' '}
          {species ? <Link to={`/criaturas/${species.code}`}>{form?.name ?? species.name}</Link> : spawn.species}
        </h3>
        <div className="badges">
          {species && <ElementBadge code={species.element} />}
          {species && <NatureTag code={species.nature} />}
        </div>
      </div>
      <div className="enemy-stats">
        <span>
          {REGIONS[spawn.region]?.name ?? spawn.region} · núcleo
        </span>
        <span>
          Nivel <strong>{spawn.minLevel}</strong>
        </span>
        {form && (
          <>
            <span>
              Vida <strong>{bossHp(form.baseStats.hp, spawn.minLevel).toLocaleString('es')}</strong>
            </span>
            <span>
              Poder <strong className="power">{powerAt(form.baseStats, spawn.minLevel)}</strong>
            </span>
          </>
        )}
        <span>Reaparece a los {Math.round(spawn.respawnSeconds / 60)} min</span>
        <span>Ataca a {spawn.aggroRadius} m · se aleja hasta {spawn.leashRadius} m</span>
      </div>
      <ul className="boss-rules small">
        <li>
          Abierto a cualquiera, pensado para 3 a 5 jugadores (×{BOSS.hpMultiplier} de vida). Pelea en su forma {form && form !== species?.forms.at(-1) ? form.name.split(' ').at(-1) : 'final'}, más grande.
        </li>
        <li>
          Sus ataques de área{signature && <> (como <strong>{abilityName(signature)}</strong>)</>} se avisan con un círculo rojo{' '}
          {BOSS.windupSeconds} s antes: salí a tiempo.
        </li>
        <li>
          A la mitad de la vida se enfurece: +{BOSS.furyPower * 100}% de poder y llama a {BOSS.adds} épicas de su región.
        </li>
        <li>Si todos se van, vuelve a su lugar y se cura entero.</li>
        <li>
          Cada jugador que le pegó gana ×{BOSS.experienceMultiplier} de experiencia, {BOSS.essences} esencias y un huevo seguro (
          {BOSS.eggWeights}); con {BOSS.legendaryEggChance * 100}% además su huevo legendario.
        </li>
      </ul>
    </section>
  );
}
