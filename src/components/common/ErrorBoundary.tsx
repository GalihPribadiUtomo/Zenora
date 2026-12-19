import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error?.message || 'Terjadi gangguan saat memuat halaman.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[55vh] flex items-center justify-center p-6">
          <div className="max-w-md w-full p-6 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] shadow-[var(--card-shadow)] text-center space-y-4">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-[var(--warning-bg)] text-[var(--warning)] flex items-center justify-center">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h2 className="text-base font-black text-[var(--text-primary)] font-['Manrope']">
                Gagal Memuat Modul
              </h2>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                {this.state.errorMessage}
              </p>
            </div>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2 rounded-full bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-[var(--primary-foreground)] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Muat Ulang Halaman</span>
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
