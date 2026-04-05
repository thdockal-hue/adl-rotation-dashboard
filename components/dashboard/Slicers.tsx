'use client';

import { X } from 'lucide-react';
import { TICKER_GROUPS } from '@/lib/constants';

interface SlicersProps {
  activeGroups:  Set<string>;
  onToggleGroup: (g: string) => void;
  onClearAll:    () => void;
  totalVisible:  number;
  totalAll:      number;
}

const GROUP_ORDER = ['sector', 'thematic', 'metal', 'miner', 'broad', 'macro', 'custom'];

export function Slicers({ activeGroups, onToggleGroup, onClearAll, totalVisible, totalAll }: SlicersProps) {
  const isFiltered = activeGroups.size > 0;

  return (
    <div
      className="flex items-center gap-3 px-5 py-2.5 flex-wrap"
      style={{ borderBottom: '1px solid var(--border-subtle)', background: 'var(--bg-surface)' }}
    >
      {/* Label */}
      <span
        className="text-[10px] font-bold uppercase tracking-widest shrink-0"
        style={{ color: 'var(--text-muted)' }}
      >
        Group
      </span>

      {/* Group pills */}
      <div className="flex items-center gap-1.5 flex-wrap">
        {GROUP_ORDER.map(g => {
          const meta     = TICKER_GROUPS[g];
          if (!meta) return null;
          const selected = activeGroups.has(g);
          return (
            <button
              key={g}
              onClick={() => onToggleGroup(g)}
              className="filter-pill"
              style={selected ? {
                background:   meta.color,
                borderColor:  meta.color,
                color:        '#fff',
              } : {
                borderColor: `${meta.color}55`,
                color:       meta.color,
              }}
            >
              {meta.label}
            </button>
          );
        })}
      </div>

      {/* Spacer */}
      <div className="flex-1" />

      {/* Result count */}
      <span
        className="text-[10px] shrink-0"
        style={{ color: 'var(--text-muted)', fontFamily: "'Courier New', monospace" }}
      >
        {totalVisible}/{totalAll}
      </span>

      {/* Clear */}
      {isFiltered && (
        <button
          onClick={onClearAll}
          className="flex items-center gap-1 text-[10px] font-medium shrink-0 transition-colors"
          style={{ color: 'var(--text-secondary)' }}
          onMouseEnter={e => (e.currentTarget.style.color = 'var(--text-primary)')}
          onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-secondary)')}
        >
          <X size={10} />
          Clear
        </button>
      )}
    </div>
  );
}
