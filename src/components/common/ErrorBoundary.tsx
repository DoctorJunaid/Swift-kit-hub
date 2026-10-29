import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RefreshCw, Home } from 'lucide-react';

export interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode | ((props: { error: Error; resetError: () => void }) => ReactNode);
  onReset?: () => void;
}

export interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
  isChunkError: boolean;
}

/**
 * Robust, production-grade ErrorBoundary for SwiftKitHub.
 * Specifically identifies and gracefully mitigates dynamic chunk loading errors
 * (e.g., after new deployments or intermittent network drops) and general runtime exceptions.
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  private static readonly CHUNK_ERROR_KEY = 'swiftkithub_chunk_reload_attempted';

  public state: ErrorBoundaryState = {
    hasError: false,
    error: null,
    errorInfo: null,
    isChunkError: false,
  };

  /**
   * Evaluates if the error stems from an asynchronous script or chunk import failure
   */
  public static isChunkLoadError(error: Error | null): boolean {
    if (!error) return false;
    const msg = (error.message || '').toLowerCase();
    const name = (error.name || '').toLowerCase();
    return (
      name.includes('chunkloaderror') ||
      msg.includes('chunk') ||
      msg.includes('dynamically imported module') ||
      msg.includes('failed to fetch dynamically imported module') ||
      msg.includes('loading chunk') ||
      msg.includes('failed to load module script') ||
      msg.includes('failed to fetch')
    );
  }

  public static getDerivedStateFromError(error: Error): Partial<ErrorBoundaryState> {
    const isChunk = ErrorBoundary.isChunkLoadError(error);
    return {
      hasError: true,
      error,
      isChunkError: isChunk,
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    console.error('[SwiftKitHub ErrorBoundary] Uncaught render exception:', error, errorInfo);
    this.setState({ errorInfo });

    // Handle chunk loading failure: Attempt automatic single refresh to fetch latest deployed assets
    if (ErrorBoundary.isChunkLoadError(error) && typeof window !== 'undefined') {
      try {
        const alreadyAttempted = sessionStorage.getItem(ErrorBoundary.CHUNK_ERROR_KEY);
        if (!alreadyAttempted) {
          sessionStorage.setItem(ErrorBoundary.CHUNK_ERROR_KEY, 'true');
          window.location.reload();
        }
      } catch {
        // Ignore sessionStorage restrictions in incognito / restricted webviews
      }
    }
  }

  public handleReset = (): void => {
    if (typeof window !== 'undefined') {
      try {
        sessionStorage.removeItem(ErrorBoundary.CHUNK_ERROR_KEY);
      } catch {
        // ignore
      }
    }
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
      isChunkError: false,
    });
    this.props.onReset?.();
  };

  public handleReload = (): void => {
    if (typeof window !== 'undefined') {
      try {
        sessionStorage.removeItem(ErrorBoundary.CHUNK_ERROR_KEY);
      } catch {
        // ignore
      }
      window.location.reload();
    }
  };

  public render(): ReactNode {
    const { hasError, error, isChunkError } = this.state;
    const { children, fallback } = this.props;

    if (!hasError) {
      return children;
    }

    if (fallback) {
      if (typeof fallback === 'function') {
        return error ? fallback({ error, resetError: this.handleReset }) : null;
      }
      return fallback;
    }

    return (
      <main
        role="alert"
        aria-live="assertive"
        className="min-h-[55vh] max-w-3xl mx-auto px-4 py-16 flex flex-col items-center justify-center text-center"
      >
        <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center mb-6 text-amber-600 shadow-sm">
          <AlertTriangle className="w-8 h-8" aria-hidden="true" />
        </div>

        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 mb-3">
          {isChunkError ? 'New Version Available' : 'Something Went Wrong'}
        </h1>

        <p className="text-slate-600 text-sm sm:text-base max-w-lg mb-8 leading-relaxed">
          {isChunkError
            ? 'SwiftKitHub was recently updated with performance improvements, or your connection was interrupted while loading this tool chunk. Please refresh to load the latest release.'
            : 'An unexpected runtime error occurred while rendering this tool. Your data in other tools remains safe and client-side.'}
        </p>

        {error && !isChunkError && (
          <div className="w-full max-w-md bg-slate-50 border border-slate-200 rounded-xl p-3 text-left text-xs font-mono text-slate-700 mb-6 overflow-x-auto select-all">
            {error.name}: {error.message}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={isChunkError ? this.handleReload : this.handleReset}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 text-white hover:bg-slate-800 text-sm font-semibold transition-all shadow-sm active:scale-95 cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            {isChunkError ? 'Refresh Application' : 'Try Again'}
          </button>

          <a
            href="/"
            onClick={() => {
              if (typeof window !== 'undefined') {
                try {
                  sessionStorage.removeItem(ErrorBoundary.CHUNK_ERROR_KEY);
                } catch {
                  // ignore
                }
              }
            }}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-700 hover:text-slate-900 hover:bg-slate-50 text-sm font-semibold transition-all shadow-sm active:scale-95"
          >
            <Home className="w-4 h-4" />
            Return to Home
          </a>
        </div>
      </main>
    );
  }
}

export default ErrorBoundary;
