import { NextRequest, NextResponse } from 'next/server';
import { cacheGet, cacheSet, cacheDel, KEYS, TTL } from '@/lib/cache';
import { DEFAULT_TICKERS } from '@/lib/constants';
import { validateTicker } from '@/lib/yahoo';
import { Ticker } from '@/types';

export async function GET() {
  try {
    const tickers = await cacheGet<Ticker[]>(KEYS.tickers) ?? DEFAULT_TICKERS;
    return NextResponse.json(tickers);
  } catch {
    return NextResponse.json(DEFAULT_TICKERS);
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json() as { sym: string; name?: string; group?: string };
    const sym = body.sym?.trim().toUpperCase();
    if (!sym) return NextResponse.json({ error: 'sym required' }, { status: 400 });

    const { valid, name } = await validateTicker(sym);
    if (!valid) return NextResponse.json({ error: 'Invalid ticker' }, { status: 400 });

    const tickers = await cacheGet<Ticker[]>(KEYS.tickers) ?? DEFAULT_TICKERS;
    if (tickers.find(t => t.sym === sym)) {
      return NextResponse.json({ error: 'Ticker already exists' }, { status: 409 });
    }

    const newTicker: Ticker = {
      sym,
      name:  body.name || name,
      group: (body.group as Ticker['group']) || 'custom',
    };

    tickers.push(newTicker);
    await cacheSet(KEYS.tickers, tickers, TTL.tickers);

    return NextResponse.json(newTicker, { status: 201 });
  } catch (err) {
    console.error('[POST /api/tickers]', err);
    return NextResponse.json({ error: 'Failed to add ticker' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const sym = new URL(req.url).searchParams.get('sym')?.toUpperCase();
    if (!sym) return NextResponse.json({ error: 'sym required' }, { status: 400 });

    const tickers = await cacheGet<Ticker[]>(KEYS.tickers) ?? DEFAULT_TICKERS;
    const updated = tickers.filter(t => t.sym !== sym);
    await cacheSet(KEYS.tickers, updated, TTL.tickers);
    await cacheDel(KEYS.chart(sym));

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('[DELETE /api/tickers]', err);
    return NextResponse.json({ error: 'Failed to remove ticker' }, { status: 500 });
  }
}
