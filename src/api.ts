/** Tipos y llamadas a la API de Eonfall (a través del proxy /api de Vite). */

export interface Stats {
  hp: number;
  attack: number;
  defense: number;
  speed: number;
}

export interface Form {
  stage: string;
  name: string;
  requiredLevel: number;
  baseStats: Stats;
  canFly: boolean;
  basicAttack: string;
  abilities: string[];
}

export interface Species {
  code: string;
  name: string;
  element: string;
  nature: string;
  growthRate: number;
  rarity: string;
  isStarter: boolean;
  forms: Form[];
}

export interface Ability {
  code: string;
  name: string;
  description: string;
  category: string;
  delivery: string;
  element: string | null;
  power: number;
  hits: number;
  cooldownSeconds: number;
  range: number;
  radius: number;
  speed: number;
  effect: string | null;
  effectAmount: number | null;
  effectSeconds: number | null;
}

export interface Stage {
  code: string;
  name: string;
  order: number;
}

export interface SpeciesCatalog {
  stages: Stage[];
  species: Species[];
  abilities: Ability[];
}

export interface Named {
  code: string;
  name: string;
}

export interface TypeChart {
  elements: Named[];
  natures: Named[];
  elementMatchups: { attacker: string; defender: string; multiplier: number }[];
  natureMatchups?: { attacker: string; defender: string; multiplier: number }[];
}

export interface Rarity {
  code: string;
  name: string;
  order: number;
  hatchEssenceCost: number;
  eggShopPrice: number;
}

export interface Item {
  code: string;
  name: string;
  category: string;
  element: string | null;
  shopPrice: number;
  buyPrice: number;
}

export interface ItemCatalog {
  rarities: Rarity[];
  items: Item[];
}

export interface WildSpawn {
  region: string;
  ring: string;
  species: string;
  minLevel: number;
  maxLevel: number;
  behavior: string;
  count: number;
  groupSize: number;
  respawnSeconds: number;
  leashRadius: number;
  aggroRadius: number;
  /** Jefe suelto (reglas del jefe: BOSS en game.ts). */
  boss: boolean;
  /** Forma fija (inicial, era, eon) o null: la que le toca (en los jefes, la final). */
  stage: string | null;
}

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

async function request<T>(path: string): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`/api/${path}`);
  } catch {
    throw new ApiError(0, 'No se pudo conectar con el backend.');
  }
  if (!response.ok) {
    // Sin mensaje del backend = el proxy no lo encontró (está apagado).
    let message = '¿Está prendido el backend? (npm run start:dev en eonfall-server)';
    try {
      const body = (await response.json()) as { message?: string | string[] };
      if (body.message) message = Array.isArray(body.message) ? body.message.join(' · ') : body.message;
    } catch {
      /* sin cuerpo */
    }
    throw new ApiError(response.status, message);
  }
  return (await response.json()) as T;
}

export const api = {
  species: () => request<SpeciesCatalog>('game-data/species'),
  types: () => request<TypeChart>('game-data/types'),
  items: () => request<ItemCatalog>('game-data/items'),
  wildSpawns: (map: string) => request<WildSpawn[]>(`game-data/wild-spawns?map=${encodeURIComponent(map)}`),
};
