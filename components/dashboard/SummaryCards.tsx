'use client';

import { SymbolSnapshot, QuadrantId } from '@/types';
import { QUAD_COLORS, QUAD_LABELS } from '@/lib/constants';

interface SummaryCardsProps {
  snapshots:      SymbolSnapshot[];
  activeSignals:  Set<QuadrantId>;
  onToggleSignal: (q: QuadrantId) => void;
}

const QUADS: QuadrantId[] = [1, 2, 3, 4, 5, 6, 7];

const QUAD_SHORT: Record<number, string> = {
  1: 'Conf. Up',
  2: 'Silent Acc.',
  3: 'Bull Div.',
  4: 'Neutral',
  5: 'Bear Div.',
  6: 'Silent Dist.',
  7: 'Conf. Dn',
};

const QUAD_ARROW: Record<number, { price: string; adl: string }> = {
  1: { price: '↑', adl: '↑' },
  2: { price: '→', adl: '↑' },
  3: { price: '↓', adl: '↑' },
  4: { price: '→', adl: '→' },
  5: { price: '↑', adl: '↓' },
  6: { price: '→', adl: '↓' },
  7: { price: '↓', adl: '↓' },
};

export function SummaryCards({ snapshots, activeSignals, onToggleSignal }: SummaryCardsProps) {
  const counts = QUADS.reduce<Record<number, number>>((acc, q) => {
    acc[q] = snapshots.filter(s => s.quad === q).length;
    return acc;
  }, {});

  const total = snapshots.length;
  const isFiltered = activeSignals.size > 0;

  return (
    <div
      className="px-5 py-4"
      style={{ borderBottom: '1px solid var(--border-subtle)' }}
    >
      {/* Header row */}
      <div className="flex items-center justify-between mb-3">
        <span
          className="text-[10px] font-bold uppercase tracking-widest"
          style={{ color: 'var(--text-muted)' }}
        >
          Signal Distribution — {total} tickers
        </span>
        {isFiltered && (
          <button
            onClick={() => QUADS.forEach(q => activeSignals.has(q) && onToggleSignal(q))}
            className="text-[10px] font-medium transition-colors"
            style={{ color: 'var(--adl-accent)' }}
          >
            Clear filter
          </button>
        )}
      </div>

      {/* Cards row */}
      <div className="grid grid-cols-7 gap-2">
        {QUADS.map(q => {
          const color    = QUAD_COLORS[q];
          const count    = counts[q];
          const pct      = total > 0 ? Math.round((count / total) * 100) : 0;
          const selected = activeSignals.has(q);
          const dimmed   = isFiltered && !selected;
          const arrows   = QUAD_ARROW[q];

          return (
            <button
              key={q}
              onClick={() => onToggleSignal(q)}
              className="card-lift flex flex-col gap-2 rounded-lg p-3 text-left transition-all"
              style={{
                background:  selected ? `${color}22` : 'var(--bg-card)',
                border:      `1px solid ${selected ? color + '55' : 'var(--border-subtle)'}`,
                opacity:     dimmed ? 0.35 : 1,
                cursor:      'pointer',
              }}
            >
              {/* Count + bar */}
              <div className="flex items-end justify-between gap-1">
                <span
                  className="text-xl font-bold leading-none"
                  style={{ color, fontFamily: "'Courier New', monospace" }}
                >
                  {count}
                </span>
                <span
                  className="text-[10px] font-medium pb-0.5"
                  style={{ color: 'var(--text-muted)' }}
                >
                  {pct}%
                </span>
              </div>

              {/* Mini progress bar */}
              <div
                className="w-full h-0.5 rounded-full overflow-hidden"
                style={{ background: 'var(--border-subtle)' }}
              >
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{ width: `${pct}%`, background: color }}
                />
              </div>

              {/* Label */}
              <div className="flex flex-col gap-0.5">
                <span
                  className="text-[10px] font-semibold leading-tight"
                  style={{ color: selected ? color : 'var(--text-secondary)' }}
                >
                  {QUAD_SHORT[q]}
                </span>
                <span
                  className="text-[9px] font-mono"
                  style={{ color: 'var(--text-muted)' }}
                >
                  P{arrows.price} A{arrows.adl}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
