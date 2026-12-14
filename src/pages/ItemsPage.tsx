import { ElementBadge, ItemIcon, RarityBadge } from '../components/Badges';
import { useGame } from '../data';
import { ELEMENTS } from '../game';

/** Objetos de la tienda y huevos por rareza. */
export function ItemsPage() {
  const { items } = useGame();
  const rarities = [...items.rarities].sort((a, b) => a.order - b.order);
  return (
    <div className="page">
      <header className="page-head">
        <h1>Objetos</h1>
        <p className="muted">
          Íconos: <code>eonfall-client/Assets/_Project/Resources/Icons</code>. Un PNG con el código del objeto reemplaza al generado.
        </p>
      </header>

      <section className="panel">
        <h3>Objetos</h3>
        <table className="table">
          <thead>
            <tr>
              <th />
              <th>Objeto</th>
              <th>Código</th>
              <th>Categoría</th>
              <th>Elemento</th>
              <th className="align-right" title="Lo que paga la Tienda al venderle uno">
                La Tienda paga
              </th>
              <th className="align-right" title="Lo que cuesta comprar uno en la Tienda">
                Cuesta
              </th>
            </tr>
          </thead>
          <tbody>
            {items.items.map((i) => (
              <tr key={i.code}>
                <td>
                  <ItemIcon code={i.code} size={40} />
                </td>
                <td>
                  <strong>{i.name}</strong>
                </td>
                <td>
                  <code>{i.code}</code>
                </td>
                <td>{i.category}</td>
                <td>
                  <ElementBadge code={i.element} />
                </td>
                <td className="align-right">{i.shopPrice} 🪙</td>
                <td className="align-right">{i.buyPrice ? `${i.buyPrice} 🪙` : '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="panel">
        <h3>Huevos</h3>
        <table className="table">
          <thead>
            <tr>
              <th>Rareza</th>
              <th>Huevos</th>
              <th className="align-right">Esencias para eclosionar</th>
              <th className="align-right">La Tienda paga</th>
            </tr>
          </thead>
          <tbody>
            {rarities.map((r) => (
              <tr key={r.code}>
                <td>
                  <RarityBadge code={r.code} />
                </td>
                <td>
                  <div className="egg-row">
                    {Object.keys(ELEMENTS).map((e) => (
                      <span key={e} title={`huevo_${e}_${r.code}`}>
                        <ItemIcon code={`huevo_${e}_${r.code}`} size={36} />
                      </span>
                    ))}
                  </div>
                </td>
                <td className="align-right">{r.hatchEssenceCost}</td>
                <td className="align-right">{r.eggShopPrice} 🪙</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
