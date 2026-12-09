import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { CheckCircle2, Info, X, XCircle } from 'lucide-react';

const ToastContext = createContext(null);

const styles = {
  success: { icon: CheckCircle2, ring: 'border-success/30', iconColor: 'text-success' },
  error: { icon: XCircle, ring: 'border-danger/30', iconColor: 'text-danger' },
  info: { icon: Info, ring: 'border-primary/20', iconColor: 'text-primary' },
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const dismiss = useCallback((id) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const push = useCallback(
    (message, tone = 'success') => {
      const id = Date.now() + Math.random();
      const text = typeof message === 'string' && message.trim() ? message : (tone === 'error' ? 'Something went wrong. Please try again.' : 'Done.');
      setToasts((current) => [...current, { id, message: text, tone }]);
      window.setTimeout(() => dismiss(id), 4200);
    },
    [dismiss]
  );

  const value = useMemo(() => ({ push, dismiss }), [push, dismiss]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        className="fixed bottom-5 right-4 z-[60] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2 sm:right-6"
        aria-live="polite"
        aria-atomic="false"
      >
        {toasts.map((toast) => {
          const style = styles[toast.tone] || styles.info;
          const Icon = style.icon;
          return (
            <div
              key={toast.id}
              className={`flex items-start gap-3 rounded-xl border bg-surface p-4 shadow-soft ${style.ring}`}
            >
              <Icon size={20} className={`mt-0.5 shrink-0 ${style.iconColor}`} aria-hidden="true" />
              <p className="flex-1 text-sm text-ink">{toast.message}</p>
              <button
                type="button"
                onClick={() => dismiss(toast.id)}
                className="rounded-md p-1 text-muted hover:bg-canvas hover:text-ink"
                aria-label="Dismiss notification"
              >
                <X size={16} aria-hidden="true" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast must be used inside ToastProvider');
  return context;
};
