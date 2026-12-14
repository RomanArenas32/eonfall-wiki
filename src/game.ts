/**
 * Nombres, colores y fórmulas del juego. Las fórmulas son copia de
 * eonfall-client/Assets/_Project/Scripts/Gameplay/Combat/CombatMath.cs: si cambian allá, cambiarlas acá.
 */
import type { Stats } from './api';

export const HP_SCALE = 3;

/** Vida máxima: vida base × 3 × (1 + nivel / 10). */
export function maxHp(baseHp: number, level: number): number {
  return Math.max(1, Math.round(baseHp * HP_SCALE * (1 + level / 10)));
}

/** daño = poder × (ataque / defensa) × (1 + nivel / 50) × tipos (sin variación). */
export function damage(power: number, attack: number, defense: number, level: number, typeMultiplier = 1): number {
  if (power <= 0) return 0;
  return Math.max(1, Math.round(power * (attack / Math.max(1, defense)) * (1 + level / 50) * typeMultiplier));
}

/** Suma de las estadísticas base: la medida simple de "poder" de una forma. */
export function totalStats(s: Stats): number {
  return s.hp + s.attack + s.defense + s.speed;
}

/**
 * Poder a un nivel: mezcla aguante y pegada para poder comparar criaturas.
 * √(vida máxima × defensa) × ataque / 100 — crece con el nivel como la vida y el daño del juego.
 */
export function powerAt(s: Stats, level: number): number {
  return Math.round((Math.sqrt(maxHp(s.hp, level) * s.defense) * s.attack * (1 + level / 50)) / 100);
}

export const ELEMENTS: Record<string, { name: string; color: string; emoji: string }> = {
  fuego: { name: 'Fuego', color: '#ee5c33', emoji: '🔥' },
  agua: { name: 'Agua', color: '#3a8ef2', emoji: '💧' },
  planta: { name: 'Planta', color: '#4db848', emoji: '🌿' },
  tierra: { name: 'Tierra', color: '#b07a45', emoji: '🪨' },
  rayo: { name: 'Rayo', color: '#f2c51f', emoji: '⚡' },
  hielo: { name: 'Hielo', color: '#7fd3ef', emoji: '❄️' },
};

export const NATURES: Record<string, string> = {
  dragon: 'Dragón',
  volador: 'Volador',
  bestia: 'Bestia',
  coloso: 'Coloso',
  fantasma: 'Fantasma',
  angelical: 'Angelical',
  demoniaco: 'Demoníaco',
};

export const RARITIES: Record<string, { name: string; color: string; order: number }> = {
  comun: { name: 'Común', color: '#a9a9b3', order: 1 },
  raro: { name: 'Raro', color: '#4c9bff', order: 2 },
  epico: { name: 'Épico', color: '#b169f5', order: 3 },
  legendario: { name: 'Legendario', color: '#ffc93c', order: 4 },
};

export const STAGES: Record<string, string> = { inicial: 'Inicial', era: 'Era', eon: 'Eon' };

/** Regiones de las Tierras Indómitas (diseno-regiones.md). */
export const REGIONS: Record<string, { name: string; element: string; side: string }> = {
  bosque: { name: 'Bosque Murmurante', element: 'planta', side: 'suroeste' },
  lago: { name: 'Lago Espejo', element: 'agua', side: 'sureste' },
  canon: { name: 'Cañón Ocre', element: 'tierra', side: 'oeste' },
  volcan: { name: 'Volcán Ceniza', element: 'fuego', side: 'este' },
  cumbres: { name: 'Cumbres del Trueno', element: 'rayo', side: 'noreste' },
  glaciar: { name: 'Glaciar Velado', element: 'hielo', side: 'noroeste' },
};

export const RINGS: Record<string, { name: string; order: number; hint: string }> = {
  pradera: { name: 'Pradera', order: 1, hint: 'Afuera de la región, cerca del refugio' },
  borde: { name: 'Borde', order: 2, hint: 'Entrada de la región' },
  interior: { name: 'Interior', order: 3, hint: 'Más adentro' },
  nucleo: { name: 'Núcleo', order: 4, hint: 'El corazón de la región' },
};

export const BEHAVIORS: Record<string, { name: string; color: string; hint: string }> = {
  mansa: { name: 'Mansa', color: '#6fcf7a', hint: 'Solo pelea si la atacan' },
  territorial: { name: 'Territorial', color: '#f2b84b', hint: 'Ataca si te acercás mucho' },
  agresiva: { name: 'Agresiva', color: '#ef5d5d', hint: 'Te ataca apenas te ve' },
};

/**
 * Jefes sueltos: copia de BossRules.cs del cliente (si cambian allá, cambiarlas acá) y de las
 * recompensas del backend (wild-spawns/domain/rewards.ts).
 */
export const BOSS = {
  hpMultiplier: 15,
  windupSeconds: 1.5,
  furyThreshold: 0.5,
  furyPower: 0.3,
  adds: 2,
  experienceMultiplier: 3,
  essences: 10,
  eggWeights: 'raro 70% · épico 30%',
  legendaryEggChance: 0.01,
};

/** Vida de un jefe: la de su forma final a su nivel × 15. */
export function bossHp(baseHp: number, level: number): number {
  return Math.round(maxHp(baseHp, level) * BOSS.hpMultiplier);
}

export const STAT_NAMES: Record<keyof Stats, string> = {
  hp: 'Vida',
  attack: 'Ataque',
  defense: 'Defensa',
  speed: 'Velocidad',
};

export const elementName = (code: string | null | undefined) => (code ? (ELEMENTS[code]?.name ?? code) : '—');
