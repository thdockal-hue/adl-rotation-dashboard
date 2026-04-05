import { Redis } from '@upstash/redis';

const TTL_DASHBOARD = 60 * 15;       // 15 minutes
const TTL_CHART     = 60 * 60;       // 1 hour
const TTL_TICKERS   = 60 * 60 * 24;  // 24 hours

let redis: Redis | null = null;

function getRedis(): Redis {
  if (!redis) {
    redis = new Redis({
      url:   process.env.KV_REST_API_URL!,
      token: process.env.KV_REST_API_TOKEN!,
    });
  }
  return redis;
}

export async function cacheGet<T>(key: string): Promise<T | null> {
  try {
    const val = await getRedis().get<T>(key);
    return val ?? null;
  } catch {
    return null;
  }
}

export async function cacheSet<T>(key: string, value: T, ttl: number): Promise<void> {
  try {
    await getRedis().set(key, value, { ex: ttl });
  } catch {
    // fail silently — cache is best-effort
  }
}

export async function cacheDel(key: string): Promise<void> {
  try {
    await getRedis().del(key);
  } catch {
    // fail silently
  }
}

export const KEYS = {
  dashboard:  'dashboard:snapshot',
  chart:      (sym: string) => `chart:${sym}`,
  tickers:    'tickers:list',
};

export const TTL = {
  dashboard: TTL_DASHBOARD,
  chart:     TTL_CHART,
  tickers:   TTL_TICKERS,
};
