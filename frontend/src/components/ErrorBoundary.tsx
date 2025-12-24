import React from 'react';
import { useI18n } from '../i18n';

interface Props {
  children: React.ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

export class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <ErrorFallback
          error={this.state.error}
          onRetry={() => this.setState({ hasError: false, error: undefined })}
        />
      );
    }

    return this.props.children;
  }
}

function ErrorFallback({ error, onRetry }: { error?: Error; onRetry: () => void }) {
  const { t } = useI18n();
  return (
    <div style={{ padding: '20px', textAlign: 'center' }} role="alert" aria-live="assertive">
      <h2>{t('errorBoundary.title')}</h2>
      <p>{t('errorBoundary.description', { message: error?.message || '' })}</p>
      <button onClick={onRetry}>{t('errorBoundary.retry')}</button>
    </div>
  );
}
