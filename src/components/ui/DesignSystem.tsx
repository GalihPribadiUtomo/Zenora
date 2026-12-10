import React from 'react';
import { AlertCircle, Inbox, RefreshCw } from 'lucide-react';

interface ZCardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'elevated' | 'interactive';
}

export const ZCard: React.FC<ZCardProps> = ({
  variant = 'default',
  className = '',
  children,
  ...rest
}) => {
  const base =
    variant === 'elevated'
      ? 'bg-[var(--bg-elevated)] border border-[var(--border)] shadow-[var(--card-shadow)]'
      : variant === 'interactive'
      ? 'bg-[var(--bg-card)] border border-[var(--border)] shadow-[var(--card-shadow)] hover:border-[var(--primary)] hover:shadow-[var(--card-hover-shadow)] transition-all'
      : 'bg-[var(--bg-card)] border border-[var(--border)] shadow-[var(--card-shadow)]';

  return (
    <div className={`rounded-2xl ${base} ${className}`} {...rest}>
      {children}
    </div>
  );
};

interface ZButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'sm' | 'md';
}

export const ZButton: React.FC<ZButtonProps> = ({
  variant = 'primary',
  size = 'md',
  className = '',
  children,
  ...rest
}) => {
  const sizes = size === 'sm' ? 'px-3 py-1.5 text-xs' : 'px-4 py-2.5 text-xs sm:text-sm';
  const variants: Record<NonNullable<ZButtonProps['variant']>, string> = {
    primary: 'bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white shadow-sm',
    secondary: 'bg-[var(--bg-surface)] hover:bg-[var(--surface-secondary)] text-[var(--text-primary)] border border-[var(--border)]',
    ghost: 'bg-transparent hover:bg-[var(--surface-secondary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]',
  };
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-xl font-bold transition-colors cursor-pointer disabled:opacity-50 ${sizes} ${variants[variant]} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
};

interface ZBadgeProps {
  variant?: 'primary' | 'violet' | 'success' | 'warning' | 'destructive' | 'muted';
  children: React.ReactNode;
  className?: string;
}

export const ZBadge: React.FC<ZBadgeProps> = ({
  variant = 'primary',
  children,
  className = '',
}) => {
  const styles: Record<NonNullable<ZBadgeProps['variant']>, string> = {
    primary: 'bg-[var(--accent-soft)] text-[var(--primary)] border-[var(--border)]',
    violet: 'bg-[var(--accent-violet-soft)] text-[var(--accent-violet)] border-[var(--border)]',
    success: 'bg-[var(--success-bg)] text-[var(--success)] border-[var(--success-border)]',
    warning: 'bg-[var(--warning-bg)] text-[var(--warning)] border-[var(--border)]',
    destructive: 'bg-[var(--destructive-bg)] text-[var(--destructive)] border-[var(--destructive-border)]',
    muted: 'bg-[var(--bg-elevated)] text-[var(--text-muted)] border-[var(--border)]',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-bold tracking-wide ${styles[variant]} ${className}`}
    >
      {children}
    </span>
  );
};

export const ZEmptyState: React.FC<{
  title: string;
  description: string;
  action?: React.ReactNode;
}> = ({ title, description, action }) => (
  <div className="p-8 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] text-center space-y-3 shadow-[var(--card-shadow)]">
    <div className="mx-auto w-12 h-12 rounded-2xl bg-[var(--accent-soft)] text-[var(--primary)] flex items-center justify-center">
      <Inbox className="w-6 h-6" />
    </div>
    <h3 className="text-base font-black text-[var(--text-primary)] font-['Manrope']">{title}</h3>
    <p className="text-xs sm:text-sm text-[var(--text-secondary)] max-w-md mx-auto">{description}</p>
    {action && <div className="pt-1">{action}</div>}
  </div>
);

export const ZLoadingState: React.FC<{ label?: string }> = ({
  label = 'Memuat materi pembelajaran...',
}) => (
  <div className="min-h-[40vh] flex flex-col items-center justify-center gap-3 p-6 text-center">
    <div className="w-10 h-10 rounded-2xl bg-[var(--accent-soft)] text-[var(--primary)] flex items-center justify-center">
      <RefreshCw className="w-5 h-5 animate-spin" />
    </div>
    <p className="text-xs sm:text-sm font-bold text-[var(--text-secondary)]">{label}</p>
  </div>
);

export const ZErrorState: React.FC<{
  message: string;
  onRetry?: () => void;
}> = ({ message, onRetry }) => (
  <div className="p-6 rounded-2xl bg-[var(--destructive-bg)] border border-[var(--destructive-border)] text-center space-y-3">
    <AlertCircle className="w-7 h-7 text-[var(--destructive)] mx-auto" />
    <p className="text-xs sm:text-sm font-bold text-[var(--destructive)]">{message}</p>
    {onRetry && (
      <button
        type="button"
        onClick={onRetry}
        className="px-4 py-2 rounded-xl bg-[var(--bg-card)] border border-[var(--border)] text-xs font-bold text-[var(--text-primary)] hover:border-[var(--primary)] cursor-pointer"
      >
        Coba Lagi
      </button>
    )}
  </div>
);
