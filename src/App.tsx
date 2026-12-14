import { BrowserRouter, NavLink, Route, Routes } from 'react-router-dom';
import { useData, DataProvider } from './data';
import { AbilitiesPage } from './pages/AbilitiesPage';
import { HomePage } from './pages/HomePage';
import { ItemsPage } from './pages/ItemsPage';
import { MapPage } from './pages/MapPage';
import { RegionPage } from './pages/RegionPage';
import { SpeciesPage } from './pages/SpeciesPage';
import { SpeciesTablePage } from './pages/SpeciesTablePage';
import { TypesPage } from './pages/TypesPage';
import type { ReactNode } from 'react';

const NAV: { to: string; label: string; end?: boolean }[] = [
  { to: '/', label: '🏠 Inicio', end: true },
  { to: '/criaturas', label: '🐉 Tabla de poder' },
  { to: '/habilidades', label: '✨ Habilidades' },
  { to: '/tipos', label: '⚖️ Tipos' },
  { to: '/mapas', label: '🗺️ Mapas y enemigos' },
  { to: '/objetos', label: '🎒 Objetos' },
];

function Sidebar() {
  return (
    <nav className="sidebar">
      <div className="brand">
        <img src="/icons/esencia_fuego.png" alt="" />
        <div>
          <strong>Eonfall</strong>
          <span>Compendio</span>
        </div>
      </div>
      <div className="nav-group">Juego</div>
      {NAV.map((n) => (
        <NavLink key={n.to} to={n.to} end={n.end} className="nav-link">
          {n.label}
        </NavLink>
      ))}
    </nav>
  );
}

/** Muestra las páginas solo cuando ya llegaron los datos del juego. */
function GameGate({ children }: { children: ReactNode }) {
  const { game, gameError, reloadGame } = useData();
  if (gameError) {
    return (
      <div className="panel error-panel">
        <h2>No pude cargar los datos del juego</h2>
        <p>{gameError}</p>
        <button className="btn" onClick={reloadGame}>
          Reintentar
        </button>
      </div>
    );
  }
  if (!game) return <div className="loading">Cargando datos del juego…</div>;
  return <>{children}</>;
}

export function App() {
  return (
    <BrowserRouter>
      <DataProvider>
        <div className="layout">
          <Sidebar />
          <main className="content">
            <GameGate>
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/criaturas" element={<SpeciesTablePage />} />
                <Route path="/criaturas/:code" element={<SpeciesPage />} />
                <Route path="/habilidades" element={<AbilitiesPage />} />
                <Route path="/tipos" element={<TypesPage />} />
                <Route path="/mapas" element={<MapPage />} />
                <Route path="/mapas/:region" element={<RegionPage />} />
                <Route path="/objetos" element={<ItemsPage />} />
                <Route path="*" element={<div className="panel">Página no encontrada.</div>} />
              </Routes>
            </GameGate>
          </main>
        </div>
      </DataProvider>
    </BrowserRouter>
  );
}
