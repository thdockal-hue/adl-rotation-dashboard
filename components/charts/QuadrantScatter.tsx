'use client';

import {
  ScatterChart, Scatter, XAxis, YAxis, CartesianGrid,
  Tooltip, ReferenceLine, Cell, ResponsiveContainer,
} from 'recharts';
import { SymbolSnapshot } from '@/types';
import { QUAD_COLORS } from '@/lib/constants';

interface QuadrantScatterProps {
  snapshots:   SymbolSnapshot[];
  onDotClick?: (snap: SymbolSnapshot) => void;
}

interface DotLabelProps {
  cx?: number;
  cy?: number;
  payload?: SymbolSnapshot;
}

function DotLabel({ cx = 0, cy = 0, payload }: DotLabelProps) {
  return (
    <text
      x={cx}
      y={cy - 8}
      textAnchor="middle"
      fontSize={9}
      fill="rgba(124,141,166,0.8)"
      fontFamily="monospace"
    >
      {payload?.sym}
    </text>
  );
}

export function QuadrantScatter({ snapshots, onDotClick }: QuadrantScatterProps) {
  const data = snapshots.filter(s => s.priceRoc !== null && s.adlRoc !== null);

  return (
    <div className="p-4">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
          Price ROC (x) vs ADL ROC (y) — 20-bar window
        </span>
      </div>
      <ResponsiveContainer width="100%" height={460}>
        <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
          <CartesianGrid
            strokeDasharray="2 4"
            stroke="rgba(61,79,99,0.4)"
            strokeWidth={0.5}
          />
          <XAxis
            dataKey="priceRoc"
            type="number"
            name="Price ROC"
            unit="%"
            tick={{ fill: 'rgba(124,141,166,0.7)', fontSize: 9, fontFamily: 'monospace' }}
            axisLine={{ stroke: 'rgba(61,79,99,0.5)' }}
            tickLine={false}
          />
          <YAxis
            dataKey="adlRoc"
            type="number"
            name="ADL ROC"
            unit="%"
            tick={{ fill: 'rgba(124,141,166,0.7)', fontSize: 9, fontFamily: 'monospace' }}
            axisLine={{ stroke: 'rgba(61,79,99,0.5)' }}
            tickLine={false}
          />
          <Tooltip
            cursor={{ strokeDasharray: '3 3', stroke: 'rgba(255,255,255,0.15)' }}
            content={({ payload }) => {
              if (!payload?.length) return null;
              const d = payload[0].payload as SymbolSnapshot;
              return (
                <div
                  className="rounded p-2 text-xs"
                  style={{
                    background: 'var(--bg-elevated)',
                    border:     '1px solid var(--border-mid)',
                    color:      'var(--text-primary)',
                  }}
                >
                  <div className="font-mono font-bold">{d.sym} — {d.name}</div>
                  <div style={{ color: 'var(--text-secondary)' }}>
                    Price ROC: {d.priceRoc >= 0 ? '+' : ''}{d.priceRoc.toFixed(2)}%
                  </div>
                  <div style={{ color: 'var(--text-secondary)' }}>
                    ADL ROC: {d.adlRoc >= 0 ? '+' : ''}{d.adlRoc.toFixed(2)}%
                  </div>
                </div>
              );
            }}
          />
          <ReferenceLine x={0}  stroke="rgba(255,255,255,0.1)" strokeWidth={1} />
          <ReferenceLine x={2}  stroke="rgba(255,255,255,0.06)" strokeDasharray="2 3" strokeWidth={0.8} />
          <ReferenceLine x={-2} stroke="rgba(255,255,255,0.06)" strokeDasharray="2 3" strokeWidth={0.8} />
          <ReferenceLine y={0}  stroke="rgba(255,255,255,0.1)" strokeWidth={1} />
          <Scatter
            data={data}
            label={<DotLabel />}
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            onClick={(d: any) => onDotClick?.(d as SymbolSnapshot)}
            style={{ cursor: onDotClick ? 'pointer' : 'default' }}
          >
            {data.map((entry, i) => (
              <Cell
                key={i}
                fill={QUAD_COLORS[entry.quad] ?? '#546E7A'}
                fillOpacity={0.85}
                stroke={QUAD_COLORS[entry.quad] ?? '#546E7A'}
                strokeWidth={1}
              />
            ))}
          </Scatter>
        </ScatterChart>
      </ResponsiveContainer>
    </div>
  );
}
