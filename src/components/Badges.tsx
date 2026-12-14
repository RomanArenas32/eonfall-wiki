import type { CSSProperties } from 'react';
import { BEHAVIORS, ELEMENTS, NATURES, RARITIES } from '../game';

export function ElementBadge({ code }: { code: string | null | undefined }) {
  if (!code) return <span className="muted">—</span>;
  const e = ELEMENTS[code];
  return (
    <span className="badge" style={{ '--c': e?.color ?? '#888' } as CSSProperties}>
      {e?.emoji} {e?.name ?? code}
    </span>
  );
}

export function RarityBadge({ code }: { code: string }) {
  const r = RARITIES[code];
  return (
    <span className="badge badge-outline" style={{ '--c': r?.color ?? '#888' } as CSSProperties}>
      {r?.name ?? code}
    </span>
  );
}

export function NatureTag({ code }: { code: string }) {
  return <span className="tag">{NATURES[code] ?? code}</span>;
}

export function BehaviorBadge({ code }: { code: string }) {
  const b = BEHAVIORS[code];
  return (
    <span className="badge badge-outline" title={b?.hint} style={{ '--c': b?.color ?? '#888' } as CSSProperties}>
      {b?.name ?? code}
    </span>
  );
}

/** Ícono de un objeto del juego (sirve los PNG de Resources/Icons). */
export function ItemIcon({ code, size = 32 }: { code: string; size?: number }) {
  return (
    <img
      className="item-icon"
      src={`/icons/${code}.png`}
      width={size}
      height={size}
      alt=""
      onError={(e) => {
        const img = e.currentTarget;
        if (!img.src.endsWith('/objeto.png')) img.src = '/icons/objeto.png';
      }}
    />
  );
}

/** Barra horizontal de una estadística (0 a max). */
export function StatBar({ value, max, color = 'var(--accent)' }: { value: number; max: number; color?: string }) {
  return (
    <div className="stat-bar">
      <div className="stat-fill" style={{ width: `${Math.min(100, (value / max) * 100)}%`, background: color }} />
      <span>{value}</span>
    </div>
  );
}
