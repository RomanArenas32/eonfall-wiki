import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { Form, Species } from '../api';
import { ElementBadge, NatureTag, RarityBadge, StatBar } from '../components/Badges';
import { SortableTable, type Column } from '../components/SortableTable';
import { useGame } from '../data';
import { ELEMENTS, NATURES, RARITIES, REGIONS, STAGES, maxHp, powerAt, totalStats } from '../game';

interface Row {
  species: Species;
  form: Form;
  stageOrder: number;
}

/** Tabla de poder: cada forma de cada especie, con sus estadísticas y el poder a un nivel. */
export function SpeciesTablePage() {
  const { catalog, spawns } = useGame();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [element, setElement] = useState('');
  const [nature, setNature] = useState('');
  const [rarity, setRarity] = useState('');
  const [stage, setStage] = useState('');
  const [level, setLevel] = useState(25);
  const [ownLevel, setOwnLevel] = useState(false);

  const stageOrder = useMemo(() => Object.fromEntries(catalog.stages.map((s) => [s.code, s.order])), [catalog]);
  const regionsOf = useMemo(() => {
    const map = new Map<string, Set<string>>();
    for (const s of spawns) {
      if (!map.has(s.species)) map.set(s.species, new Set());
      map.get(s.species)!.add(s.region);
    }
    return map;
  }, [spawns]);

  const rows = useMemo<Row[]>(() => {
    const q = search.trim().toLowerCase();
    return catalog.species
      .flatMap((species) => species.forms.map((form) => ({ species, form, stageOrder: stageOrder[form.stage] ?? 0 })))
      .filter(
        (r) =>
          (!q || r.form.name.toLowerCase().includes(q) || r.species.name.toLowerCase().includes(q)) &&
          (!element || r.species.element === element) &&
          (!nature || r.species.nature === nature) &&
          (!rarity || r.species.rarity === rarity) &&
          (!stage || r.form.stage === stage),
      );
  }, [catalog, stageOrder, search, element, nature, rarity, stage]);

  const levelOf = (r: Row) => (ownLevel ? r.form.requiredLevel : level);
  const maxStat = Math.max(...catalog.species.flatMap((s) => s.forms.flatMap((f) => Object.values(f.baseStats))));

  const stat = (key: keyof Form['baseStats'], label: string, color: string): Column<Row> => ({
    key,
    label,
    align: 'right',
    sort: (r) => r.form.baseStats[key],
    render: (r) => <StatBar value={r.form.baseStats[key]} max={maxStat} color={color} />,
  });

  const columns: Column<Row>[] = [
    {
      key: 'name',
      label: 'Criatura',
      sort: (r) => r.form.name,
      render: (r) => (
        <div className="cell-name">
          <strong>{r.form.name}</strong>
          {r.species.isStarter && <span className="tag tag-small" title="Se puede elegir al empezar">inicial</span>}
          {r.form.canFly && <span className="tag tag-small">vuela</span>}
        </div>
      ),
    },
    { key: 'stage', label: 'Etapa', sort: (r) => r.stageOrder * 100 + r.form.requiredLevel, render: (r) => STAGES[r.form.stage] ?? r.form.stage },
    { key: 'element', label: 'Elemento', sort: (r) => r.species.element, render: (r) => <ElementBadge code={r.species.element} /> },
    { key: 'nature', label: 'Naturaleza', sort: (r) => r.species.nature, render: (r) => <NatureTag code={r.species.nature} /> },
    { key: 'rarity', label: 'Rareza', sort: (r) => RARITIES[r.species.rarity]?.order ?? 0, render: (r) => <RarityBadge code={r.species.rarity} /> },
    { key: 'req', label: 'Nv.', title: 'Nivel para llegar a esta forma', align: 'right', sort: (r) => r.form.requiredLevel, render: (r) => r.form.requiredLevel },
    stat('hp', 'Vida', '#6fcf7a'),
    stat('attack', 'Ataque', '#ef5d5d'),
    stat('defense', 'Defensa', '#4c9bff'),
    stat('speed', 'Velocidad', '#f2c51f'),
    { key: 'total', label: 'Total', align: 'right', sort: (r) => totalStats(r.form.baseStats), render: (r) => <strong>{totalStats(r.form.baseStats)}</strong> },
    {
      key: 'maxhp',
      label: ownLevel ? 'Vida máx.' : `Vida (nv ${level})`,
      title: 'Vida máxima: vida base × 3 × (1 + nivel / 10)',
      align: 'right',
      sort: (r) => maxHp(r.form.baseStats.hp, levelOf(r)),
      render: (r) => maxHp(r.form.baseStats.hp, levelOf(r)).toLocaleString('es'),
    },
    {
      key: 'power',
      label: ownLevel ? 'Poder' : `Poder (nv ${level})`,
      title: 'Índice para comparar: √(vida máx × defensa) × ataque × (1 + nivel/50) / 100',
      align: 'right',
      sort: (r) => powerAt(r.form.baseStats, levelOf(r)),
      render: (r) => <span className="power">{powerAt(r.form.baseStats, levelOf(r)).toLocaleString('es')}</span>,
    },
    {
      key: 'where',
      label: 'Salvaje en',
      sort: (r) => [...(regionsOf.get(r.species.code) ?? [])].join(','),
      render: (r) => {
        const regions = [...(regionsOf.get(r.species.code) ?? [])];
        return regions.length ? regions.map((c) => REGIONS[c]?.name ?? c).join(', ') : <span className="muted">—</span>;
      },
    },
  ];

  return (
    <div className="page">
      <header className="page-head">
        <h1>Tabla de poder</h1>
        <p className="muted">
          {catalog.species.length} especies · {rows.length} formas mostradas. Clic en una fila para ver la especie; clic en
          un encabezado para ordenar.
        </p>
      </header>

      <div className="filters panel">
        <input className="input" placeholder="Buscar por nombre…" value={search} onChange={(e) => setSearch(e.target.value)} />
        <Select value={element} onChange={setElement} all="Todos los elementos" options={Object.entries(ELEMENTS).map(([k, v]) => [k, `${v.emoji} ${v.name}`])} />
        <Select value={nature} onChange={setNature} all="Todas las naturalezas" options={Object.entries(NATURES)} />
        <Select value={rarity} onChange={setRarity} all="Todas las rarezas" options={Object.entries(RARITIES).map(([k, v]) => [k, v.name])} />
        <Select value={stage} onChange={setStage} all="Todas las etapas" options={Object.entries(STAGES)} />
        <label className="level-control">
          <input type="checkbox" checked={ownLevel} onChange={(e) => setOwnLevel(e.target.checked)} />
          Cada forma a su nivel de evolución
        </label>
        {!ownLevel && (
          <label className="level-control">
            Nivel {level}
            <input type="range" min={1} max={50} value={level} onChange={(e) => setLevel(Number(e.target.value))} />
          </label>
        )}
      </div>

      <SortableTable
        rows={rows}
        columns={columns}
        rowKey={(r) => `${r.species.code}-${r.form.stage}`}
        initialSort={{ key: 'power', desc: true }}
        onRowClick={(r) => navigate(`/criaturas/${r.species.code}`)}
      />
    </div>
  );
}

export function Select({
  value,
  onChange,
  all,
  options,
}: {
  value: string;
  onChange: (v: string) => void;
  all: string;
  options: [string, string][];
}) {
  return (
    <select className="input" value={value} onChange={(e) => onChange(e.target.value)}>
      <option value="">{all}</option>
      {options.map(([k, v]) => (
        <option key={k} value={k}>
          {v}
        </option>
      ))}
    </select>
  );
}
