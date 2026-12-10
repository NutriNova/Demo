import { useEffect, useState } from 'react';
import { Calendar, Plus, ShoppingBag } from 'lucide-react';
import type { SupermarketProduct } from '../types';
import { useInventory } from '../store/InventoryContext';
import { asset } from '../utils/asset';
import { formatPrice } from '../utils/inventory';
import { NutriScoreBadge, SupermarketBadge } from './Badges';
import { Modal } from './Modal';

interface AddToFridgeModalProps {
  product: SupermarketProduct | null;
  onClose: () => void;
}

const EXPIRY_OPTIONS = [
  { label: 'Urgente (2 días)', days: 2, subtitle: 'Consumo rápido' },
  { label: 'Fresco (4 días)', days: 4, subtitle: 'Pescado / carnes' },
  { label: '1 semana (7 días)', days: 7, subtitle: 'Lácteos / fruta' },
  { label: '2 semanas (14 días)', days: 14, subtitle: 'Huevos / queso' },
  { label: '1 mes (30 días)', days: 30, subtitle: 'Despensa / salsas' },
];

function defaultDays(category: SupermarketProduct['category']): number {
  if (category === 'carnes' || category === 'pescado') return 3;
  if (category === 'huevos' || category === 'lacteos') return 7;
  if (category === 'despensa') return 30;
  return 4;
}

export function AddToFridgeModal({ product, onClose }: AddToFridgeModalProps) {
  const { addItem } = useInventory();
  const [quantity, setQuantity] = useState(1);
  const [days, setDays] = useState(4);

  useEffect(() => {
    if (product) {
      setQuantity(1);
      setDays(defaultDays(product.category));
    }
  }, [product]);

  const handleConfirm = () => {
    if (!product) return;
    addItem({
      name: product.name,
      category: product.category,
      quantity,
      unit: product.packaging,
      daysUntilExpiry: days,
      price: product.offerPrice ?? product.unitPrice,
      barcode: product.barcode,
      image: product.image,
      supermarket: product.supermarket,
      nutriScore: product.nutriScore,
      origin: product.origin,
      source: product.supermarket,
    });
    onClose();
  };

  return (
    <Modal
      open={Boolean(product)}
      onClose={onClose}
      title="Añadir a Mi Nevera"
      subtitle="Elige cantidad y caducidad estimada"
      footer={
        <>
          <button className="btn btn--ghost" onClick={onClose}>
            Cancelar
          </button>
          <button className="btn btn--primary" onClick={handleConfirm}>
            <Plus size={17} /> Confirmar y guardar
          </button>
        </>
      }
    >
      {product ? (
        <div className="add-product">
          <div className="product-preview">
            <img src={asset(product.image)} alt={product.name} />
            <div>
              <div className="badge-row">
                <SupermarketBadge id={product.supermarket} />
                <NutriScoreBadge score={product.nutriScore} />
              </div>
              <strong>{product.name}</strong>
              <small>{product.packaging}</small>
              <span className="product-preview__price">
                {formatPrice(product.offerPrice ?? product.unitPrice)}
                <small> ({product.referencePrice})</small>
              </span>
            </div>
          </div>

          <div className="field">
            <span className="field__label">Cantidad comprada</span>
            <div className="stepper">
              <button aria-label="Restar cantidad" onClick={() => setQuantity((value) => Math.max(1, value - 1))}>
                −
              </button>
              <span>{quantity}</span>
              <button aria-label="Sumar cantidad" onClick={() => setQuantity((value) => value + 1)}>
                +
              </button>
            </div>
          </div>

          <div className="field">
            <span className="field__label field__label--icon">
              <Calendar size={15} /> Fecha de caducidad estimada
            </span>
            <div className="radio-list">
              {EXPIRY_OPTIONS.map((option) => (
                <button
                  key={option.days}
                  className={`radio-option${days === option.days ? ' is-selected' : ''}`}
                  onClick={() => setDays(option.days)}
                >
                  <span className="radio-option__left">
                    <span className="radio-dot">{days === option.days ? <span /> : null}</span>
                    {option.label}
                  </span>
                  <small>{option.subtitle}</small>
                </button>
              ))}
            </div>
          </div>

          <p className="hint">
            <ShoppingBag size={14} /> Guardado local en tu navegador. Nada se envía a ningún servidor.
          </p>
        </div>
      ) : null}
    </Modal>
  );
}
