import { NextRequest, NextResponse } from 'next/server';
import { cacheGet, cacheSet, KEYS, TTL } from '@/lib/cache';
import { fetchOHLCV } from '@/lib/yahoo';
import { calcADLSeries } from '@/lib/adl';
import { ADLBar } from '@/types';

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ sym: string }> }
) {
  const { sym } = await params;
  const upper = sym.toUpperCase();

  try {
    const cached = await cacheGet<ADLBar[]>(KEYS.chart(upper));
    if (cached) return NextResponse.json(cached);

    const bars = await fetchOHLCV(upper, '1y');
    if (!bars.length) {
      return NextResponse.json({ error: 'No data for symbol' }, { status: 404 });
    }

    const adlBars = calcADLSeries(bars);
    await cacheSet(KEYS.chart(upper), adlBars, TTL.chart);

    return NextResponse.json(adlBars);
  } catch (err) {
    console.error(`[/api/chart/${upper}]`, err);
    return NextResponse.json({ error: 'Failed to load chart data' }, { status: 500 });
  }
}
