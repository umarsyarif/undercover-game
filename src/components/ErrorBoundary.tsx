import React, { Component, ErrorInfo, ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { clearSavedGame } from '../services/savedGame';
import { Mascot } from './Mascot';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
}

interface State {
  hasError: boolean;
  error?: Error;
  errorInfo?: ErrorInfo;
}

/**
 * Error boundary component to catch and handle React errors gracefully
 * Provides a user-friendly error UI and recovery options
 */
export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): State {
    // Update state so the next render will show the fallback UI
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    // Log error details
    console.error('ErrorBoundary caught an error:', error, errorInfo);
    
    // Update state with error info
    this.setState({ error, errorInfo });
    
    // Call optional error handler
    if (this.props.onError) {
      this.props.onError(error, errorInfo);
    }
  }

  handleRetry = () => {
    // The app starts anew from the last saved step of the game.
    this.setState({ hasError: false, error: undefined, errorInfo: undefined });
  };

  handleStartOver = () => {
    // The saved game may be what breaks, and would break every reload too.
    clearSavedGame();
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      // Custom fallback UI
      if (this.props.fallback) {
        return this.props.fallback;
      }

      // Default error UI
      return (
        <div className="mx-auto flex min-h-dvh w-full max-w-[560px] flex-col justify-center gap-5 px-5 py-8">
          <div className="flex flex-col items-center gap-5 rounded-2xl border-3 border-ink bg-paper px-5 py-10 text-center">
            <Mascot playerId={2} mood="out" className="h-28 w-28" />
            <h1 className="font-display text-4xl font-extrabold leading-tight tracking-tight">Ada yang rusak</h1>
            <p className="font-medium text-ink-muted">Coba lagi dulu. Kalau masih rusak, mulai dari awal. Permainan ini akan hilang.</p>
            {/* Error details in development */}
            {process.env.NODE_ENV === 'development' && this.state.error && (
              <details className="w-full overflow-x-auto rounded-xl bg-stone p-4 text-left text-sm">
                <summary className="cursor-pointer font-bold">
                  Error Details (Development)
                </summary>
                <div className="space-y-2">
                  <div>
                    <strong>Error:</strong> {this.state.error.message}
                  </div>
                  <div>
                    <strong>Stack:</strong>
                    <pre className="whitespace-pre-wrap text-xs mt-1 p-2 rounded bg-paper">
                      {this.state.error.stack}
                    </pre>
                  </div>
                  {this.state.errorInfo && (
                    <div>
                      <strong>Component Stack:</strong>
                      <pre className="whitespace-pre-wrap text-xs mt-1 p-2 rounded bg-paper">
                        {this.state.errorInfo.componentStack}
                      </pre>
                    </div>
                  )}
                </div>
              </details>
            )}
            
          </div>
          <Button onClick={this.handleRetry}>Coba lagi</Button>
          <Button onClick={this.handleStartOver} variant="outline">
            Mulai dari awal
          </Button>
        </div>
      );
    }

    return this.props.children;
  }
}

/**
 * Hook version of error boundary for functional components
 * Note: This is a simplified version - full error boundaries require class components
 */
export const useErrorHandler = () => {
  const handleError = (error: Error, errorInfo?: ErrorInfo) => {
    console.error('Error caught by error handler:', error, errorInfo);
    
    // In a real app, you might want to send this to an error reporting service
    // Example: Sentry.captureException(error, { extra: errorInfo });
  };

  return handleError;
};

export default ErrorBoundary;