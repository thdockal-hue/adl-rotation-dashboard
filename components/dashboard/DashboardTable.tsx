'use client';

import { useState } from 'react';
import { SymbolSnapshot, QuadrantId } from '@/types';
import { SignalBadge } from './SignalBadge';
import { PersistBadge } from './PersistBadge';
import { priceArrow, formatAdlMom, formatZ } from '@/lib/quadrant';
import { ChevronUp, ChevronDown } from 'lucide-react';
import { TICKER_GROUPS } from '@/lib/constants';
import { clsx } from 'clsx';

type SortKey = keyof Pick<SymbolSnapshot,
  'sym' | 'price' | 'priceRoc' | 'adlRoc' | 'adlMom' | 'quad' | 'persist' | 'rank'
>;

export interface DashboardTableProps {
  snapshots:     SymbolSnapshot[];
  activeGroups:  Set<string>;
  activeSignals: Set<QuadrantId>;
  onRowClick:    (snap: SymbolSnapshot) => void;
}

// Lookup group per symbol — built from ticker list stored in constants
function RocCell({ value }: { value: number }) {
  const color = value > 0 ? '#00C853' : value < 0 ? '#f04060' : 'var(--text-muted)';
  return (
    <span style={{ color, fontFamily: "'Courier New', monospace", fontSize: '11px' }}>
      {value > 0 ? '+' : ''}{value.toFixed(2)}%
    </span>
  );
}

function RankCell({ rank }: { rank: number }) {
  const color = rank === 1 ? '#FFD600'
              : rank <= 3  ? 'var(--adl-accent)'
              : rank <= 5  ? '#00C853'
              : 'var(--text-muted)';
  return (
    <span style={{ color, fontFamily: "'Courier New', monospace", fontSize: '11px', fontWeight: 600 }}>
      #{rank}
    </span>
  );
}

function AdlMomBar({ value, max }: { value: number; max: number }) {
  const pct   = max === 0 ? 0 : Math.min(Math.abs(value) / max, 1) * 100;
  const color = value >= 0 ? '#00C853' : '#f04060';
  return (
    <div className="flex items-center gap-2">
      <div
        className="w-14 h-1 rounded-full overflow-hidden shrink-0"
        style={{ background: 'var(--border-subtle)' }}
      >
        <div className="h-full rounded-full" style={{ width: `${pct}%`, background: color }} />
      </div>
      <span style={{ color, fontFamily: "'Courier New', monospace", fontSize: '10px', minWidth: 36 }}>
        {formatAdlMom(value)}
      </span>
    </div>
  );
}

export function DashboardTable({ snapshots, activeGroups, activeSignals, onRowClick }: DashboardTableProps) {
  const [sortKey, setSortKey] = useState<SortKey>('rank');
  const [sortAsc, setSortAsc] = useState(true);

  function handleSort(key: SortKey) {
    if (key === sortKey) setSortAsc(a => !a);
    else { setSortKey(key); setSortAsc(true); }
  }

  // Apply filters
  const filtered = snapshots.filter(s => {
    if (activeSignals.size > 0 && !activeSignals.has(s.quad as QuadrantId)) return false;
    return true;
  });

  const sorted = [...filtered].sort((a, b) => {
    const av = a[sortKey], bv = b[sortKey];
    if (typeof av === 'string' && typeof bv === 'string')
      return sortAsc ? av.localeCompare(bv) : bv.localeCompare(av);
    return sortAsc ? (av as number) - (bv as number) : (bv as number) - (av as number);
  });

  const maxMom = Math.max(...snapshots.map(s => Math.abs(s.adlMom)), 1);

  const TH = ({ label, sortK, align = 'left' }: { label: string; sortK: SortKey; align?: 'left' | 'right' }) => (
    <th
      className="px-3 py-2 text-left cursor-pointer select-none whitespace-nowrap"
      style={{
        color:         'var(--text-muted)',
        borderBottom:  '1px solid var(--border-subtle)',
        background:    'var(--bg-surface)',
        fontSize:      '10px',
        fontWeight:    700,
        letterSpacing: '0.06em',
        textTransform: 'uppercase',
        textAlign:     align,
        position:      'sticky',
        top:           0,
        zIndex:        1,
      }}
      onClick={() => handleSort(sortK)}
    >
      <span className="inline-flex items-center gap-0.5">
        {label}
        {sortKey === sortK
          ? sortAsc
            ? <ChevronUp size={9} style={{ color: 'var(--adl-accent)' }} />
            : <ChevronDown size={9} style={{ color: 'var(--adl-accent)' }} />
          : null}
      </span>
    </th>
  );

  const StaticTH = ({ label, align = 'left' }: { label: string; align?: 'left' | 'right' }) => (
    <th
      className="px-3 py-2 whitespace-nowrap"
      style={{
        color:         'var(--text-muted)',
        borderBottom:  '1px solid var(--border-subtle)',
        background:    'var(--bg-surface)',
        fontSize:      '10px',
        fontWeight:    700,
        letterSpacing: '0.06em',
        textTransform: 'uppercase',
        textAlign:     align,
        position:      'sticky',
        top:           0,
        zIndex:        1,
      }}
    >
      {label}
    </th>
  );

  if (!sorted.length) {
    return (
      <div
        className="flex items-center justify-center py-16"
        style={{ color: 'var(--text-muted)', fontSize: 13 }}
      >
        No tickers match the current filter.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto overflow-y-auto" style={{ maxHeight: 'calc(100vh - 340px)' }}>
      <table className="w-full border-collapse" style={{ fontSize: '12px' }}>
        <thead>
          <tr>
            <TH     label="Symbol"   sortK="sym"      />
            <StaticTH label="Group"                   />
            <TH     label="Price"    sortK="price"    align="right" />
            <TH     label="Chg %"    sortK="priceRoc" align="right" />
            <StaticTH label="Dir"                     />
            <StaticTH label="ADL"                     />
            <TH     label="Mom"      sortK="adlMom"   />
            <TH     label="Price Z"  sortK="priceRoc" align="right" />
            <TH     label="ADL Z"    sortK="adlRoc"   align="right" />
            <TH     label="Signal"   sortK="quad"     />
            <TH     label="Persist"  sortK="persist"  align="right" />
            <TH     label="Rank"     sortK="rank"     align="right" />
          </tr>
        </thead>
        <tbody>
          {sorted.map((snap, i) => {
            const isEven = i % 2 === 0;
            return (
              <tr
                key={snap.sym}
                onClick={() => onRowClick(snap)}
                className="cursor-pointer group"
                style={{
                  background:    isEven ? 'var(--bg-base)' : 'var(--bg-surface)',
                  borderBottom:  '1px solid var(--border-subtle)',
                  transition:    'background 0.12s ease',
                }}
                onMouseEnter={e => (e.currentTarget.style.background = 'var(--bg-elevated)')}
                onMouseLeave={e => (e.currentTarget.style.background = isEven ? 'var(--bg-base)' : 'var(--bg-surface)')}
              >
                {/* Symbol */}
                <td className="px-3 py-2.5">
                  <div className="flex flex-col gap-0.5">
                    <span style={{ color: 'var(--text-primary)', fontWeight: 700, fontSize: '12px', fontFamily: 'Arial, sans-serif' }}>
                      {snap.sym}
                    </span>
                    <span style={{ color: 'var(--text-muted)', fontSize: '10px' }}>
                      {snap.name}
                    </span>
                  </div>
                </td>

                {/* Group */}
                <td className="px-3 py-2.5">
                  {(() => {
                    const grp = (snap as any).group as string | undefined;
                    const meta = grp ? TICKER_GROUPS[grp] : null;
                    if (!meta) return <span style={{ color: 'var(--text-muted)', fontSize: '10px' }}>—</span>;
                    return (
                      <span
                        className="text-[9px] font-semibold px-1.5 py-0.5 rounded"
                        style={{
                          background:  `${meta.color}18`,
                          color:        meta.color,
                          border:      `1px solid ${meta.color}33`,
                          whiteSpace:  'nowrap',
                        }}
                      >
                        {meta.label}
                      </span>
                    );
                  })()}
                </td>

                {/* Price */}
                <td className="px-3 py-2.5 text-right">
                  <span style={{ color: 'var(--text-primary)', fontFamily: "'Courier New', monospace", fontSize: '12px' }}>
                    {snap.price.toFixed(2)}
                  </span>
                </td>

                {/* Price % */}
                <td className="px-3 py-2.5 text-right">
                  <RocCell value={snap.priceRoc} />
                </td>

                {/* Price Dir */}
                <td className="px-3 py-2.5">
                  <span style={{
                    color: snap.priceRoc > 0.5 ? '#00C853' : snap.priceRoc < -0.5 ? '#f04060' : 'var(--text-muted)',
                    fontFamily: 'monospace',
                    fontSize: '12px',
                  }}>
                    {priceArrow(snap.priceRoc)}
                  </span>
                </td>

                {/* ADL Dir */}
                <td className="px-3 py-2.5">
                  <span style={{
                    color: snap.adlRoc > 0 ? '#00C853' : '#f04060',
                    fontFamily: 'monospace',
                    fontSize: '12px',
                  }}>
                    {snap.adlRoc > 0 ? '↑' : '↓'}
                  </span>
                </td>

                {/* ADL Mom bar */}
                <td className="px-3 py-2.5">
                  <AdlMomBar value={snap.adlMom} max={maxMom} />
                </td>

                {/* Price Z */}
                <td className="px-3 py-2.5 text-right">
                  <span style={{
                    color:      (snap.priceRocZ ?? 0) > 0.3 ? '#00C853' : (snap.priceRocZ ?? 0) < -0.3 ? '#f04060' : 'var(--text-muted)',
                    fontFamily: "'Courier New', monospace",
                    fontSize:   '11px',
                  }}>
                    {formatZ(snap.priceRocZ ?? null)}
                  </span>
                </td>

                {/* ADL Z */}
                <td className="px-3 py-2.5 text-right">
                  <span style={{
                    color:      (snap.adlRocZ ?? 0) > 0 ? '#00C853' : '#f04060',
                    fontFamily: "'Courier New', monospace",
                    fontSize:   '11px',
                  }}>
                    {formatZ(snap.adlRocZ ?? null)}
                  </span>
                </td>

                {/* Signal */}
                <td className="px-3 py-2.5">
                  <SignalBadge quad={snap.quad} />
                </td>

                {/* Persist */}
                <td className="px-3 py-2.5 text-right">
                  <PersistBadge persist={snap.persist} />
                </td>

                {/* Rank */}
                <td className="px-3 py-2.5 text-right">
                  <RankCell rank={snap.rank} />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
