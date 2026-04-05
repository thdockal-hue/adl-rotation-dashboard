'use client';

import { useState } from 'react';
import { SymbolSnapshot, ADLBar, QuadrantId } from '@/types';
import { QUAD_COLORS, QUAD_LABELS } from '@/lib/constants';
import { SignalBadge } from '@/components/dashboard/SignalBadge';

interface HeatmapProps {
  snapshots:      SymbolSnapshot[];
  chartData:      Map<string, ADLBar[]>;
  onSymbolClick?: (snap: SymbolSnapshot) => void;
}

const LOOKBACK_OPTIONS = [10, 20, 30, 60, 90];

interface TooltipData {
  sym:      string;
  date:     string;
  quad:     QuadrantId | null;
  priceRoc: number | null;
  adlRoc:   number | null;
  persist:  number;
  x:        number;
  y:        number;
}

export function Heatmap({ snapshots, chartData, onSymbolClick }: HeatmapProps) {
  const [lookback,  setLookback]  = useState(30);
  const [tooltip,   setTooltip]   = useState<TooltipData | null>(null);

  return (
    <div className="p-4">
      {/* Controls */}
      <div className="flex items-center gap-4 mb-4">
        <span className="text-xs" style={{ color: 'var(--text-muted)' }}>Lookback:</span>
        <div className="flex gap-1">
          {LOOKBACK_OPTIONS.map(d => (
            <button
              key={d}
              onClick={() => setLookback(d)}
              className="px-2 py-0.5 rounded text-xs font-mono transition-colors"
              style={{
                background: lookback === d ? 'var(--adl-accent)' : 'transparent',
                color:      lookback === d ? 'var(--bg-base)'    : 'var(--text-muted)',
                border:     `1px solid ${lookback === d ? 'var(--adl-accent)' : 'var(--border-subtle)'}`,
              }}
            >
              {d}d
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto relative">
        <table className="border-collapse">
          <tbody>
            {snapshots.map(snap => {
              const bars = chartData.get(snap.sym) ?? [];
              const slice = bars.slice(-lookback);

              return (
                <tr key={snap.sym}>
                  {/* Symbol label */}
                  <td className="pr-3 py-0.5 text-right">
                    <button
                      className="text-[10px] font-mono whitespace-nowrap transition-colors"
                      style={{ color: 'var(--text-secondary)' }}
                      onClick={() => onSymbolClick?.(snap)}
                      onMouseEnter={e => (e.currentTarget.style.color = 'var(--adl-accent)')}
                      onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-secondary)')}
                    >
                      {snap.sym}
                    </button>
                  </td>

                  {/* Cells */}
                  {slice.map((bar, colIdx) => {
                    const color = bar.quad ? QUAD_COLORS[bar.quad] : '#546E7A';
                    return (
                      <td
                        key={colIdx}
                        className="p-0"
                        onMouseEnter={e => {
                          const rect = e.currentTarget.getBoundingClientRect();
                          setTooltip({
                            sym:      snap.sym,
                            date:     bar.date,
                            quad:     bar.quad,
                            priceRoc: bar.priceRoc,
                            adlRoc:   bar.adlRoc,
                            persist:  bar.persist,
                            x:        rect.left,
                            y:        rect.top,
                          });
                        }}
                        onMouseLeave={() => setTooltip(null)}
                      >
                        <div
                          style={{
                            width:         '10px',
                            height:        '10px',
                            background:    `${color}b3`,
                            border:        `1px solid ${color}4d`,
                            margin:        '1px',
                            borderRadius:  '2px',
                          }}
                        />
                      </td>
                    );
                  })}

                  {/* Current signal */}
                  <td className="pl-3 py-0.5">
                    <SignalBadge quad={snap.quad} size="sm" />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {/* Tooltip */}
        {tooltip && (
          <div
            className="fixed z-50 rounded p-2 text-xs pointer-events-none"
            style={{
              background: 'var(--bg-elevated)',
              border:     '1px solid var(--border-mid)',
              left:       tooltip.x + 12,
              top:        tooltip.y - 8,
              minWidth:   '160px',
            }}
          >
            <div className="font-mono font-bold" style={{ color: 'var(--text-primary)' }}>
              {tooltip.sym} — {tooltip.date}
            </div>
            <div className="mt-1 space-y-0.5" style={{ color: 'var(--text-secondary)' }}>
              <div>Signal: {tooltip.quad ? QUAD_LABELS[tooltip.quad] : 'N/A'}</div>
              <div>
                Price ROC: {tooltip.priceRoc !== null
                  ? `${tooltip.priceRoc >= 0 ? '+' : ''}${tooltip.priceRoc.toFixed(2)}%`
                  : '—'}
              </div>
              <div>
                ADL ROC: {tooltip.adlRoc !== null
                  ? `${tooltip.adlRoc >= 0 ? '+' : ''}${tooltip.adlRoc.toFixed(2)}%`
                  : '—'}
              </div>
              <div>Persist: {tooltip.persist}d</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
