import React from 'react';
import { AlertTriangle, LoaderCircle, RefreshCw, Sparkles } from 'lucide-react';

export function LoadingCard({ title = 'Thinking with Gemini AI...', subtitle = 'Analyzing your profile and structuring personalized recommendations.' }) {
  return (
    <div className="card card-hero animate-in" role="status" aria-live="polite">
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.9rem', marginBottom: '1rem' }}>
        <div className="brand-mark" aria-hidden="true">
          <LoaderCircle size={20} style={{ animation: 'spin 1s linear infinite' }} />
        </div>
        <div>
          <h2 style={{ fontSize: '1.1rem' }}>{title}</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{subtitle}</p>
        </div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
        <div className="skeleton-bar" style={{ inlineSize: '92%' }} />
        <div className="skeleton-bar" style={{ inlineSize: '76%' }} />
        <div className="skeleton-bar" style={{ inlineSize: '60%' }} />
      </div>
    </div>
  );
}

export function ErrorBanner({ error, onRetry, onLoadDemo }) {
  if (!error) return null;
  const isMissingKey = error.code === 'GEMINI_API_KEY_MISSING';

  return (
    <div className="banner banner-error animate-in" role="alert">
      <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start', flex: '1 1 280px' }}>
        <AlertTriangle size={20} style={{ color: '#fda4af', flexShrink: 0, marginTop: '2px' }} aria-hidden="true" />
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
          <strong>{isMissingKey ? 'Gemini API Key Not Configured on Server' : 'AI Generation Issue'}</strong>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>{error.message}</p>
          {isMissingKey && (
            <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
              Add <code className="mono">GEMINI_API_KEY=...</code> to your <code className="mono">.env</code> file (or
              Vercel Project Environment Variables) and restart, or explore the pre-seeded Demo Student Journey.
            </p>
          )}
        </div>
      </div>
      <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
        {onRetry && (
          <button type="button" className="btn btn-secondary btn-sm" onClick={onRetry}>
            <RefreshCw size={15} aria-hidden="true" /> Retry
          </button>
        )}
        {onLoadDemo && (
          <button type="button" className="btn btn-primary btn-sm" onClick={onLoadDemo}>
            <Sparkles size={15} aria-hidden="true" /> Load Demo Journey
          </button>
        )}
      </div>
    </div>
  );
}
