import { useEffect, useState } from 'react';
import {
  Award,
  Bell,
  Check,
  ChevronRight,
  Download,
  Info,
  Receipt,
  RotateCcw,
  Smartphone,
  Sparkles,
  Store,
  Utensils,
} from 'lucide-react';
import { useInventory } from '../store/InventoryContext';
import { SPANISH_SUPERMARKETS } from '../data/supermarkets';
import type { SupermarketId } from '../types';
import { asset } from '../utils/asset';
import { formatPrice } from '../utils/inventory';
import { PageHeader } from '../components/Badges';
import { Modal } from '../components/Modal';

export function ProfileView({
  pwa,
}: {
  pwa: {
    canInstall: boolean;
    installed: boolean;
    onInstall: () => void;
  };
}) {
  const {
    items,
    stats,
    settings,
    updateSettings,
    setPreferredSupermarket,
    simulateReceipt,
    resetDemoData,
    showToast,
  } = useInventory();
  const { canInstall, installed, onInstall } = pwa;
  const [supermarketOpen, setSupermarketOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [online, setOnline] = useState(() => navigator.onLine);

  useEffect(() => {
    const updateOnline = () => setOnline(navigator.onLine);
    window.addEventListener('online', updateOnline);
    window.addEventListener('offline', updateOnline);
    return () => {
      window.removeEventListener('online', updateOnline);
      window.removeEventListener('offline', updateOnline);
    };
  }, []);

  const currentSupermarket =
    SPANISH_SUPERMARKETS.find((entry) => entry.id === stats.preferredSupermarket) ??
    SPANISH_SUPERMARKETS[0];

  const handleExport = () => {
    const report = {
      app: 'NutriNova',
      generatedAt: new Date().toISOString(),
      stats,
      settings,
      inventory: items.map(({ id, name, category, quantity, unit, expiryDate, status, price, supermarket }) => ({
        id,
        name,
        category,
        quantity,
        unit,
        expiryDate,
        status,
        price,
        supermarket,
      })),
    };
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `nutrinova-informe-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast('📋 Informe exportado', 'Descarga JSON con inventario, ajustes e impacto ambiental.');
  };

  const handleReset = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      showToast('Restablecer demo', 'Pulsa otra vez para confirmar. Se perderá el inventario actual.', 'warning');
      return;
    }
    resetDemoData();
    setConfirmReset(false);
  };

  const selectSupermarket = (id: SupermarketId) => {
    setPreferredSupermarket(id);
    setSupermarketOpen(false);
  };

  return (
    <div className="view">
      <PageHeader
        icon={<img src={asset('images/avatar.jpg')} alt="Alex Demo" />}
        title="Alex Demo"
        subtitle="Nivel 4 · Guardián anti-desperdicio"
        side={
          <div className="profile-side">
            <span className="pill pill--pro">PRO</span>
            <span className="pill pill--streak">🔥 {stats.streakDays}d</span>
          </div>
        }
      />

      <section className="impact-card">
        <div className="impact-card__head">
          <Award size={20} />
          <h2>Tu impacto sostenible</h2>
        </div>
        <p className="impact-card__subtitle">
          Métricas de reducción de huella ecológica acumuladas con NutriNova.
        </p>
        <div className="impact-card__grid">
          <button
            className="impact-metric"
            onClick={() => showToast('Comida salvada', `${stats.savedKg} kg de alimentos aprovechados`, 'info')}
          >
            <span>🥗</span>
            <strong>{stats.savedKg} kg</strong>
            <small>Comida evitada</small>
          </button>
          <button
            className="impact-metric"
            onClick={() => showToast('Ahorro económico', `${formatPrice(stats.savedMoney)} ahorrados evitando tirar comida`, 'info')}
          >
            <span>💶</span>
            <strong>{formatPrice(stats.savedMoney)}</strong>
            <small>Ahorro estimado</small>
          </button>
          <button
            className="impact-metric"
            onClick={() => showToast('Impacto ambiental', `${stats.savedCO2} kg de CO₂ no emitidos`, 'info')}
          >
            <span>🌍</span>
            <strong>{stats.savedCO2} kg</strong>
            <small>CO₂ no emitido</small>
          </button>
        </div>
      </section>

      <section className="progress-card">
        <div className="progress-card__head">
          <strong>Camino a Nivel 5 · Master Chef Zero Waste</strong>
          <span>78%</span>
        </div>
        <div className="progress-bar">
          <span style={{ width: '78%' }} />
        </div>
        <p>Salva 3 alimentos más antes de caducar para desbloquear la insignia dorada.</p>
      </section>

      <div className="settings-grid">
        <section className="settings-card">
          <h2>Preferencias</h2>

          <button className="setting-row" onClick={() => setSupermarketOpen(true)}>
            <span className="setting-row__icon" style={{ background: currentSupermarket.bgColor }}>
              <Store size={18} style={{ color: currentSupermarket.primaryColor }} />
            </span>
            <span className="setting-row__text">
              <strong>Supermercado preferente</strong>
              <small>{currentSupermarket.name} · catálogo prioritario</small>
            </span>
            <span
              className="mini-logo"
              style={{ background: currentSupermarket.primaryColor }}
              aria-hidden="true"
            >
              {currentSupermarket.logoLetter}
            </span>
            <ChevronRight size={18} className="chevron" />
          </button>

          <div className="setting-row">
            <span className="setting-row__icon">
              <Bell size={18} />
            </span>
            <span className="setting-row__text">
              <strong>Alertas de caducidad</strong>
              <small>Avisos preventivos 2 días antes</small>
            </span>
            <label className="switch">
              <input
                type="checkbox"
                checked={settings.expiryAlerts}
                onChange={(event) => updateSettings({ expiryAlerts: event.target.checked })}
              />
              <span />
            </label>
          </div>

          <div className="setting-row">
            <span className="setting-row__icon">
              <Sparkles size={18} />
            </span>
            <span className="setting-row__text">
              <strong>Sugerencias IA proactivas</strong>
              <small>Crear menús con productos urgentes</small>
            </span>
            <label className="switch">
              <input
                type="checkbox"
                checked={settings.smartSuggestions}
                onChange={(event) => updateSettings({ smartSuggestions: event.target.checked })}
              />
              <span />
            </label>
          </div>

          <div className="setting-row">
            <span className="setting-row__icon">
              <Utensils size={18} />
            </span>
            <span className="setting-row__text">
              <strong>Preferencia de dieta</strong>
              <small>Mediterránea, fresca y equilibrada</small>
            </span>
            <ChevronRight size={18} className="chevron" />
          </div>
        </section>

        <section className="settings-card">
          <h2>Acciones rápidas</h2>

          <button className="setting-row" onClick={simulateReceipt}>
            <span className="setting-row__icon setting-row__icon--blue">
              <Receipt size={18} />
            </span>
            <span className="setting-row__text">
              <strong>Simular escaneo de ticket</strong>
              <small>Importa 4 productos de ejemplo a la nevera</small>
            </span>
            <ChevronRight size={18} className="chevron" />
          </button>

          <button className="setting-row" onClick={handleExport}>
            <span className="setting-row__icon">
              <Download size={18} />
            </span>
            <span className="setting-row__text">
              <strong>Exportar informe</strong>
              <small>Descarga inventario, ajustes y CO₂ en JSON</small>
            </span>
            <ChevronRight size={18} className="chevron" />
          </button>

          <button className="setting-row" onClick={handleReset}>
            <span className={`setting-row__icon${confirmReset ? ' setting-row__icon--danger' : ''}`}>
              <RotateCcw size={18} />
            </span>
            <span className="setting-row__text">
              <strong className={confirmReset ? 'danger-text' : undefined}>
                {confirmReset ? '¿Seguro? Pulsa de nuevo para reiniciar' : 'Restablecer demo'}
              </strong>
              <small>Vuelve al inventario inicial con productos españoles</small>
            </span>
            <ChevronRight size={18} className="chevron" />
          </button>
        </section>
      </div>

      <section className="install-card">
        <span className="install-card__icon">
          {installed ? <Check size={22} /> : <Smartphone size={22} />}
        </span>
        <div className="install-card__text">
          <strong>{installed ? 'NutriNova está instalada' : 'Lleva NutriNova en tu bolsillo'}</strong>
          <p>
            {installed
              ? 'Se abre como una app nativa y funciona sin conexión.'
              : canInstall
                ? 'Instálala desde el navegador. Funciona offline y sin tiendas de apps.'
                : 'En Chrome/Edge usa “Instalar app”; en iPhone, Compartir → “Añadir a pantalla de inicio”.'}
          </p>
        </div>
        {!installed ? (
          <button className="btn btn--primary btn--small" onClick={onInstall}>
            <Download size={15} /> Instalar
          </button>
        ) : null}
      </section>

      <p className="profile-footer">
        <Info size={14} /> NutriNova · v2.0 · PWA para España ·{' '}
        {online ? 'en línea' : 'sin conexión'}
      </p>
      <Modal
        open={supermarketOpen}
        onClose={() => setSupermarketOpen(false)}
        title="Supermercado preferente"
        subtitle="Prioriza ofertas y catálogo de tu tienda habitual"
      >
        <div className="super-select-list">
          {SPANISH_SUPERMARKETS.map((entry) => {
            const selected = stats.preferredSupermarket === entry.id;
            return (
              <button
                key={entry.id}
                className={`super-select${selected ? ' is-selected' : ''}`}
                style={selected ? { borderColor: entry.primaryColor, background: entry.bgColor } : undefined}
                onClick={() => selectSupermarket(entry.id)}
              >
                <span className="super-select__logo" style={{ background: entry.primaryColor }}>
                  {entry.logoLetter}
                </span>
                <span className="super-select__info">
                  <span>
                    <strong>{entry.name}</strong>
                    <small>{entry.established}</small>
                  </span>
                  <small>{entry.tagline}</small>
                </span>
                {selected ? (
                  <span className="check-badge" style={{ background: entry.primaryColor }}>
                    <Check size={14} />
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      </Modal>
    </div>
  );
}
