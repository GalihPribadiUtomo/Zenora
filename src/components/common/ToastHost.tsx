import React, { useEffect, useState } from 'react';
import { CheckCircle2, Info, AlertTriangle, X } from 'lucide-react';
import { TOAST_EVENT, ToastPayload } from '../../utils/toastService';

export const ToastHost: React.FC = () => {
  const [toasts, setToasts] = useState<ToastPayload[]>([]);

  useEffect(() => {
    const onToast = (e: Event) => {
      const detail = (e as CustomEvent<ToastPayload>).detail;
      if (!detail) return;
      setToasts((prev) => [...prev.slice(-2), detail]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== detail.id));
      }, 2800);
    };
    window.addEventListener(TOAST_EVENT, onToast);
    return () => window.removeEventListener(TOAST_EVENT, onToast);
  }, []);

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-xs w-full pointer-events-none px-2 sm:px-0"
      role="status"
      aria-live="polite"
    >
      {toasts.map((t) => {
        const Icon =
          t.tone === 'warning' ? AlertTriangle : t.tone === 'info' ? Info : CheckCircle2;
        const iconColor =
          t.tone === 'warning'
            ? 'text-[var(--warning)]'
            : t.tone === 'info'
            ? 'text-[var(--accent)]'
            : 'text-[var(--success)]';
        return (
          <div
            key={t.id}
            className="pointer-events-auto flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl bg-[var(--bg-card)] border border-[var(--border)] shadow-[var(--card-hover-shadow)] text-xs font-semibold text-[var(--text-primary)] animate-slide-in"
          >
            <span className="flex items-center gap-2 min-w-0">
              <Icon className={`w-4 h-4 shrink-0 ${iconColor}`} />
              <span className="truncate">{t.message}</span>
            </span>
            <button
              type="button"
              onClick={() => setToasts((prev) => prev.filter((item) => item.id !== t.id))}
              className="p-0.5 rounded text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer shrink-0"
              aria-label="Tutup notifikasi"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
