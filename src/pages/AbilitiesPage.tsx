import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import type { Ability } from '../api';
import { ElementBadge } from '../components/Badges';
import { SortableTable, type Column } from '../components/SortableTable';
import { useGame } from '../data';
import { ELEMENTS } from '../game';
import { Select } from './SpeciesTablePage';

/** Todas las habilidades y ataques básicos, con quién las usa. */
export function AbilitiesPage() {
  const { catalog } = useGame();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [element, setElement] = useState('');

  const users = useMemo(() => {
    const map = new Map<string, Set<string>>();
    for (const s of catalog.species) {
      for (const f of s.forms) {
        for (const a of [f.basicAttack, ...f.abilities]) {
          if (!map.has(a)) map.set(a, new Set());
          map.get(a)!.add(s.code);
        }
      }
    }
    return map;
  }, [catalog]);
  const speciesName = new Map(catalog.species.map((s) => [s.code, s.name]));
  const categories = [...new Set(catalog.abilities.map((a) => a.category))].sort();

  const q = search.trim().toLowerCase();
  const rows = catalog.abilities.filter(
    (a) =>
      (!q || a.name.toLowerCase().includes(q) || a.description.toLowerCase().includes(q)) &&
      (!category || a.category === category) &&
      (!element || (element === 'neutro' ? !a.element : a.element === element)),
  );

  const columns: Column<Ability>[] = [
    { key: 'name', label: 'Habilidad', sort: (a) => a.name, render: (a) => <strong>{a.name}</strong> },
    { key: 'element', label: 'Elemento', sort: (a) => a.element ?? '', render: (a) => (a.element ? <ElementBadge code={a.element} /> : <span className="muted">Neutro</span>) },
    { key: 'category', label: 'Tipo', sort: (a) => a.category, render: (a) => <span className="tag">{a.category}</span> },
    { key: 'delivery', label: 'Forma', sort: (a) => a.delivery, render: (a) => a.delivery },
    { key: 'power', label: 'Poder', align: 'right', sort: (a) => a.power * a.hits, render: (a) => (a.power ? `${a.power}${a.hits > 1 ? ` ×${a.hits}` : ''}` : '—') },
    { key: 'cd', label: 'Recarga', align: 'right', sort: (a) => a.cooldownSeconds, render: (a) => (a.cooldownSeconds ? `${a.cooldownSeconds}s` : '—') },
    { key: 'range', label: 'Alcance', align: 'right', sort: (a) => a.range, render: (a) => (a.range ? `${a.range} m` : '—') },
    { key: 'radius', label: 'Área', align: 'right', sort: (a) => a.radius, render: (a) => (a.radius ? `${a.radius} m` : '—') },
    { key: 'desc', label: 'Descripción', render: (a) => <span className="small">{a.description}</span> },
    {
      key: 'users',
      label: 'La usan',
      sort: (a) => users.get(a.code)?.size ?? 0,
      render: (a) => (
        <span className="small">
          {[...(users.get(a.code) ?? [])].map((c, i) => (
            <span key={c}>
              {i > 0 && ', '}
              <Link to={`/criaturas/${c}`} onClick={(e) => e.stopPropagation()}>
                {speciesName.get(c)}
              </Link>
            </span>
          ))}
        </span>
      ),
    },
  ];

  return (
    <div className="page">
      <header className="page-head">
        <h1>Habilidades</h1>
        <p className="muted">{catalog.abilities.length} habilidades y ataques básicos.</p>
      </header>
      <div className="filters panel">
        <input className="input" placeholder="Buscar nombre o descripción…" value={search} onChange={(e) => setSearch(e.target.value)} />
        <Select value={category} onChange={setCategory} all="Todos los tipos" options={categories.map((c) => [c, c])} />
        <Select
          value={element}
          onChange={setElement}
          all="Todos los elementos"
          options={[...Object.entries(ELEMENTS).map(([k, v]) => [k, `${v.emoji} ${v.name}`] as [string, string]), ['neutro', 'Neutro']]}
        />
      </div>
      <SortableTable rows={rows} columns={columns} rowKey={(a) => a.code} initialSort={{ key: 'name' }} />
    </div>
  );
}
