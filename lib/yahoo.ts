import YahooFinanceClass from 'yahoo-finance2';
import { OHLCVBar } from '@/types';

// yahoo-finance2 v3: default export is a class, must instantiate
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const yf = new (YahooFinanceClass as any)();

const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));

export async function fetchOHLCV(sym: string, period: '1y' | '2y' = '1y'): Promise<OHLCVBar[]> {
  const period1 = new Date();
  period1.setFullYear(period1.getFullYear() - (period === '2y' ? 2 : 1));
  const period2 = new Date();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const rows: any[] = await yf.historical(sym, {
    period1: period1.toISOString().split('T')[0],
    period2: period2.toISOString().split('T')[0],
    interval: '1d',
  });

  return rows
    .filter((q: any) => q.open != null && q.high != null && q.low != null && q.close != null)
    .map((q: any) => ({
      date:   new Date(q.date).toISOString().split('T')[0],
      open:   q.open,
      high:   q.high,
      low:    q.low,
      close:  q.close,
      volume: q.volume ?? 0,
    }));
}

export async function validateTicker(sym: string): Promise<{ valid: boolean; name: string }> {
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const quote: any = await yf.quote(sym);
    return {
      valid: true,
      name:  quote.longName ?? quote.shortName ?? sym,
    };
  } catch {
    return { valid: false, name: '' };
  }
}

export async function fetchAllTickers(
  tickers: { sym: string }[],
  onProgress?: (sym: string, i: number, total: number) => void
): Promise<Map<string, OHLCVBar[]>> {
  const results = new Map<string, OHLCVBar[]>();

  for (let i = 0; i < tickers.length; i++) {
    const { sym } = tickers[i];
    onProgress?.(sym, i, tickers.length);
    try {
      const bars = await fetchOHLCV(sym);
      results.set(sym, bars);
    } catch {
      // Skip failed tickers — they'll stay stale in cache
    }
    if (i < tickers.length - 1) await sleep(300);
  }

  return results;
}
