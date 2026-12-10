import { useEffect, useState } from 'react';
import {
  ChefHat,
  Download,
  Refrigerator,
  Store,
  User,
  Wifi,
} from 'lucide-react';
import type { TabId } from './types';
import { InventoryProvider, useInventory } from './store/InventoryContext';
import { usePwaInstall } from './hooks/usePwaInstall';
import { asset } from './utils/asset';
import { Toast } from './components/Toast';
import { FridgeView } from './views/FridgeView';
import { SupermarketsView } from './views/SupermarketsView';
import { RecipesView } from './views/RecipesView';
import { ProfileView } from './views/ProfileView';

const TABS = [
  { id: 'fridge', label: 'Mi Nevera', short: 'Nevera', icon: Refrigerator },
  { id: 'supermarkets', label: 'Súpers España', short: 'Súpers', icon: Store },
  { id: 'recipes', label: 'Recetas IA', short: 'Recetas', icon: ChefHat },
  { id: 'profile', label: 'Perfil', short: 'Perfil', icon: User },
] as const;

function tabFromHash(): TabId {
  const hash = window.location.hash.replace(/^#\/?/, '');
  return TABS.some((tab) => tab.id === hash) ? (hash as TabId) : 'fridge';
}

function AppShell() {
  const { expiringCount, stats, toast, clearToast, showToast } = useInventory();
  const { canInstall, installed, install } = usePwaInstall();
  const [tab, setTab] = useState<TabId>(tabFromHash);

  useEffect(() => {
    const handleHash = () => setTab(tabFromHash());
    window.addEventListener('hashchange', handleHash);
    return () => window.removeEventListener('hashchange', handleHash);
  }, []);

  const navigate = (next: TabId) => {
    if (window.location.hash !== `#${next}`) window.location.hash = next;
    setTab(next);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleInstall = async () => {
    const result = await install();
    if (result === 'accepted') {
      showToast('Instalando NutriNova', 'La app aparecerá en tu pantalla de inicio.');
    } else if (result === 'unavailable') {
      showToast(
        'Instalar NutriNova',
        'Usa el menú del navegador → “Instalar app” o “Añadir a pantalla de inicio”.',
        'info',
      );
    }
  };

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="sidebar__brand">
          <img src={asset('favicon.svg')} alt="" className="brand-mark" />
          <div>
            <strong>NutriNova</strong>
            <span>Nevera inteligente</span>
          </div>
        </div>

        <nav className="side-nav" aria-label="Navegación principal">
          {TABS.map((entry) => {
            const Icon = entry.icon;
            const active = tab === entry.id;
            return (
              <button
                key={entry.id}
                className={`side-nav__item${active ? ' is-active' : ''}`}
                aria-current={active ? 'page' : undefined}
                onClick={() => navigate(entry.id)}
              >
                <span className="side-nav__icon">
                  <Icon size={20} />
                  {entry.id === 'fridge' && expiringCount > 0 ? (
                    <span className="nav-badge">{expiringCount}</span>
                  ) : null}
                </span>
                {entry.label}
              </button>
            );
          })}
        </nav>

        <div className="sidebar__impact">
          <span className="eyebrow">Tu impacto este mes</span>
          <strong>{stats.savedKg} kg salvados</strong>
          <div className="mini-progress">
            <span style={{ width: `${Math.min(100, (stats.savedKg / 10) * 100)}%` }} />
          </div>
          <small>
            {stats.savedMoney.toFixed(2).replace('.', ',')} € ahorrados · {stats.savedCO2} kg CO₂
          </small>
        </div>

        <div className="sidebar__footer">
          {canInstall && !installed ? (
            <button className="btn btn--outline btn--block btn--small" onClick={handleInstall}>
              <Download size={15} /> Instalar app
            </button>
          ) : (
            <span className="offline-pill">
              <Wifi size={13} /> Funciona offline
            </span>
          )}
          <small>v2.0 · PWA para España</small>
        </div>
      </aside>

      <div className="main">
        <header className="mobile-topbar">
          <div className="mobile-topbar__brand">
            <img src={asset('favicon.svg')} alt="" />
            <div>
              <strong>NutriNova</strong>
              <span>Nevera inteligente</span>
            </div>
          </div>
          <div className="mobile-topbar__side">
            {canInstall && !installed ? (
              <button className="icon-btn" aria-label="Instalar aplicación" onClick={handleInstall}>
                <Download size={18} />
              </button>
            ) : (
              <span className="offline-pill offline-pill--compact">
                <Wifi size={13} />
              </span>
            )}
          </div>
        </header>

        <main className="main__content" id="main-content">
          {tab === 'fridge' ? <FridgeView onNavigate={navigate} /> : null}
          {tab === 'supermarkets' ? <SupermarketsView /> : null}
          {tab === 'recipes' ? <RecipesView /> : null}
          {tab === 'profile' ? (
            <ProfileView
              pwa={{ canInstall, installed, onInstall: handleInstall }}
            />
          ) : null}
        </main>

        <nav className="bottom-nav" aria-label="Navegación principal">
          {TABS.map((entry) => {
            const Icon = entry.icon;
            const active = tab === entry.id;
            return (
              <button
                key={entry.id}
                className={`bottom-nav__item${active ? ' is-active' : ''}`}
                aria-current={active ? 'page' : undefined}
                onClick={() => navigate(entry.id)}
              >
                <span className="bottom-nav__icon">
                  <Icon size={21} />
                  {entry.id === 'fridge' && expiringCount > 0 ? (
                    <span className="nav-badge">{expiringCount}</span>
                  ) : null}
                </span>
                <span>{entry.short}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <Toast toast={toast} onClose={clearToast} />
    </div>
  );
}

export default function App() {
  return (
    <InventoryProvider>
      <AppShell />
    </InventoryProvider>
  );
}
