import { NextResponse } from 'next/server';
import { cacheGet, cacheSet, KEYS, TTL } from '@/lib/cache';
import { DEFAULT_TICKERS } from '@/lib/constants';
import { fetchAllTickers } from '@/lib/yahoo';
import { calcADLSeries } from '@/lib/adl';
import { DashboardData, SymbolSnapshot, Ticker } from '@/types';

async function buildSnapshots(tickers: Ticker[]): Promise<DashboardData> {
  const ohlcvMap = await fetchAllTickers(tickers);
  const snapshots: SymbolSnapshot[] = [];

  for (const ticker of tickers) {
    const bars = ohlcvMap.get(ticker.sym);
    if (!bars || bars.length < 21) continue;

    const adlBars = calcADLSeries(bars);
    const last = adlBars[adlBars.length - 1];

    if (last.quad === null || last.priceRoc === null || last.adlRoc === null || last.adlMom === null) continue;

    snapshots.push({
      sym:       ticker.sym,
      name:      ticker.name,
      group:     ticker.group,
      price:     last.close,
      priceRoc:  last.priceRoc,
      adlRoc:    last.adlRoc,
      adlMom:    last.adlMom,
      quad:      last.quad,
      persist:   last.persist,
      rank:      0,
      updatedAt: new Date().toISOString(),
      priceRocZ: last.priceRocZ ?? 0,
      adlRocZ:   last.adlRocZ  ?? 0,
    });
  }

  // Rank by ADL momentum descending
  snapshots.sort((a, b) => b.adlMom - a.adlMom);
  snapshots.forEach((s, i) => { s.rank = i + 1; });

  return { snapshots, updatedAt: new Date().toISOString() };
}

export async function GET() {
  try {
    const cached = await cacheGet<DashboardData>(KEYS.dashboard);
    if (cached) return NextResponse.json(cached);

    // Cache miss — fetch fresh
    const tickerList = await cacheGet<Ticker[]>(KEYS.tickers) ?? DEFAULT_TICKERS;
    const data = await buildSnapshots(tickerList);
    await cacheSet(KEYS.dashboard, data, TTL.dashboard);

    return NextResponse.json(data);
  } catch (err) {
    console.error('[/api/dashboard]', err);
    return NextResponse.json({ error: 'Failed to load dashboard data' }, { status: 500 });
  }
}
