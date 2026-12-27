'use client';

import React, { useEffect } from 'react';

function logError(kind: string, error: unknown, extra?: string) {
  const message = error instanceof Error ? error.message : String(error);
  const stack = error instanceof Error ? error.stack : undefined;
  console.error(`[IronGrid][${kind}]`, message, stack ?? '', extra ?? '');
}

export function GlobalErrorHandlers({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const onUnhandledError = (event: ErrorEvent) => {
      logError('window.onerror', event.error ?? event.message);
    };
    const onUnhandledRejection = (event: PromiseRejectionEvent) => {
      logError('unhandledrejection', event.reason);
    };
    window.addEventListener('error', onUnhandledError);
    window.addEventListener('unhandledrejection', onUnhandledRejection);
    return () => {
      window.removeEventListener('error', onUnhandledError);
      window.removeEventListener('unhandledrejection', onUnhandledRejection);
    };
  }, []);

  return <>{children}</>;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: unknown) {
    logError('error-boundary', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-black flex flex-col items-center justify-center px-6 text-center">
          <h1 className="text-xl font-bold text-white mb-2">Noe gikk galt</h1>
          <p className="text-sm text-zinc-400 mb-6 max-w-xs">
            Det oppstod en feil i appen. Planutkastet ditt er lagret og kommer tilbake.
          </p>
          <button
            onClick={() => window.location.reload()}
            className="bg-red-500 text-white px-6 py-3 rounded-xl text-sm font-bold"
          >
            Last på nytt
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
