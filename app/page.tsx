'use client';

import { useEffect, useState, useCallback } from 'react';
import { DashboardData, SymbolSnapshot, ADLBar, QuadrantId } from '@/types';
import { TopBar } from '@/components/layout/TopBar';
import { SummaryCards } from '@/components/dashboard/SummaryCards';
import { DashboardTable } from '@/components/dashboard/DashboardTable';
import { Slicers } from '@/components/dashboard/Slicers';
import { Legend } from '@/components/dashboard/Legend';
import { CandleChart } from '@/components/charts/CandleChart';

function SkeletonRow() {
  return (
    <tr>
      {[80, 60, 48, 48, 28, 28, 72, 72, 36, 28].map((w, i) => (
        <td key={i} className="px-3 py-3">
          <div className="skeleton h-3.5 rounded" style={{ width: w }} />
        </td>
      ))}
    </tr>
  );
}

export default function DashboardPage() {
  const [data,          setData]          = useState<DashboardData | null>(null);
  const [loading,       setLoading]       = useState(true);
  const [error,         setError]         = useState('');
  const [selected,      setSelected]      = useState<SymbolSnapshot | null>(null);
  const [chartBars,     setChartBars]     = useState<ADLBar[]>([]);
  const [chartLoading,  setChartLoading]  = useState(false);
  const [activeGroups,  setActiveGroups]  = useState<Set<string>>(new Set());
  const [activeSignals, setActiveSignals] = useState<Set<QuadrantId>>(new Set());

  const loadDashboard = useCallback(async () => {
    try {
      const res = await fetch('/api/dashboard');
      if (!res.ok) throw new Error('Failed to load');
      const json = await res.json() as DashboardData;
      setData(json);
      setError('');
    } catch {
      setError('Failed to load dashboard data. Check your Redis connection.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadDashboard(); }, [loadDashboard]);

  async function handleRefresh() {
    setLoading(true);
    await fetch('/api/refresh', { method: 'POST' });
    await loadDashboard();
  }

  async function handleRowClick(snap: SymbolSnapshot) {
    setSelected(snap);
    setChartLoading(true);
    setChartBars([]);
    try {
      const res  = await fetch(`/api/chart/${snap.sym}`);
      const bars = await res.json() as ADLBar[];
      setChartBars(bars);
    } catch {
      setChartBars([]);
    } finally {
      setChartLoading(false);
    }
  }

  function toggleSignal(q: QuadrantId) {
    setActiveSignals(prev => {
      const next = new Set(prev);
      next.has(q) ? next.delete(q) : next.add(q);
      return next;
    });
  }

  function toggleGroup(g: string) {
    setActiveGroups(prev => {
      const next = new Set(prev);
      next.has(g) ? next.delete(g) : next.add(g);
      return next;
    });
  }

  // Filter snapshots for group slicer (applied at page level so count shows in slicer)
  const groupFiltered = data?.snapshots.filter(s =>
    activeGroups.size === 0 || activeGroups.has(s.group)
  ) ?? [];

  return (
    <div className="flex flex-col min-h-screen" style={{ background: 'var(--bg-base)' }}>
      <TopBar
        title="ADL Rotation Dashboard"
        subtitle="Accumulation / Distribution Line signals — real-time"
        updatedAt={data?.updatedAt}
        onRefresh={handleRefresh}
      />

      {/* Error banner */}
      {error && (
        <div
          className="mx-5 mt-3 px-4 py-2.5 rounded-md text-xs font-medium"
          style={{ background: '#f0406018', border: '1px solid #f0406033', color: '#f04060' }}
        >
          {error}
        </div>
      )}

      {/* Main area + slide-over */}
      <div className="flex flex-1 min-h-0 relative">
        <div
          className="flex flex-col flex-1 min-w-0 transition-all duration-300"
          style={{ paddingRight: selected ? '540px' : '0' }}
        >

          {/* Signal cards (slicer) */}
          {loading ? (
            <div className="grid grid-cols-7 gap-2 px-5 py-4" style={{ borderBottom: '1px solid var(--border-subtle)' }}>
              {Array.from({ length: 7 }).map((_, i) => (
                <div key={i} className="skeleton h-24 rounded-lg" />
              ))}
            </div>
          ) : data && (
            <SummaryCards
              snapshots={groupFiltered}
              activeSignals={activeSignals}
              onToggleSignal={toggleSignal}
            />
          )}

          {/* Group slicer bar */}
          {data && (
            <Slicers
              activeGroups={activeGroups}
              onToggleGroup={toggleGroup}
              onClearAll={() => setActiveGroups(new Set())}
              totalVisible={groupFiltered.filter(s =>
                activeSignals.size === 0 || activeSignals.has(s.quad as QuadrantId)
              ).length}
              totalAll={data.snapshots.length}
            />
          )}

          {/* Table */}
          <div className="flex-1 min-h-0" style={{ background: 'var(--bg-surface)' }}>
            {loading ? (
              <table className="w-full border-collapse">
                <tbody>
                  {Array.from({ length: 14 }).map((_, i) => <SkeletonRow key={i} />)}
                </tbody>
              </table>
            ) : data && (
              <DashboardTable
                snapshots={groupFiltered}
                activeGroups={activeGroups}
                activeSignals={activeSignals}
                onRowClick={handleRowClick}
              />
            )}
          </div>

          {/* Legend */}
          <div style={{ background: 'var(--bg-surface)' }}>
            <Legend />
          </div>
        </div>

        {/* Slide-over — CandleChart */}
        {selected && (
          <div
            className="fixed right-0 top-0 h-full w-[540px] flex flex-col z-40"
            style={{
              background: 'var(--bg-surface)',
              borderLeft: '1px solid var(--border-mid)',
              boxShadow:  '-8px 0 32px rgba(0,0,0,0.25)',
            }}
          >
            {chartLoading ? (
              <div className="flex-1 flex items-center justify-center">
                <div className="flex flex-col items-center gap-3">
                  <div className="skeleton w-48 h-3 rounded" />
                  <div className="skeleton w-full h-64 rounded mt-4" style={{ width: 480 }} />
                </div>
              </div>
            ) : (
              <CandleChart
                sym={selected.sym}
                bars={chartBars}
                snap={selected}
                onClose={() => { setSelected(null); setChartBars([]); }}
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
}
