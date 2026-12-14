import { useMemo, useState, type ReactNode } from 'react';

export interface Column<T> {
  key: string;
  label: string;
  render: (row: T) => ReactNode;
  /** Valor para ordenar (si falta, la columna no se ordena). */
  sort?: (row: T) => number | string;
  align?: 'left' | 'right' | 'center';
  title?: string;
}

/** Tabla con orden por columna (clic en el encabezado; segundo clic invierte). */
export function SortableTable<T>({
  rows,
  columns,
  rowKey,
  initialSort,
  onRowClick,
}: {
  rows: T[];
  columns: Column<T>[];
  rowKey: (row: T) => string;
  initialSort?: { key: string; desc?: boolean };
  onRowClick?: (row: T) => void;
}) {
  const [sort, setSort] = useState(initialSort ?? null);
  const sorted = useMemo(() => {
    const column = columns.find((c) => c.key === sort?.key);
    if (!column?.sort) return rows;
    const get = column.sort;
    return [...rows].sort((a, b) => {
      const va = get(a);
      const vb = get(b);
      const cmp = typeof va === 'number' && typeof vb === 'number' ? va - vb : String(va).localeCompare(String(vb), 'es');
      return sort?.desc ? -cmp : cmp;
    });
  }, [rows, columns, sort]);

  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            {columns.map((c) => (
              <th
                key={c.key}
                title={c.title}
                className={`${c.sort ? 'sortable' : ''} align-${c.align ?? 'left'}`}
                onClick={() =>
                  c.sort &&
                  setSort((s) => (s?.key === c.key ? { key: c.key, desc: !s.desc } : { key: c.key, desc: typeof c.sort!(rows[0]) === 'number' }))
                }
              >
                {c.label}
                {sort?.key === c.key && <span className="sort-arrow">{sort.desc ? ' ▼' : ' ▲'}</span>}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sorted.map((row) => (
            <tr key={rowKey(row)} className={onRowClick ? 'clickable' : undefined} onClick={() => onRowClick?.(row)}>
              {columns.map((c) => (
                <td key={c.key} className={`align-${c.align ?? 'left'}`}>
                  {c.render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {sorted.length === 0 && <p className="muted empty">No hay resultados con esos filtros.</p>}
    </div>
  );
}
