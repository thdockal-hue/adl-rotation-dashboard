import { NextResponse } from 'next/server';
import { cacheGet, cacheSet, cacheDel, KEYS, TTL } from '@/lib/cache';
import { DEFAULT_TICKERS } from '@/lib/constants';
import { fetchOHLCV } from '@/lib/yahoo';
import { calcADLSeries } from '@/lib/adl';
import { DashboardData, SymbolSnapshot, Ticker } from '@/types';

const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));

export async function POST() {
  try {
    const tickers = await cacheGet<Ticker[]>(KEYS.tickers) ?? DEFAULT_TICKERS;
    const snapshots: SymbolSnapshot[] = [];

    // Invalidate dashboard cache first
    await cacheDel(KEYS.dashboard);

    for (let i = 0; i < tickers.length; i++) {
      const ticker = tickers[i];
      try {
        const bars = await fetchOHLCV(ticker.sym);
        if (bars.length < 21) continue;

        const adlBars = calcADLSeries(bars);
        await cacheSet(KEYS.chart(ticker.sym), adlBars, TTL.chart);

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
      } catch (err) {
        console.error(`[refresh] Failed for ${ticker.sym}:`, err);
      }

      if (i < tickers.length - 1) await sleep(300);
    }

    // Rank by ADL momentum descending
    snapshots.sort((a, b) => b.adlMom - a.adlMom);
    snapshots.forEach((s, idx) => { s.rank = idx + 1; });

    const data: DashboardData = { snapshots, updatedAt: new Date().toISOString() };
    await cacheSet(KEYS.dashboard, data, TTL.dashboard);

    return NextResponse.json({ ok: true, count: snapshots.length, updatedAt: data.updatedAt });
  } catch (err) {
    console.error('[/api/refresh]', err);
    return NextResponse.json({ error: 'Refresh failed' }, { status: 500 });
  }
}
