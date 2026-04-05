'use client';

import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { QUAD_COLORS, QUAD_LABELS, Z_FLAT_LO, ADL_Z_MIN, NORM_LEN } from '@/lib/constants';
import { QuadrantId } from '@/types';

const SIGNALS: Array<{
  id:    QuadrantId;
  price: string;
  adl:   string;
  meaning: string;
}> = [
  { id: 1, price: '↑', adl: '↑', meaning: 'Strong trend, volume confirms' },
  { id: 2, price: '→', adl: '↑', meaning: 'Smart money buying, price flat' },
  { id: 3, price: '↓', adl: '↑', meaning: 'Selling exhausted, reversal near' },
  { id: 4, price: '→', adl: '→', meaning: 'No directional edge' },
  { id: 5, price: '↑', adl: '↓', meaning: 'Price rise unconfirmed, trap' },
  { id: 6, price: '→', adl: '↓', meaning: 'Smart money exiting quietly' },
  { id: 7, price: '↓', adl: '↓', meaning: 'Downtrend confirmed by volume' },
];

export function Legend() {
  const [open, setOpen] = useState(false);

  return (
    <div
      className="border-t"
      style={{ borderColor: 'var(--border-subtle)' }}
    >
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between px-4 py-3 text-xs transition-colors hover:bg-white/5"
        style={{ color: 'var(--text-secondary)' }}
      >
        <span className="font-semibold uppercase tracking-wider text-[10px]">
          Legend & Indicator Reference
        </span>
        {open ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
      </button>

      {open && (
        <div className="px-4 pb-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Signal table */}
          <div>
            <h4
              className="text-[10px] uppercase tracking-wider mb-2 font-semibold"
              style={{ color: 'var(--text-muted)' }}
            >
              Quadrant Signals
            </h4>
            <table className="w-full text-xs">
              <thead>
                <tr>
                  {['Signal', 'Price', 'ADL', 'Meaning'].map(h => (
                    <th
                      key={h}
                      className="text-left pb-1 pr-3 text-[10px] uppercase"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {SIGNALS.map(s => (
                  <tr key={s.id}>
                    <td className="pr-3 py-1">
                      <span
                        className="font-mono text-[11px] font-semibold"
                        style={{ color: QUAD_COLORS[s.id] }}
                      >
                        {QUAD_LABELS[s.id]}
                      </span>
                    </td>
                    <td className="pr-3 py-1 font-mono text-center" style={{ color: 'var(--text-secondary)' }}>
                      {s.price}
                    </td>
                    <td className="pr-3 py-1 font-mono text-center" style={{ color: 'var(--text-secondary)' }}>
                      {s.adl}
                    </td>
                    <td className="py-1" style={{ color: 'var(--text-secondary)' }}>
                      {s.meaning}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Formulas */}
          <div className="flex flex-col gap-4">
            <div>
              <h4
                className="text-[10px] uppercase tracking-wider mb-2 font-semibold"
                style={{ color: 'var(--text-muted)' }}
              >
                ADL Formula
              </h4>
              <div
                className="font-mono text-xs rounded p-3 space-y-1"
                style={{ background: 'var(--bg-elevated)', color: 'var(--text-secondary)' }}
              >
                <div>MFM = ((C−L)−(H−C)) / (H−L) <span style={{ color: 'var(--text-muted)' }}>[-1..+1]</span></div>
                <div>MFV = MFM × Volume</div>
                <div>ADL = Σ MFV <span style={{ color: 'var(--text-muted)' }}>(cumulative)</span></div>
              </div>
            </div>

            <div>
              <h4
                className="text-[10px] uppercase tracking-wider mb-2 font-semibold"
                style={{ color: 'var(--text-muted)' }}
              >
                Other Indicators
              </h4>
              <div className="space-y-1 text-xs" style={{ color: 'var(--text-secondary)' }}>
                <p><span className="font-mono" style={{ color: 'var(--adl-accent)' }}>Price ROC</span> — (Close − Close[20]) / Close[20] × 100</p>
                <p><span className="font-mono" style={{ color: 'var(--adl-accent)' }}>Price Z</span> — Z-Score of Price ROC vs last {NORM_LEN}-bar window</p>
                <p><span className="font-mono" style={{ color: 'var(--adl-accent)' }}>ADL Z</span> — Z-Score of ADL ROC vs last {NORM_LEN}-bar window</p>
                <p><span className="font-mono" style={{ color: 'var(--adl-accent)' }}>ADL Mom</span> — ADL(today) − ADL(20 bars ago)</p>
                <p><span className="font-mono" style={{ color: 'var(--adl-accent)' }}>Persistence</span> — Consecutive bars in same quadrant</p>
                <p><span className="font-mono" style={{ color: 'var(--adl-accent)' }}>Rank</span> — Sorted by ADL Momentum ↓ (#1 = strongest accum.)</p>
              </div>
            </div>

            <div>
              <h4
                className="text-[10px] uppercase tracking-wider mb-2 font-semibold"
                style={{ color: 'var(--text-muted)' }}
              >
                Persistence Badges
              </h4>
              <div className="flex gap-3 text-xs">
                <span className="font-mono px-2 py-0.5 rounded" style={{ background: '#546E7A22', border: '1px solid #546E7A44', color: '#546E7A' }}>1–4d gray</span>
                <span className="font-mono px-2 py-0.5 rounded" style={{ background: '#00e5ff22', border: '1px solid #00e5ff44', color: '#00e5ff' }}>5–9d cyan</span>
                <span className="font-mono px-2 py-0.5 rounded" style={{ background: '#FFD60022', border: '1px solid #FFD60044', color: '#FFD600' }}>10+d gold</span>
              </div>
            </div>

            <div>
              <h4
                className="text-[10px] uppercase tracking-wider mb-2 font-semibold"
                style={{ color: 'var(--text-muted)' }}
              >
                Price Direction Arrows
              </h4>
              <div className="font-mono text-xs space-y-0.5" style={{ color: 'var(--text-secondary)' }}>
                <div>↑↑ ROC &gt; +3% &nbsp;|&nbsp; ↑ ROC &gt; +0.5%</div>
                <div>→ flat (±2%) &nbsp;|&nbsp; ↓ ROC &lt; −0.5% &nbsp;|&nbsp; ↓↓ ROC &lt; −3%</div>
                <div className="mt-1 pt-1" style={{ borderTop: '1px solid var(--border-subtle)', color: 'var(--text-muted)' }}>
                  Flat zone: |Z| &lt; {Z_FLAT_LO}σ relative to this stock&apos;s own history
                </div>
                <div style={{ color: 'var(--text-muted)' }}>
                  ADL rising: Z &gt; {ADL_Z_MIN}σ relative to ADL&apos;s own momentum
                </div>
                <div style={{ color: 'var(--text-muted)' }}>
                  Normalization window: {NORM_LEN} bars rolling
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
