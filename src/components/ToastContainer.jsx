import React from 'react';
import { CheckCircle2, XCircle, AlertTriangle, Info, X } from 'lucide-react';

export default function ToastContainer({ toasts = [], onDismiss }) {
  if (!toasts || toasts.length === 0) return null;

  return (
    <div className="toast-container" aria-live="polite" aria-atomic="true">
      {toasts.map((toast) => {
        const type = toast.type || 'info';

        const iconMap = {
          success: <CheckCircle2 size={18} style={{ color: 'var(--color-success)' }} />,
          error: <XCircle size={18} style={{ color: 'var(--color-danger)' }} />,
          warning: <AlertTriangle size={18} style={{ color: 'var(--color-warning)' }} />,
          info: <Info size={18} style={{ color: 'var(--color-info)' }} />
        };

        return (
          <div key={toast.id} className={`toast-item toast-${type}`}>
            <div style={{ flexShrink: 0, marginTop: '1px' }}>
              {iconMap[type] || iconMap.info}
            </div>

            <div style={{ flex: 1, minWidth: 0 }}>
              {toast.title && (
                <h5 style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--text-main)', marginBottom: '2px' }}>
                  {toast.title}
                </h5>
              )}
              <p style={{ fontSize: '0.8rem', color: 'var(--text-medium)', margin: 0 }}>
                {toast.message}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Fechar notificação"
              style={{
                background: 'transparent',
                border: 'none',
                color: 'var(--text-light)',
                cursor: 'pointer',
                padding: '2px',
                display: 'flex'
              }}
            >
              <X size={15} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
