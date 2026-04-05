'use client';

import { useEffect, useState, useCallback } from 'react';
import { DashboardData, ADLBar, SymbolSnapshot } from '@/types';
import { TopBar } from '@/components/layout/TopBar';
import { Heatmap } from '@/components/charts/Heatmap';
import { QuadrantScatter } from '@/components/charts/QuadrantScatter';
import { MomentumRank } from '@/components/charts/MomentumRank';
import { CandleChart } from '@/components/charts/CandleChart';
import { TICKER_GROUPS } from '@/lib/constants';

type Tab = 'heatmap' | 'scatter' | 'rank';

const TABS: { id: Tab; label: string; description: string }[] = [
  { id: 'heatmap', label: 'Signal Heatmap',   description: 'Quadrant history across all tickers' },
  { id: 'scatter', label: 'Quadrant Scatter',  description: 'Price ROC vs ADL ROC — 20-bar window' },
  { id: 'rank',    label: 'ADL Momentum Rank', description: 'Strongest accumulation to distribution' },
];

export default function ChartsPage() {
  const [data,         setData]         = useState<DashboardData | null>(null);
  const [loading,      setLoading]      = useState(true);
  const [activeTab,    setActiveTab]    = useState<Tab>('heatmap');
  const [chartData,    setChartData]    = useState<Map<string, ADLBar[]>>(new Map());
  const [fetchingAll,  setFetchingAll]  = useState(false);
  const [selected,     setSelected]     = useState<SymbolSnapshot | null>(null);
  const [chartBars,    setChartBars]    = useState<ADLBar[]>([]);
  const [groupFilter,  setGroupFilter]  = useState<string>('all');

  useEffect(() => {
    fetch('/api/dashboard')
      .then(r => r.json())
      .then((d: DashboardData) => { setData(d); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  // Prefetch all chart data when page loads (needed for heatmap)
  const fetchAllCharts = useCallback(async (snapshots: SymbolSnapshot[]) => {
    if (fetchingAll) return;
    setFetchingAll(true);
    const map = new Map<string, ADLBar[]>();
    await Promise.allSettled(
      snapshots.map(async s => {
        try {
          const res  = await fetch(`/api/chart/${s.sym}`);
          const bars = await res.json() as ADLBar[];
          map.set(s.sym, bars);
        } catch { /* skip */ }
      })
    );
    setChartData(new Map(map));
    setFetchingAll(false);
  }, [fetchingAll]);

  useEffect(() => {
    if (data?.snapshots.length && chartData.size === 0 && !fetchingAll) {
      fetchAllCharts(data.snapshots);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data?.snapshots.length]);

  async function handleSymbolClick(snap: SymbolSnapshot) {
    setSelected(snap);
    const cached = chartData.get(snap.sym);
    if (cached) { setChartBars(cached); return; }
    try {
      const res  = await fetch(`/api/chart/${snap.sym}`);
      const bars = await res.json() as ADLBar[];
      setChartBars(bars);
    } catch { setChartBars([]); }
  }

  const groups = ['all', ...Object.keys(TICKER_GROUPS)];
  const filteredSnaps = data?.snapshots.filter(s =>
    groupFilter === 'all' || s.group === groupFilter
  ) ?? [];

  const activeTabMeta = TABS.find(t => t.id === activeTab)!;

  return (
    <div className="flex flex-col min-h-screen" style={{ background: 'var(--bg-base)' }}>
      <TopBar
        title="Charts"
        subtitle="Visual analysis — heatmap, scatter, momentum rank"
      />

      <div
        className="flex flex-1 min-h-0 relative"
      >
        {/* Charts main area */}
        <div
          className="flex flex-col flex-1 min-w-0 transition-all duration-300"
          style={{ paddingRight: selected ? '540px' : '0' }}
        >
          {/* Tab bar + group filter */}
          <div
            className="flex items-center justify-between px-5 shrink-0"
            style={{
              background:   'var(--bg-surface)',
              borderBottom: '1px solid var(--border-subtle)',
              height:       '48px',
            }}
          >
            {/* Tabs */}
            <div className="flex items-center gap-0">
              {TABS.map(t => (
                <button
                  key={t.id}
                  onClick={() => setActiveTab(t.id)}
                  className="flex items-center px-4 h-full text-xs font-semibold transition-all border-b-2"
                  style={{
                    borderBottomColor: activeTab === t.id ? 'var(--adl-accent)' : 'transparent',
                    color:             activeTab === t.id ? 'var(--adl-accent)' : 'var(--text-muted)',
                    background:        'transparent',
                    height:            '48px',
                  }}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* Group filter */}
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold uppercase tracking-widest" style={{ color: 'var(--text-muted)' }}>
                Group
              </span>
              <div className="flex gap-1">
                {groups.map(g => {
                  const meta = g === 'all' ? null : TICKER_GROUPS[g];
                  const active = groupFilter === g;
                  return (
                    <button
                      key={g}
                      onClick={() => setGroupFilter(g)}
                      className="filter-pill"
                      style={active ? {
                        background:  meta ? meta.color : 'var(--adl-accent)',
                        borderColor: meta ? meta.color : 'var(--adl-accent)',
                        color:       '#fff',
                      } : {
                        borderColor: meta ? `${meta.color}44` : 'var(--border-mid)',
                        color:       meta ? meta.color         : 'var(--text-secondary)',
                      }}
                    >
                      {g === 'all' ? 'All' : meta?.label ?? g}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Description bar */}
          <div
            className="px-5 py-2 shrink-0 flex items-center justify-between"
            style={{ background: 'var(--bg-base)', borderBottom: '1px solid var(--border-subtle)' }}
          >
            <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
              {activeTabMeta.description}
            </span>
            {fetchingAll && (
              <span className="text-[10px] flex items-center gap-1.5" style={{ color: 'var(--adl-accent)' }}>
                <span className="inline-block w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: 'var(--adl-accent)' }} />
                Loading chart data…
              </span>
            )}
            {!fetchingAll && chartData.size > 0 && (
              <span className="text-[10px]" style={{ color: 'var(--text-muted)', fontFamily: "'Courier New', monospace" }}>
                {chartData.size} tickers loaded
              </span>
            )}
          </div>

          {/* Chart area */}
          <div className="flex-1 min-h-0 overflow-auto" style={{ background: 'var(--bg-surface)' }}>
            {loading ? (
              <div className="flex items-center justify-center h-64">
                <div className="flex flex-col items-center gap-4">
                  <div className="skeleton w-64 h-3 rounded" />
                  <div className="skeleton w-full h-48 rounded" style={{ width: 480 }} />
                </div>
              </div>
            ) : data && (
              <>
                {activeTab === 'heatmap' && (
                  <Heatmap
                    snapshots={filteredSnaps}
                    chartData={chartData}
                    onSymbolClick={handleSymbolClick}
                  />
                )}
                {activeTab === 'scatter' && (
                  <QuadrantScatter
                    snapshots={filteredSnaps}
                    onDotClick={handleSymbolClick}
                  />
                )}
                {activeTab === 'rank' && (
                  <MomentumRank
                    snapshots={filteredSnaps}
                    onBarClick={handleSymbolClick}
                  />
                )}
              </>
            )}
          </div>
        </div>

        {/* Slide-over */}
        {selected && (
          <div
            className="fixed right-0 top-0 h-full w-[540px] flex flex-col z-40"
            style={{
              background: 'var(--bg-surface)',
              borderLeft: '1px solid var(--border-mid)',
              boxShadow:  '-8px 0 32px rgba(0,0,0,0.25)',
            }}
          >
            <CandleChart
              sym={selected.sym}
              bars={chartBars}
              snap={selected}
              onClose={() => { setSelected(null); setChartBars([]); }}
            />
          </div>
        )}
      </div>
    </div>
  );
}
