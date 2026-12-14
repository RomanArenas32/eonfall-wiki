import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { api, type ItemCatalog, type SpeciesCatalog, type TypeChart, type WildSpawn } from './api';

/** Datos del juego, leídos del backend una vez al abrir la web. */
export interface GameData {
  catalog: SpeciesCatalog;
  types: TypeChart;
  items: ItemCatalog;
  spawns: WildSpawn[];
}

interface DataState {
  game: GameData | null;
  gameError: string | null;
  reloadGame: () => void;
}

const DataContext = createContext<DataState | null>(null);

export function DataProvider({ children }: { children: ReactNode }) {
  const [game, setGame] = useState<GameData | null>(null);
  const [gameError, setGameError] = useState<string | null>(null);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let alive = true;
    setGameError(null);
    Promise.all([api.species(), api.types(), api.items(), api.wildSpawns('TierrasIndomitas')])
      .then(([catalog, types, items, spawns]) => alive && setGame({ catalog, types, items, spawns }))
      .catch((e: Error) => alive && setGameError(e.message));
    return () => {
      alive = false;
    };
  }, [version]);

  const reloadGame = useCallback(() => setVersion((v) => v + 1), []);

  return <DataContext.Provider value={{ game, gameError, reloadGame }}>{children}</DataContext.Provider>;
}

export function useData(): DataState {
  const state = useContext(DataContext);
  if (!state) throw new Error('useData fuera de DataProvider');
  return state;
}

/** Los datos del juego ya cargados (las páginas se muestran dentro de <GameGate>). */
export function useGame(): GameData {
  const { game } = useData();
  if (!game) throw new Error('useGame antes de cargar los datos');
  return game;
}
