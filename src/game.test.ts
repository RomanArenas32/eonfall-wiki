import { describe, expect, it } from 'vitest';
import { damage, maxHp, powerAt, totalStats } from './game';

describe('fórmulas (iguales a CombatMath.cs)', () => {
  it('vida máxima = base × 3 × (1 + nivel/10)', () => {
    expect(maxHp(50, 1)).toBe(165);
    expect(maxHp(50, 10)).toBe(300);
    expect(maxHp(0, 5)).toBe(1);
  });

  it('daño sin variación', () => {
    expect(damage(40, 60, 60, 0)).toBe(40);
    expect(damage(40, 60, 30, 50, 1.2)).toBe(192);
    expect(damage(0, 60, 30, 10)).toBe(0);
  });

  it('el poder sube con el nivel y con las estadísticas', () => {
    const s = { hp: 50, attack: 50, defense: 50, speed: 50 };
    expect(totalStats(s)).toBe(200);
    expect(powerAt(s, 20)).toBeGreaterThan(powerAt(s, 10));
    expect(powerAt({ ...s, attack: 60 }, 10)).toBeGreaterThan(powerAt(s, 10));
  });
});
