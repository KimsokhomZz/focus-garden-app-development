import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RefreshCw, Home, Bug } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';

interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error;
  errorInfo?: ErrorInfo;
  errorId: string;
  retryCount: number;
}

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
  maxRetries?: number;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  private retryTimeoutId?: NodeJS.Timeout;

  constructor(props: ErrorBoundaryProps) {
    super(props);
    
    this.state = {
      hasError: false,
      errorId: this.generateErrorId(),
      retryCount: 0,
    };
  }

  static getDerivedStateFromError(error: Error): Partial<ErrorBoundaryState> {
    return {
      hasError: true,
      error,
      errorId: Date.now().toString(36) + Math.random().toString(36).substr(2),
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    const { onError } = this.props;
    
    // Log error details
    console.group('🚨 React Error Boundary');
    console.error('Error:', error);
    console.error('Error Info:', errorInfo);
    console.error('Component Stack:', errorInfo.componentStack);
    console.groupEnd();
    
    // Update state with error details
    this.setState({
      error,
      errorInfo,
    });
    
    // Call custom error handler if provided
    if (onError) {
      try {
        onError(error, errorInfo);
      } catch (handlerError) {
        console.error('Error in error handler:', handlerError);
      }
    }
    
    // Report to error tracking service in production
    if (process.env.NODE_ENV === 'production') {
      this.reportError(error, errorInfo);
    }
  }

  componentWillUnmount() {
    if (this.retryTimeoutId) {
      clearTimeout(this.retryTimeoutId);
    }
  }

  private generateErrorId = (): string => {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  };

  private reportError = (error: Error, errorInfo: ErrorInfo) => {
    // In a real app, send to error tracking service like Sentry
    const errorReport = {
      error: {
        name: error.name,
        message: error.message,
        stack: error.stack,
      },
      errorInfo: {
        componentStack: errorInfo.componentStack,
      },
      userAgent: navigator.userAgent,
      timestamp: new Date().toISOString(),
      url: window.location.href,
      userId: 'guest', // Could get from app context
    };
    
    console.log('Error report (would send to service):', errorReport);
  };

  private handleRetry = () => {
    const { maxRetries = 3 } = this.props;
    const { retryCount } = this.state;
    
    if (retryCount >= maxRetries) {
      console.warn('Maximum retry attempts reached');
      return;
    }
    
    this.setState({
      hasError: false,
      error: undefined,
      errorInfo: undefined,
      retryCount: retryCount + 1,
    });
    
    // Auto-retry with exponential backoff
    const delay = Math.min(1000 * Math.pow(2, retryCount), 10000);
    this.retryTimeoutId = setTimeout(() => {
      console.log(`Retrying after error (attempt ${retryCount + 1})`);
    }, delay);
  };

  private handleReload = () => {
    window.location.reload();
  };

  private handleGoHome = () => {
    window.location.href = '/';
  };

  private getDeveloperInfo = () => {
    const { error, errorInfo } = this.state;
    
    if (!error || process.env.NODE_ENV !== 'development') return null;
    
    return (
      <Card className="mt-4 border-orange-200 bg-orange-50 dark:border-orange-800 dark:bg-orange-950/30">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-orange-700 dark:text-orange-300">
            <Bug className="w-4 h-4" />
            Developer Information
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div>
            <h4 className="font-medium text-sm mb-1">Error:</h4>
            <pre className="text-xs bg-orange-100 dark:bg-orange-900/50 p-2 rounded overflow-auto">
              {error.message}
            </pre>
          </div>
          
          {error.stack && (
            <div>
              <h4 className="font-medium text-sm mb-1">Stack Trace:</h4>
              <pre className="text-xs bg-orange-100 dark:bg-orange-900/50 p-2 rounded overflow-auto max-h-32">
                {error.stack}
              </pre>
            </div>
          )}
          
          {errorInfo?.componentStack && (
            <div>
              <h4 className="font-medium text-sm mb-1">Component Stack:</h4>
              <pre className="text-xs bg-orange-100 dark:bg-orange-900/50 p-2 rounded overflow-auto max-h-32">
                {errorInfo.componentStack}
              </pre>
            </div>
          )}
        </CardContent>
      </Card>
    );
  };

  render() {
    const { children, fallback, maxRetries = 3 } = this.props;
    const { hasError, error, retryCount, errorId } = this.state;

    if (hasError) {
      // Use custom fallback if provided
      if (fallback) {
        return fallback;
      }

      // Default error UI
      return (
        <div className="min-h-screen bg-background flex items-center justify-center p-4">
          <div className="max-w-lg w-full space-y-6">
            <Card className="border-destructive/20">
              <CardHeader className="text-center">
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-destructive/10 flex items-center justify-center">
                  <AlertTriangle className="w-8 h-8 text-destructive" />
                </div>
                <CardTitle>Something went wrong</CardTitle>
                <CardDescription>
                  We're sorry, but Focus Garden encountered an unexpected error.
                  {retryCount > 0 && ` (Retry attempt ${retryCount}/${maxRetries})`}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-sm text-muted-foreground text-center">
                  <p>Error ID: <code className="bg-muted px-1 py-0.5 rounded text-xs">{errorId}</code></p>
                  {error && (
                    <p className="mt-1">
                      <strong>Error:</strong> {error.message}
                    </p>
                  )}
                </div>
                
                <div className="flex flex-col sm:flex-row gap-2">
                  <Button
                    onClick={this.handleRetry}
                    disabled={retryCount >= maxRetries}
                    className="flex-1"
                    variant="default"
                  >
                    <RefreshCw className="w-4 h-4 mr-2" />
                    {retryCount >= maxRetries ? 'Max retries reached' : 'Try Again'}
                  </Button>
                  
                  <Button
                    onClick={this.handleGoHome}
                    variant="outline"
                    className="flex-1"
                  >
                    <Home className="w-4 h-4 mr-2" />
                    Go Home
                  </Button>
                </div>
                
                <div className="text-center">
                  <Button
                    onClick={this.handleReload}
                    variant="ghost"
                    size="sm"
                  >
                    Reload Page
                  </Button>
                </div>
                
                {this.getDeveloperInfo()}
              </CardContent>
            </Card>
            
            <Card className="border-muted">
              <CardContent className="pt-6">
                <h3 className="font-medium mb-2">What you can do:</h3>
                <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
                  <li>Try refreshing the page</li>
                  <li>Clear your browser cache and cookies</li>
                  <li>Make sure you have a stable internet connection</li>
                  <li>Try accessing Focus Garden in an incognito/private window</li>
                  <li>Contact support if the problem persists</li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      );
    }

    return children;
  }
}

// Convenience HOC for wrapping components
export function withErrorBoundary<P extends object>(
  Component: React.ComponentType<P>,
  errorBoundaryProps?: Partial<ErrorBoundaryProps>
) {
  const WrappedComponent = (props: P) => (
    <ErrorBoundary {...errorBoundaryProps}>
      <Component {...props} />
    </ErrorBoundary>
  );
  
  WrappedComponent.displayName = `withErrorBoundary(${Component.displayName || Component.name || 'Component'})`;
  
  return WrappedComponent;
}

// Hook for error reporting from functional components
export function useErrorHandler() {
  const reportError = (error: Error, context?: string) => {
    console.error('Manual error report:', { error, context });
    
    // In production, send to error tracking service
    if (process.env.NODE_ENV === 'production') {
      // Report error
    }
  };
  
  return { reportError };
}