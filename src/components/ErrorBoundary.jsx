import React from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';

/**
 * Error Boundary — catches render errors in lazy-loaded modules
 * and shows a friendly recovery UI instead of a white screen.
 */
export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: null });
  };

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="fade-in" style={{
          padding: '48px 24px',
          textAlign: 'center',
          maxWidth: 480,
          margin: '0 auto',
        }}>
          <div style={{
            width: 64, height: 64, borderRadius: '50%',
            background: '#FEE2E2', display: 'flex',
            alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 20px',
          }}>
            <AlertCircle size={32} color="#DC2626" />
          </div>
          <h3 style={{ color: '#071D41', fontSize: 18, marginBottom: 8 }}>
            Algo deu errado ao carregar este módulo
          </h3>
          <p style={{ color: '#555', fontSize: 13, lineHeight: 1.6, marginBottom: 24 }}>
            O módulo pode ter falhado ao carregar. Tente novamente ou recarregue a página.
          </p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            <button className="gov-btn gov-btn-primary" onClick={this.handleRetry}>
              <RefreshCw size={14} /> Tentar novamente
            </button>
            <button className="gov-btn gov-btn-outline" onClick={this.handleReload}>
              Recarregar página
            </button>
          </div>
          {this.state.error?.message && (
            <details style={{ marginTop: 20, textAlign: 'left' }}>
              <summary style={{ fontSize: 11, color: '#888', cursor: 'pointer' }}>
                Detalhes técnicos
              </summary>
              <pre style={{
                fontSize: 11, color: '#7F1D1D', background: '#FEF2F2',
                padding: 12, borderRadius: 8, marginTop: 8,
                overflow: 'auto', maxHeight: 120,
              }}>
                {this.state.error.message}
              </pre>
            </details>
          )}
        </div>
      );
    }

    return this.props.children;
  }
}
