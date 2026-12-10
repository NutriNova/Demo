import { useMemo } from 'react';
import { Award, TrendingDown } from 'lucide-react';
import { getStaplesComparison } from '../services/supermarkets';
import { formatPrice } from '../utils/inventory';
import { SupermarketBadge } from './Badges';
import { Modal } from './Modal';

export function PriceComparisonModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const items = useMemo(() => getStaplesComparison(), []);

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="wide"
      title="Comparador de precios España"
      subtitle="Cesta básica entre Mercadona, Lidl, Carrefour, Dia y más"
      footer={
        <button className="btn btn--primary btn--block" onClick={onClose}>
          Entendido, volver al catálogo
        </button>
      }
    >
      <div className="compare-tip">
        <Award size={16} />
        <span>Precios de demostración basados en marcas propias y líderes en España.</span>
      </div>

      <div className="compare-list">
        {items.map((item) => (
          <article className="compare-card" key={item.name}>
            <header>
              <h3>{item.name}</h3>
              {item.cheapest.price > 0 ? (
                <span className="compare-card__best">
                  Mejor: {item.cheapest.supermarketName} · {formatPrice(item.cheapest.price)}
                </span>
              ) : null}
            </header>
            <div className="compare-options">
              {item.options.map((option) => {
                const best = option.price === item.cheapest.price;
                return (
                  <div className={`compare-option${best ? ' is-best' : ''}`} key={`${item.name}-${option.supermarket}`}>
                    <div className="compare-option__head">
                      <SupermarketBadge id={option.supermarket} />
                      {best ? (
                        <span className="compare-option__tag">
                          <TrendingDown size={11} /> MÁS BARATO
                        </span>
                      ) : null}
                    </div>
                    <strong>{option.productName}</strong>
                    <div className="compare-option__price">
                      {formatPrice(option.price)} <small>{option.referencePrice}</small>
                    </div>
                  </div>
                );
              })}
            </div>
          </article>
        ))}
      </div>
    </Modal>
  );
}
