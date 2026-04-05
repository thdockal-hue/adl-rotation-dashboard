'use client';

import { RefreshCw, Clock } from 'lucide-react';
import { useState } from 'react';

interface TopBarProps {
  title:     string;
  subtitle?: string;
  updatedAt?: string;
  onRefresh?: () => Promise<void>;
}

function formatTime(iso: string | undefined): string {
  if (!iso) return '—';
  return new Date(iso).toLocaleTimeString('en-US', {
    hour:     '2-digit',
    minute:   '2-digit',
    timeZone: 'America/New_York',
  }) + ' ET';
}

function formatDate(iso: string | undefined): string {
  if (!iso) return '';
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric',
    timeZone: 'America/New_York',
  });
}

export function TopBar({ title, subtitle, updatedAt, onRefresh }: TopBarProps) {
  const [refreshing, setRefreshing] = useState(false);

  async function handleRefresh() {
    if (!onRefresh || refreshing) return;
    setRefreshing(true);
    try { await onRefresh(); } finally { setRefreshing(false); }
  }

  return (
    <header
      className="flex items-center justify-between px-6 shrink-0"
      style={{
        background:    'var(--bg-surface)',
        borderBottom:  '1px solid var(--border-subtle)',
        height:        '56px',
      }}
    >
      {/* Left: Title */}
      <div className="flex flex-col justify-center">
        <h1
          className="text-sm font-bold leading-tight tracking-tight"
          style={{ color: 'var(--text-primary)', fontFamily: 'Arial, sans-serif' }}
        >
          {title}
        </h1>
        {subtitle && (
          <p className="text-[10px] mt-0.5" style={{ color: 'var(--text-muted)' }}>
            {subtitle}
          </p>
        )}
      </div>

      {/* Right: Meta + Refresh */}
      <div className="flex items-center gap-4">
        {updatedAt && (
          <div className="flex items-center gap-1.5">
            <Clock size={11} style={{ color: 'var(--text-muted)' }} />
            <div className="flex flex-col items-end">
              <span
                className="text-[11px] font-medium"
                style={{ color: 'var(--text-secondary)', fontFamily: "'Courier New', monospace" }}
              >
                {formatTime(updatedAt)}
              </span>
              <span className="text-[9px]" style={{ color: 'var(--text-muted)' }}>
                {formatDate(updatedAt)}
              </span>
            </div>
          </div>
        )}

        {onRefresh && (
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all disabled:opacity-40"
            style={{
              border:     '1px solid var(--border-mid)',
              color:      refreshing ? 'var(--adl-accent)' : 'var(--text-secondary)',
              background: 'transparent',
            }}
            onMouseEnter={e => {
              if (!refreshing) (e.currentTarget as HTMLButtonElement).style.borderColor = 'var(--border-strong)';
            }}
            onMouseLeave={e => {
              (e.currentTarget as HTMLButtonElement).style.borderColor = 'var(--border-mid)';
            }}
          >
            <RefreshCw size={11} className={refreshing ? 'animate-spin' : ''} />
            {refreshing ? 'Refreshing…' : 'Refresh'}
          </button>
        )}
      </div>
    </header>
  );
}
