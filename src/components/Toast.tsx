import { AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
import type { ToastData } from '../types';

interface ToastProps {
  toast: ToastData | null;
  onClose: () => void;
}

const ICONS = {
  success: CheckCircle2,
  info: Info,
  warning: AlertTriangle,
};

export function Toast({ toast, onClose }: ToastProps) {
  if (!toast) return null;
  const Icon = ICONS[toast.type];

  return (
    <div className="toast-stack" aria-live="polite" aria-atomic="true">
      <div key={toast.id} className={`toast toast--${toast.type}`} role="status">
        <span className="toast__icon">
          <Icon size={21} />
        </span>
        <div className="toast__text">
          <strong>{toast.title}</strong>
          {toast.subtitle ? <span>{toast.subtitle}</span> : null}
        </div>
        <button className="toast__close" aria-label="Cerrar aviso" onClick={onClose}>
          <X size={16} />
        </button>
      </div>
    </div>
  );
}
