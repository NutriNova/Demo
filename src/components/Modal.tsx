import { useEffect, type ReactNode } from 'react';
import { X } from 'lucide-react';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
  size?: 'default' | 'wide' | 'tall';
  bare?: boolean;
}

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
  size = 'default',
  bare = false,
}: ModalProps) {
  useEffect(() => {
    if (!open) return;

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', handleKey);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="modal-layer">
      <button className="modal-scrim" aria-label="Cerrar" onClick={onClose} />
      <section
        className={`modal-panel modal-panel--${size}${bare ? ' modal-panel--bare' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label={title ?? 'Ventana'}
      >
        {bare ? (
          <button className="modal-close modal-close--floating" aria-label="Cerrar" onClick={onClose}>
            <X size={20} />
          </button>
        ) : (
          <header className="modal-head">
            <div className="modal-head__text">
              <h2>{title}</h2>
              {subtitle ? <p>{subtitle}</p> : null}
            </div>
            <button className="modal-close" aria-label="Cerrar" onClick={onClose}>
              <X size={20} />
            </button>
          </header>
        )}

        <div className={`modal-body${bare ? ' modal-body--flush' : ''}`}>{children}</div>
        {footer ? <footer className="modal-footer">{footer}</footer> : null}
      </section>
    </div>
  );
}
