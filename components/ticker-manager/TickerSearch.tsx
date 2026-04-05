'use client';

import { useState } from 'react';
import { Plus, Loader2 } from 'lucide-react';
import { Ticker } from '@/types';
import { TICKER_GROUPS } from '@/lib/constants';

interface TickerSearchProps {
  onAdd: (ticker: Ticker) => void;
}

export function TickerSearch({ onAdd }: TickerSearchProps) {
  const [sym,     setSym]     = useState('');
  const [group,   setGroup]   = useState<Ticker['group']>('custom');
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState('');

  async function handleAdd() {
    const s = sym.trim().toUpperCase();
    if (!s) return;
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/tickers', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ sym: s, group }),
      });
      if (!res.ok) {
        const err = await res.json();
        setError(err.error ?? 'Failed to add ticker');
        return;
      }
      const ticker = await res.json() as Ticker;
      onAdd(ticker);
      setSym('');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="flex items-center gap-2 p-4 border-b"
      style={{ borderColor: 'var(--border-subtle)' }}
    >
      <input
        value={sym}
        onChange={e => { setSym(e.target.value.toUpperCase()); setError(''); }}
        onKeyDown={e => e.key === 'Enter' && handleAdd()}
        placeholder="TICKER"
        maxLength={10}
        className="w-28 px-2.5 py-1.5 rounded text-xs font-mono outline-none transition-colors"
        style={{
          background: 'var(--bg-elevated)',
          border:     '1px solid var(--border-mid)',
          color:      'var(--text-primary)',
        }}
      />

      <select
        value={group}
        onChange={e => setGroup(e.target.value as Ticker['group'])}
        className="px-2 py-1.5 rounded text-xs outline-none"
        style={{
          background: 'var(--bg-elevated)',
          border:     '1px solid var(--border-mid)',
          color:      'var(--text-secondary)',
        }}
      >
        {Object.entries(TICKER_GROUPS).map(([k, v]) => (
          <option key={k} value={k}>{v.label}</option>
        ))}
      </select>

      <button
        onClick={handleAdd}
        disabled={!sym.trim() || loading}
        className="flex items-center gap-1 px-3 py-1.5 rounded text-xs font-semibold transition-colors disabled:opacity-50"
        style={{
          background: 'var(--adl-accent)',
          color:      'var(--bg-base)',
        }}
      >
        {loading
          ? <Loader2 size={12} className="animate-spin" />
          : <Plus size={12} />
        }
        Add
      </button>

      {error && (
        <span className="text-xs" style={{ color: '#E53935' }}>{error}</span>
      )}
    </div>
  );
}
