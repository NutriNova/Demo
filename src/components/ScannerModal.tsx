import { useEffect, useRef, useState } from 'react';
import { Camera, Check, ScanLine, Sparkles } from 'lucide-react';
import type { FoodCategory, SupermarketId } from '../types';
import { useInventory } from '../store/InventoryContext';
import { asset } from '../utils/asset';
import { SupermarketBadge } from './Badges';
import { Modal } from './Modal';

interface SampleProduct {
  name: string;
  category: FoodCategory;
  quantity: number;
  unit: string;
  daysUntilExpiry: number;
  barcode: string;
  supermarket: SupermarketId;
  image: string;
  price: number;
}

const SAMPLE_PRODUCTS: SampleProduct[] = [
  {
    name: 'Huevos camperos frescos Hacendado (Clase L)',
    category: 'huevos',
    quantity: 1,
    unit: 'caja 10 uds',
    daysUntilExpiry: 12,
    barcode: '8480000603014',
    supermarket: 'mercadona',
    image: 'images/eggs.jpg',
    price: 2.65,
  },
  {
    name: 'Leche entera Carrefour Bio Ecológica',
    category: 'lacteos',
    quantity: 1,
    unit: 'brik 1 L',
    daysUntilExpiry: 6,
    barcode: '3560070223452',
    supermarket: 'carrefour',
    image: 'images/milk.jpg',
    price: 1.25,
  },
  {
    name: 'Arándanos silvestres Bio Lidl',
    category: 'frutas',
    quantity: 1,
    unit: 'tarrina 250 g',
    daysUntilExpiry: 4,
    barcode: '4056489567890',
    supermarket: 'lidl',
    image: 'images/blueberries.jpg',
    price: 1.89,
  },
];

export function ScannerModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { addItem } = useInventory();
  const [scanningId, setScanningId] = useState<number | null>(null);
  const [detected, setDetected] = useState<SampleProduct | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    if (!open) {
      timers.current.forEach(clearTimeout);
      timers.current = [];
      setScanningId(null);
      setDetected(null);
    }
  }, [open]);

  useEffect(
    () => () => {
      timers.current.forEach(clearTimeout);
    },
    [],
  );

  const scan = (product: SampleProduct, index: number) => {
    if (scanningId !== null) return;
    setScanningId(index);
    setDetected(null);

    timers.current.push(
      setTimeout(() => {
        addItem({
          name: product.name,
          category: product.category,
          quantity: product.quantity,
          unit: product.unit,
          daysUntilExpiry: product.daysUntilExpiry,
          barcode: product.barcode,
          image: product.image,
          price: product.price,
          supermarket: product.supermarket,
          source: 'scanner',
        });
        setDetected(product);
        setScanningId(null);

        timers.current.push(
          setTimeout(() => {
            onClose();
          }, 650),
        );
      }, 950),
    );
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Escanear producto"
      subtitle="Lector EAN de demostración"
    >
      <div className="scanner">
        <div className={`viewfinder${scanningId !== null ? ' is-scanning' : ''}`}>
          <span className="viewfinder__corner viewfinder__corner--tl" />
          <span className="viewfinder__corner viewfinder__corner--tr" />
          <span className="viewfinder__corner viewfinder__corner--bl" />
          <span className="viewfinder__corner viewfinder__corner--br" />
          <span className="viewfinder__laser" />
          <span className="viewfinder__center">
            {detected ? <Check size={38} /> : scanningId !== null ? <ScanLine size={40} /> : <Camera size={40} />}
          </span>
          <span className="viewfinder__tip">
            {detected
              ? `¡${detected.barcode} identificado!`
              : scanningId !== null
                ? 'Decodificando código de barras…'
                : 'Elige un producto de muestra para simular el escaneo'}
          </span>
        </div>

        <p className="scanner__note">
          <Sparkles size={14} /> Demo interactiva: no se accede a la cámara. Elige un producto y se
          añadirá a tu nevera.
        </p>

        <div className="sample-list">
          {SAMPLE_PRODUCTS.map((product, index) => (
            <button
              key={product.barcode}
              className="sample-item"
              disabled={scanningId !== null}
              onClick={() => scan(product, index)}
            >
              <img src={asset(product.image)} alt="" />
              <span className="sample-item__body">
                <SupermarketBadge id={product.supermarket} />
                <strong>{product.name}</strong>
                <small>{product.barcode}</small>
              </span>
              <span className="sample-item__action">
                {scanningId === index ? <span className="spinner" /> : <ScanLine size={18} />}
              </span>
            </button>
          ))}
        </div>
      </div>
    </Modal>
  );
}
