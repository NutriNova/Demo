import type { ReactNode } from 'react';
import { AlertTriangle, Clock } from 'lucide-react';
import type { ExpiryStatus, NutriScoreGrade, SupermarketId } from '../types';
import { SPANISH_SUPERMARKETS } from '../data/supermarkets';

const NUTRI_COLORS: Record<NutriScoreGrade, { bg: string; text: string }> = {
  A: { bg: '#038141', text: '#FFFFFF' },
  B: { bg: '#85BB2F', text: '#FFFFFF' },
  C: { bg: '#FECB02', text: '#1E293B' },
  D: { bg: '#EE8100', text: '#FFFFFF' },
  E: { bg: '#E63E11', text: '#FFFFFF' },
};

export function SupermarketBadge({ id }: { id?: SupermarketId }) {
  if (!id) return null;
  const supermarket =
    SPANISH_SUPERMARKETS.find((entry) => entry.id === id) ?? SPANISH_SUPERMARKETS[0];

  return (
    <span
      className="badge badge--supermarket"
      style={{
        background: supermarket.bgColor,
        borderColor: supermarket.borderColor,
        color: supermarket.textColor,
      }}
    >
      <span className="badge__logo" style={{ background: supermarket.primaryColor }}>
        {supermarket.logoLetter}
      </span>
      {supermarket.shortName}
    </span>
  );
}

export function NutriScoreBadge({ score }: { score?: NutriScoreGrade }) {
  if (!score) return null;
  const colors = NUTRI_COLORS[score];
  return (
    <span className="badge badge--nutri" title={`Nutri-Score ${score}`}>
      <span className="badge__nutri-label">NUTRI-SCORE</span>
      <span
        className="badge__nutri-grade"
        style={{ background: colors.bg, color: colors.text }}
      >
        {score}
      </span>
    </span>
  );
}

export function ExpiryBadge({
  daysLeft,
  status,
}: {
  daysLeft: number;
  status: ExpiryStatus;
}) {
  const Icon = status === 'urgent' ? AlertTriangle : Clock;
  const label =
    daysLeft <= 0
      ? '¡Caduca hoy!'
      : daysLeft === 1
        ? '¡Caduca mañana!'
        : `Caduca en ${daysLeft} días`;

  return (
    <span className={`expiry expiry--${status}${status === 'urgent' ? ' expiry--pulse' : ''}`}>
      <Icon size={12} />
      {label}
    </span>
  );
}

export function PageHeader({
  icon,
  title,
  subtitle,
  side,
}: {
  icon: ReactNode;
  title: string;
  subtitle: string;
  side?: ReactNode;
}) {
  return (
    <header className="page-header">
      <div className="page-header__brand">
        <span className="page-header__icon">{icon}</span>
        <div>
          <h1>{title}</h1>
          <p>{subtitle}</p>
        </div>
      </div>
      {side ? <div className="page-header__side">{side}</div> : null}
    </header>
  );
}
