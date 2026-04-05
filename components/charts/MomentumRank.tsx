'use client';

import { BarChart, Bar, XAxis, YAxis, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { SymbolSnapshot } from '@/types';
import { QUAD_COLORS } from '@/lib/constants';
import { formatAdlMom } from '@/lib/quadrant';

interface MomentumRankProps {
  snapshots:   SymbolSnapshot[];
  onBarClick?: (snap: SymbolSnapshot) => void;
}

export function MomentumRank({ snapshots, onBarClick }: MomentumRankProps) {
  const sorted = [...snapshots].sort((a, b) => b.adlMom - a.adlMom);

  return (
    <div className="p-4">
      <div className="mb-3">
        <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
          ADL Momentum Rank — strongest accumulation at top {onBarClick && '· click bar to open chart'}
        </span>
      </div>
      <ResponsiveContainer width="100%" height={Math.max(400, sorted.length * 26)}>
        <BarChart
          layout="vertical"
          data={sorted}
          margin={{ top: 0, right: 60, bottom: 0, left: 60 }}
        >
          <XAxis
            type="number"
            tick={{ fill: 'rgba(124,141,166,0.7)', fontSize: 9, fontFamily: 'monospace' }}
            axisLine={{ stroke: 'rgba(61,79,99,0.5)' }}
            tickLine={false}
            tickFormatter={v => formatAdlMom(v)}
          />
          <YAxis
            type="category"
            dataKey="sym"
            width={48}
            tick={{ fill: 'rgba(124,141,166,0.9)', fontSize: 10, fontFamily: 'monospace' }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            cursor={{ fill: 'rgba(255,255,255,0.04)' }}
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
                  <div className="font-mono font-bold">#{d.rank} {d.sym}</div>
                  <div style={{ color: 'var(--text-secondary)' }}>{d.name}</div>
                  <div style={{ color: d.adlMom >= 0 ? '#00C853' : '#E53935' }}>
                    ADL Mom: {formatAdlMom(d.adlMom)}
                  </div>
                </div>
              );
            }}
          />
          <Bar
            dataKey="adlMom"
            radius={[0, 2, 2, 0]}
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            onClick={(d: any) => onBarClick?.(d as SymbolSnapshot)}
            style={{ cursor: onBarClick ? 'pointer' : 'default' }}
          >
            {sorted.map((entry, i) => (
              <Cell
                key={i}
                fill={QUAD_COLORS[entry.quad] ?? '#546E7A'}
                fillOpacity={0.8}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
