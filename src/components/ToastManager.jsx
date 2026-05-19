import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

const ICONS = {
  success: CheckCircle2,
  error: AlertCircle,
  info: Info,
};

const COLORS = {
  success: { bg: '#F0FDF4', border: '#BBF7D0', fg: '#166534' },
  error: { bg: '#FEF2F2', border: '#FECACA', fg: '#991B1B' },
  info: { bg: '#EFF6FF', border: '#BFDBFE', fg: '#1E40AF' },
};

let toastIdCounter = 0;
let externalAddToast = null;

/**
 * Show a toast from anywhere in the app (no context needed).
 * @param {'success'|'error'|'info'} type
 * @param {string} message
 * @param {number} [duration=4000] ms
 */
export function showToast(type, message, duration = 4000) {
  externalAddToast?.({ type, message, duration });
}

export default function ToastManager() {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback(({ type, message, duration = 4000 }) => {
    const id = ++toastIdCounter;
    setToasts(prev => [...prev, { id, type, message }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, duration);
  }, []);

  // Register external accessor
  useEffect(() => {
    externalAddToast = addToast;
    return () => { externalAddToast = null; };
  }, [addToast]);

  const dismiss = (id) => setToasts(prev => prev.filter(t => t.id !== id));

  if (toasts.length === 0) return null;

  return (
    <div className="toast-container" aria-live="polite">
      {toasts.map(toast => {
        const Icon = ICONS[toast.type] || Info;
        const color = COLORS[toast.type] || COLORS.info;
        return (
          <div
            key={toast.id}
            className="toast-item"
            style={{
              background: color.bg,
              borderColor: color.border,
              color: color.fg,
            }}
          >
            <Icon size={18} />
            <span className="toast-message">{toast.message}</span>
            <button
              type="button"
              className="toast-close"
              onClick={() => dismiss(toast.id)}
              aria-label="Fechar"
            >
              <X size={14} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
