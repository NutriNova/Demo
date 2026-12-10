import { useMemo, useState } from 'react';
import {
  Leaf,
  Plus,
  Search,
  Store,
  Tag,
  TrendingDown,
} from 'lucide-react';
import type { FoodCategory, SupermarketId, SupermarketProduct } from '../types';
import { SPANISH_SUPERMARKETS } from '../data/supermarkets';
import { searchSupermarketProducts } from '../services/supermarkets';
import { useInventory } from '../store/InventoryContext';
import { asset } from '../utils/asset';
import { formatPrice, pluralize } from '../utils/inventory';
import { NutriScoreBadge, PageHeader, SupermarketBadge } from '../components/Badges';
import { AddToFridgeModal } from '../components/AddToFridgeModal';
import { PriceComparisonModal } from '../components/PriceComparisonModal';

const CATEGORY_TABS: { id: FoodCategory | 'todos'; label: string }[] = [
  { id: 'todos', label: 'Todos' },
  { id: 'carnes', label: '🥩 Carnes' },
  { id: 'lacteos', label: '🥛 Lácteos' },
  { id: 'pescado', label: '🐟 Pescado' },
  { id: 'huevos', label: '🥚 Huevos' },
  { id: 'frutas', label: '🍎 Frutas' },
  { id: 'verduras', label: '🥦 Verduras' },
  { id: 'despensa', label: '🥫 Despensa' },
];

const QUICK_SUGGESTIONS = ['Pollo', 'Leche', 'Huevos', 'Salmón', 'Aguacate', 'Yogur', 'Queso', 'Tomate', 'Aceite'];

export function SupermarketsView() {
  const { stats } = useInventory();
  const [query, setQuery] = useState('');
  const [supermarket, setSupermarket] = useState<SupermarketId | 'todos'>('todos');
  const [category, setCategory] = useState<FoodCategory | 'todos'>('todos');
  const [onlyOffers, setOnlyOffers] = useState(false);
  const [onlyEco, setOnlyEco] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<SupermarketProduct | null>(null);
  const [comparisonOpen, setComparisonOpen] = useState(false);

  const { products } = useMemo(
    () => searchSupermarketProducts(query, supermarket, category, onlyOffers, onlyEco),
    [category, onlyEco, onlyOffers, query, supermarket],
  );

  const preferred = SPANISH_SUPERMARKETS.find((entry) => entry.id === stats.preferredSupermarket);

  return (
    <div className="view">
      <PageHeader
        icon={<Store size={21} />}
        title="Supermercados España"
        subtitle="Catálogos de demostración y comparador de precios"
        side={
          <span className="pill pill--success">
            <span className="live-dot" /> 8 súpers
          </span>
        }
      />

      <button className="compare-hero" onClick={() => setComparisonOpen(true)}>
        <span className="compare-hero__icon">
          <TrendingDown size={22} />
        </span>
        <span className="compare-hero__text">
          <strong>Comparador de la cesta básica</strong>
          <small>¿Quién vende más barato el pollo, la leche o los huevos?</small>
        </span>
        <span className="compare-hero__action">Comparar</span>
      </button>

      <div className="super-section">
        <h2 className="section-heading">
          Elige supermercado
          {preferred ? <span className="muted-inline"> · Preferente: {preferred.name}</span> : null}
        </h2>
        <div className="chip-scroll">
          <button
            className={`chip chip--brand${supermarket === 'todos' ? ' is-selected' : ''}`}
            onClick={() => setSupermarket('todos')}
          >
            🇪🇸 Todos (8)
          </button>
          {SPANISH_SUPERMARKETS.map((entry) => (
            <button
              key={entry.id}
              className={`chip chip--supermarket${supermarket === entry.id ? ' is-selected' : ''}`}
              style={
                supermarket === entry.id
                  ? { background: entry.bgColor, borderColor: entry.primaryColor, color: entry.textColor }
                  : undefined
              }
              onClick={() => setSupermarket(entry.id)}
            >
              <span className="chip__dot" style={{ background: entry.primaryColor }}>
                {entry.logoLetter}
              </span>
              {entry.shortName}
            </button>
          ))}
        </div>
      </div>

      <label className="input input--search">
        <Search size={19} />
        <input
          value={query}
          placeholder="Buscar en catálogos: pollo, leche, salmón, aceite…"
          aria-label="Buscar productos de supermercado"
          onChange={(event) => setQuery(event.target.value)}
        />
        {query ? (
          <button className="input__clear" onClick={() => setQuery('')}>
            Limpiar
          </button>
        ) : null}
      </label>

      <div className="chip-scroll">
        {CATEGORY_TABS.map((entry) => (
          <button
            key={entry.id}
            className={`chip chip--small${category === entry.id ? ' is-selected' : ''}`}
            onClick={() => setCategory(entry.id)}
          >
            {entry.label}
          </button>
        ))}
      </div>

      <div className="quick-row">
        <span className="quick-row__label">Rápido:</span>
        {QUICK_SUGGESTIONS.map((term) => (
          <button
            key={term}
            className={`chip chip--soft chip--tiny${query === term ? ' is-selected' : ''}`}
            onClick={() => setQuery(term)}
          >
            {term}
          </button>
        ))}
      </div>

      <div className="results-row">
        <h2>
          {products.length} {pluralize(products.length, 'producto', 'productos')}
        </h2>
        <div className="toggle-row">
          <button
            className={`filter-toggle${onlyOffers ? ' is-selected' : ''}`}
            onClick={() => setOnlyOffers((value) => !value)}
          >
            <Tag size={12} /> Ofertas
          </button>
          <button
            className={`filter-toggle${onlyEco ? ' is-selected' : ''}`}
            onClick={() => setOnlyEco((value) => !value)}
          >
            <Leaf size={12} /> Bio / Eco
          </button>
        </div>
      </div>

      {products.length === 0 ? (
        <div className="empty-state">
          <span className="empty-state__emoji">🔍</span>
          <h3>No se encontraron productos</h3>
          <p>Prueba con “pollo”, “leche”, “aguacate” o cambia el supermercado y los filtros.</p>
          <button
            className="btn btn--ghost"
            onClick={() => {
              setQuery('');
              setSupermarket('todos');
              setCategory('todos');
              setOnlyOffers(false);
              setOnlyEco(false);
            }}
          >
            Limpiar filtros
          </button>
        </div>
      ) : (
        <div className="card-grid card-grid--products">
          {products.map((product) => {
            const price = product.offerPrice ?? product.unitPrice;
            return (
              <article className="market-card" key={product.id}>
                <div className="market-card__image-wrap">
                  <img src={asset(product.image)} alt={product.name} loading="lazy" />
                  {product.isOffer ? <span className="offer-flag">OFERTA</span> : null}
                  {product.eco ? <span className="eco-flag">ECO</span> : null}
                </div>
                <div className="market-card__body">
                  <div className="badge-row">
                    <SupermarketBadge id={product.supermarket} />
                    <NutriScoreBadge score={product.nutriScore} />
                  </div>
                  <h3>{product.name}</h3>
                  <p className="market-card__pack">
                    {product.packaging}
                    {product.origin ? ` · ${product.origin}` : ''}
                  </p>
                  <div className="market-card__footer">
                    <div className="price-block">
                      <strong>{formatPrice(price)}</strong>
                      {product.isOffer ? (
                        <small className="price-block__old">{formatPrice(product.unitPrice)}</small>
                      ) : null}
                      <small>{product.referencePrice}</small>
                    </div>
                    <button className="btn btn--primary btn--small" onClick={() => setSelectedProduct(product)}>
                      <Plus size={15} /> Comprado
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <p className="view-footnote">
        Catálogo de demostración con productos y precios orientativos de supermercados españoles.
      </p>

      <AddToFridgeModal product={selectedProduct} onClose={() => setSelectedProduct(null)} />
      <PriceComparisonModal open={comparisonOpen} onClose={() => setComparisonOpen(false)} />
    </div>
  );
}
