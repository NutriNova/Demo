import { useState, type FormEvent } from 'react';
import { Calendar, Plus, Tag } from 'lucide-react';
import type { FoodCategory, SupermarketId } from '../types';
import { SPANISH_SUPERMARKETS } from '../data/supermarkets';
import { useInventory } from '../store/InventoryContext';
import { Modal } from './Modal';

interface AddManualModalProps {
  open: boolean;
  onClose: () => void;
}

const CATEGORIES: { label: string; value: FoodCategory; emoji: string }[] = [
  { label: 'Carnes', value: 'carnes', emoji: '🥩' },
  { label: 'Lácteos', value: 'lacteos', emoji: '🥛' },
  { label: 'Verduras', value: 'verduras', emoji: '🥦' },
  { label: 'Frutas', value: 'frutas', emoji: '🍎' },
  { label: 'Pescado', value: 'pescado', emoji: '🐟' },
  { label: 'Huevos', value: 'huevos', emoji: '🥚' },
  { label: 'Despensa', value: 'despensa', emoji: '🥫' },
  { label: 'Panadería', value: 'panaderia', emoji: '🥖' },
  { label: 'Bebidas', value: 'bebidas', emoji: '🧃' },
  { label: 'Otros', value: 'otros', emoji: '📦' },
];

const EXPIRY_PRESETS = [
  { label: 'Mañana', days: 1 },
  { label: '3 días', days: 3 },
  { label: '5 días', days: 5 },
  { label: '1 semana', days: 7 },
  { label: '2 semanas', days: 14 },
  { label: '1 mes', days: 30 },
];

const UNITS = ['uds', 'kg', 'g', 'pack', 'botella', 'bandeja'];

export function AddManualModal({ open, onClose }: AddManualModalProps) {
  const { addItem } = useInventory();
  const [name, setName] = useState('');
  const [category, setCategory] = useState<FoodCategory>('verduras');
  const [quantity, setQuantity] = useState(1);
  const [unit, setUnit] = useState('uds');
  const [days, setDays] = useState(3);
  const [supermarket, setSupermarket] = useState<SupermarketId>('mercadona');
  const [error, setError] = useState('');

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!name.trim()) {
      setError('Escribe el nombre del alimento.');
      return;
    }
    addItem({
      name: name.trim(),
      category,
      quantity,
      unit,
      daysUntilExpiry: days,
      supermarket,
      source: 'manual',
    });
    setName('');
    setCategory('verduras');
    setQuantity(1);
    setUnit('uds');
    setDays(3);
    setError('');
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Añadir a Mi Nevera"
      subtitle="Registro manual de un alimento"
      footer={
        <>
          <button className="btn btn--ghost" type="button" onClick={onClose}>
            Cancelar
          </button>
          <button className="btn btn--primary" type="submit" form="manual-add-form">
            <Plus size={17} /> Guardar en nevera
          </button>
        </>
      }
    >
      <form id="manual-add-form" className="form" onSubmit={handleSubmit}>
        <label className="field">
          <span className="field__label">Nombre del alimento *</span>
          <span className={`input${error ? ' input--error' : ''}`}>
            <Tag size={17} />
            <input
              value={name}
              autoFocus
              placeholder="Ej. pechuga de pollo, yogur, queso curado…"
              onChange={(event) => {
                setName(event.target.value);
                if (error) setError('');
              }}
            />
          </span>
          {error ? <span className="field__error">{error}</span> : null}
        </label>

        <div className="field">
          <span className="field__label">Supermercado</span>
          <div className="chip-row">
            {SPANISH_SUPERMARKETS.map((entry) => (
              <button
                type="button"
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

        <div className="field">
          <span className="field__label">Categoría</span>
          <div className="category-grid">
            {CATEGORIES.map((entry) => (
              <button
                type="button"
                key={entry.value}
                className={`category-option${category === entry.value ? ' is-selected' : ''}`}
                onClick={() => setCategory(entry.value)}
              >
                <span>{entry.emoji}</span>
                {entry.label}
              </button>
            ))}
          </div>
        </div>

        <div className="field">
          <span className="field__label">Cantidad y formato</span>
          <div className="inline-controls">
            <div className="stepper">
              <button
                type="button"
                aria-label="Restar cantidad"
                onClick={() => setQuantity((value) => Math.max(1, value - 1))}
              >
                −
              </button>
              <span>{quantity}</span>
              <button type="button" aria-label="Sumar cantidad" onClick={() => setQuantity((value) => value + 1)}>
                +
              </button>
            </div>
            <div className="chip-row">
              {UNITS.map((entry) => (
                <button
                  type="button"
                  key={entry}
                  className={`chip${unit === entry ? ' is-selected' : ''}`}
                  onClick={() => setUnit(entry)}
                >
                  {entry}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="field">
          <span className="field__label field__label--icon">
            <Calendar size={15} /> Caducidad estimada: {days} {days === 1 ? 'día' : 'días'}
          </span>
          <div className="chip-row">
            {EXPIRY_PRESETS.map((preset) => (
              <button
                type="button"
                key={preset.days}
                className={`chip${days === preset.days ? ' is-selected' : ''}${
                  preset.days <= 2 && days !== preset.days ? ' chip--danger' : ''
                }`}
                onClick={() => setDays(preset.days)}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>
      </form>
    </Modal>
  );
}
