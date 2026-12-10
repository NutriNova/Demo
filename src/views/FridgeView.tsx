import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Leaf,
  Plus,
  QrCode,
  Search,
  SlidersHorizontal,
  Sparkles,
  Store,
  Trash2,
} from 'lucide-react';
import type { FoodCategory, TabId } from '../types';
import { useInventory } from '../store/InventoryContext';
import { asset } from '../utils/asset';
import { formatPrice, normalizeText, pluralize } from '../utils/inventory';
import { ExpiryBadge, NutriScoreBadge, PageHeader, SupermarketBadge } from '../components/Badges';
import { AddManualModal } from '../components/AddManualModal';
import { ScannerModal } from '../components/ScannerModal';

type FilterId = FoodCategory | 'todos' | 'urgentes';
type SortMode = 'expiry' | 'name' | 'quantity';

const FILTERS: { id: FilterId; label: string }[] = [
  { id: 'todos', label: 'Todos' },
  { id: 'urgentes', label: '🚨 Urgentes' },
  { id: 'carnes', label: '🥩 Carnes' },
  { id: 'lacteos', label: '🥛 Lácteos' },
  { id: 'pescado', label: '🐟 Pescado' },
  { id: 'huevos', label: '🥚 Huevos' },
  { id: 'verduras', label: '🥦 Verduras' },
  { id: 'frutas', label: '🍎 Frutas' },
  { id: 'despensa', label: '🥫 Despensa' },
  { id: 'panaderia', label: '🥖 Panadería' },
];

const SORT_LABELS: Record<SortMode, string> = {
  expiry: 'Por caducidad',
  name: 'Alfabético',
  quantity: 'Por cantidad',
};

export function FridgeView({ onNavigate }: { onNavigate: (tab: TabId) => void }) {
  const {
    items,
    updateQuantity,
    consumeItem,
    removeItem,
    expiringCount,
    warningCount,
    freshCount,
  } = useInventory();

  const [filter, setFilter] = useState<FilterId>('todos');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<SortMode>('expiry');
  const [manualOpen, setManualOpen] = useState(false);
  const [scannerOpen, setScannerOpen] = useState(false);

  const urgentItems = useMemo(() => items.filter((item) => item.status === 'urgent'), [items]);
  const focusItems = useMemo(() => {
    const source = urgentItems.length > 0 ? urgentItems : items.filter((item) => item.status === 'warning');
    return source.slice(0, 3);
  }, [items, urgentItems]);

  const filteredItems = useMemo(() => {
    const cleanQuery = normalizeText(query);
    const result = items.filter((item) => {
      if (filter === 'urgentes' && item.status !== 'urgent') return false;
      if (filter !== 'todos' && filter !== 'urgentes' && item.category !== filter) return false;
      if (!cleanQuery) return true;
      return (
        normalizeText(item.name).includes(cleanQuery) ||
        normalizeText(item.origin ?? '').includes(cleanQuery) ||
        normalizeText(item.supermarket ?? '').includes(cleanQuery)
      );
    });

    return result.sort((a, b) => {
      if (sort === 'name') return a.name.localeCompare(b.name, 'es');
      if (sort === 'quantity') return b.quantity - a.quantity;
      return a.daysLeft - b.daysLeft;
    });
  }, [filter, items, query, sort]);

  const cycleSort = () => {
    setSort((current) => (current === 'expiry' ? 'name' : current === 'name' ? 'quantity' : 'expiry'));
  };

  return (
    <div className="view">
      <PageHeader
        icon={<Leaf size={21} />}
        title="Mi Nevera"
        subtitle="Nevera inteligente y despensa zero waste"
        side={
          <span className="pill pill--spain">
            <span>🇪🇸</span> España
          </span>
        }
      />

      <div className="hero-grid">
        <section className="focus-card">
          <div className="focus-card__top">
            <span className="eyebrow">
              {focusItems.length > 0 ? <AlertTriangle size={15} /> : <Sparkles size={15} />}
              Tu plan de hoy anti-desperdicio
            </span>
            <span className="focus-card__count">{focusItems.length}</span>
          </div>
          <h2>{focusItems.length > 0 ? '¡Dales salida prioritaria!' : 'Tu nevera está perfecta'}</h2>
          <p>
            {focusItems.length > 0
              ? `Aprovecha hoy: ${focusItems.map((item) => item.name).join(', ')} antes de que caduquen.`
              : 'No tienes alimentos urgentes. Descubre recetas saludables con tu despensa.'}
          </p>
          <button className="btn btn--yellow" onClick={() => onNavigate('recipes')}>
            Ver receta sugerida <ArrowRight size={16} />
          </button>
        </section>

        <section className="impact-mini">
          <h3>Resumen de tu nevera</h3>
          <div className="impact-mini__stats">
            <button className="mini-stat" onClick={() => setFilter('todos')}>
              <span className="mini-stat__value">{items.length}</span>
              <span className="mini-stat__label">alimentos</span>
            </button>
            <button className="mini-stat mini-stat--danger" onClick={() => setFilter('urgentes')}>
              <span className="mini-stat__value">{expiringCount}</span>
              <span className="mini-stat__label">urgentes</span>
            </button>
            <button className="mini-stat mini-stat--warning" onClick={() => setFilter('todos')}>
              <span className="mini-stat__value">{warningCount}</span>
              <span className="mini-stat__label">próximos</span>
            </button>
            <button className="mini-stat mini-stat--fresh" onClick={() => setFilter('todos')}>
              <span className="mini-stat__value">{freshCount}</span>
              <span className="mini-stat__label">frescos</span>
            </button>
          </div>
          <p className="impact-mini__note">
            <Sparkles size={13} /> Los datos se guardan en este dispositivo.
          </p>
        </section>
      </div>

      <div className="action-grid">
        <button className="action-card" onClick={() => setManualOpen(true)}>
          <span className="action-card__icon">
            <Plus size={19} />
          </span>
          <span>
            <strong>Añadir manual</strong>
            <small>Registrar alimento</small>
          </span>
        </button>
        <button className="action-card action-card--dark" onClick={() => setScannerOpen(true)}>
          <span className="action-card__icon action-card__icon--flash">
            <QrCode size={19} />
          </span>
          <span>
            <strong>Escanear EAN</strong>
            <small>Escáner de demostración</small>
          </span>
        </button>
        <button className="action-card action-card--green" onClick={() => onNavigate('supermarkets')}>
          <span className="action-card__icon">
            <Store size={19} />
          </span>
          <span>
            <strong>Ir a comprar</strong>
            <small>Catálogo de 8 súpers</small>
          </span>
        </button>
      </div>

      <div className="search-row">
        <label className="input input--search">
          <Search size={18} />
          <input
            value={query}
            placeholder="Buscar en mi nevera (pollo, queso, yogur…)"
            onChange={(event) => setQuery(event.target.value)}
            aria-label="Buscar en mi nevera"
          />
          {query ? (
            <button className="input__clear" onClick={() => setQuery('')}>
              Borrar
            </button>
          ) : null}
        </label>
      </div>

      <div className="chip-scroll" role="tablist" aria-label="Filtrar por categoría">
        {FILTERS.map((entry) => (
          <button
            key={entry.id}
            role="tab"
            aria-selected={filter === entry.id}
            className={`chip${filter === entry.id ? ' is-selected' : ''}`}
            onClick={() => setFilter(entry.id)}
          >
            {entry.label}
          </button>
        ))}
      </div>

      <div className="list-header">
        <h2>
          Inventario <span>({filteredItems.length})</span>
        </h2>
        <div className="list-header__tools">
          <button className="sort-btn" onClick={cycleSort}>
            <SlidersHorizontal size={13} />
            {SORT_LABELS[sort]}
          </button>
          <span className="legend">
            <i className="dot dot--red" /> 1-2d
            <i className="dot dot--amber" /> 3-5d
            <i className="dot dot--green" /> +5d
          </span>
        </div>
      </div>

      {filteredItems.length === 0 ? (
        <div className="empty-state">
          <span className="empty-state__emoji">🥬</span>
          <h3>No hay alimentos en esta sección</h3>
          <p>Añade un producto manualmente o descubre el catálogo de supermercados.</p>
          <button className="btn btn--primary" onClick={() => setManualOpen(true)}>
            <Plus size={16} /> Añadir producto
          </button>
        </div>
      ) : (
        <div className="card-grid card-grid--fridge">
          {filteredItems.map((item) => (
            <article
              className={`product-card${item.status === 'urgent' ? ' product-card--urgent' : ''}`}
              key={item.id}
            >
              <div className="product-card__top">
                <img className="product-card__image" src={asset(item.image)} alt={item.name} loading="lazy" />
                <div className="product-card__info">
                  <div className="badge-row">
                    <SupermarketBadge id={item.supermarket} />
                    <NutriScoreBadge score={item.nutriScore} />
                  </div>
                  <h3>{item.name}</h3>
                  <p className="product-card__meta">
                    {item.quantity} {item.unit}
                    {item.price ? ` · ${formatPrice(item.price)}` : ''}
                    {item.origin ? ` · ${item.origin}` : ''}
                  </p>
                  <ExpiryBadge daysLeft={item.daysLeft} status={item.status} />
                </div>
              </div>

              <div className="product-card__footer">
                <div className="stepper stepper--small">
                  <button aria-label={`Restar una unidad de ${item.name}`} onClick={() => updateQuantity(item.id, -1)}>
                    −
                  </button>
                  <span>{item.quantity}</span>
                  <button aria-label={`Sumar una unidad de ${item.name}`} onClick={() => updateQuantity(item.id, 1)}>
                    +
                  </button>
                </div>
                <div className="product-card__actions">
                  <button className="btn btn--primary btn--small" onClick={() => consumeItem(item.id)}>
                    <CheckCircle2 size={15} /> Consumir
                  </button>
                  <button
                    className="icon-btn icon-btn--muted"
                    aria-label={`Eliminar ${item.name}`}
                    title="Eliminar"
                    onClick={() => removeItem(item.id)}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <p className="view-footnote">
        {items.length} {pluralize(items.length, 'producto', 'productos')} en stock · Guardado
        automático en tu navegador.
      </p>

      <AddManualModal open={manualOpen} onClose={() => setManualOpen(false)} />
      <ScannerModal open={scannerOpen} onClose={() => setScannerOpen(false)} />
    </div>
  );
}
