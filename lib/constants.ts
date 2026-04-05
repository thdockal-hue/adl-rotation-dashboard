import { Ticker } from '@/types';

// ── Z-Score normalization constants ──────────────────────
export const NORM_LEN  = 50;   // rolling window for mean/stdev
export const Z_FLAT_LO = 0.5;  // |priceRocZ| < 0.5σ → flat
export const Z_UP_MIN  = 0.5;  // priceRocZ > 0.5σ → up
export const ADL_Z_MIN = 0.0;  // adlRocZ > 0 → ADL rising
export const ATR_LEN   = 14;   // bars for ATR
export const ATR_MULT  = 0.5;  // flat only if |priceRoc| < ATR% * 0.5

export const DEFAULT_TICKERS: Ticker[] = [
  // ── GROUP 1: US Sector ETFs (SPDR) ──────────────────────
  { sym: 'XLK',  name: 'Technology',          group: 'sector' },
  { sym: 'XLF',  name: 'Financials',          group: 'sector' },
  { sym: 'XLC',  name: 'Comm. Services',      group: 'sector' },
  { sym: 'XLY',  name: 'Cons. Discret.',      group: 'sector' },
  { sym: 'XLI',  name: 'Industrials',         group: 'sector' },
  { sym: 'XLB',  name: 'Materials',           group: 'sector' },
  { sym: 'XLE',  name: 'Energy',              group: 'sector' },
  { sym: 'XLRE', name: 'Real Estate',         group: 'sector' },
  { sym: 'XLV',  name: 'Health Care',         group: 'sector' },
  { sym: 'XLP',  name: 'Cons. Staples',       group: 'sector' },
  { sym: 'XLU',  name: 'Utilities',           group: 'sector' },

  // ── GROUP 2: Thematic / Specialty ETFs ──────────────────
  { sym: 'SMH',  name: 'Semiconductors',      group: 'thematic' },
  { sym: 'SOXX', name: 'Semis (iShares)',     group: 'thematic' },
  { sym: 'IBB',  name: 'Biotech',             group: 'thematic' },
  { sym: 'IYT',  name: 'Transportation',      group: 'thematic' },
  { sym: 'KRE',  name: 'Reg. Banks',          group: 'thematic' },
  { sym: 'IYR',  name: 'Real Est. (iSh)',     group: 'thematic' },
  { sym: 'XOP',  name: 'Oil & Gas E&P',       group: 'thematic' },
  { sym: 'IYZ',  name: 'Telecom',             group: 'thematic' },
  { sym: 'ARKK', name: 'ARK Innovation',      group: 'thematic' },
  { sym: 'ITB',  name: 'Homebuilders',        group: 'thematic' },

  // ── GROUP 3: Precious Metals ─────────────────────────────
  { sym: 'GLD',  name: 'Gold (SPDR)',         group: 'metal' },
  { sym: 'IAU',  name: 'Gold (iShares)',      group: 'metal' },
  { sym: 'SLV',  name: 'Silver (iShares)',    group: 'metal' },
  { sym: 'SIVR', name: 'Silver (Aberdeen)',   group: 'metal' },
  { sym: 'PPLT', name: 'Platinum',            group: 'metal' },
  { sym: 'PALL', name: 'Palladium',           group: 'metal' },

  // ── GROUP 4: Miners & Critical Materials ────────────────
  { sym: 'GDX',  name: 'Gold Miners',         group: 'miner' },
  { sym: 'GDXJ', name: 'Gold Miners Jr.',     group: 'miner' },
  { sym: 'COPX', name: 'Copper Miners',       group: 'miner' },
  { sym: 'CPER', name: 'Copper (ETP)',        group: 'miner' },
  { sym: 'REMX', name: 'Rare Earth Metals',   group: 'miner' },
  { sym: 'MP',   name: 'MP Materials',        group: 'miner' },
  { sym: 'LTHM', name: 'Lithium & Battery',   group: 'miner' },
  { sym: 'LIT',  name: 'Lithium & EV',        group: 'miner' },
  { sym: 'PICK', name: 'Diversif. Miners',    group: 'miner' },

  // ── GROUP 5: Broad Market & Factors ─────────────────────
  { sym: 'SPY',  name: 'S&P 500',             group: 'broad' },
  { sym: 'QQQ',  name: 'Nasdaq 100',          group: 'broad' },
  { sym: 'IWM',  name: 'Russell 2000',        group: 'broad' },
  { sym: 'DIA',  name: 'Dow Jones',           group: 'broad' },
  { sym: 'VTI',  name: 'Total Market',        group: 'broad' },
  { sym: 'EFA',  name: 'Intl Developed',      group: 'broad' },
  { sym: 'EEM',  name: 'Emerging Markets',    group: 'broad' },
  { sym: 'HYG',  name: 'High Yield Bonds',    group: 'broad' },

  // ── GROUP 6: Macro / Volatility / Hedge ─────────────────
  { sym: 'TLT',  name: '20Y Treasury',        group: 'macro' },
  { sym: 'IEF',  name: '7-10Y Treasury',      group: 'macro' },
  { sym: 'UUP',  name: 'USD Bull',            group: 'macro' },
  { sym: 'USO',  name: 'Crude Oil',           group: 'macro' },
  { sym: 'UNG',  name: 'Natural Gas',         group: 'macro' },
  { sym: 'VXX',  name: 'VIX Short-Term',      group: 'macro' },
];

export const TICKER_GROUPS: Record<string, { label: string; color: string }> = {
  sector:   { label: 'US Sectors',             color: '#1565C0' },
  thematic: { label: 'Thematic / Specialty',   color: '#7B1FA2' },
  metal:    { label: 'Precious Metals',         color: '#FFD600' },
  miner:    { label: 'Miners & Critical Mat.',  color: '#FF6F00' },
  broad:    { label: 'Broad Market & Factors',  color: '#00C853' },
  macro:    { label: 'Macro / Volatility',      color: '#E53935' },
  custom:   { label: 'Custom',                  color: '#00e5ff' },
};

export const QUAD_COLORS: Record<number, string> = {
  1: '#1565C0',
  2: '#00C853',
  3: '#FFD600',
  4: '#546E7A',
  5: '#FF6F00',
  6: '#E53935',
  7: '#7B1FA2',
};

export const QUAD_LABELS: Record<number, string> = {
  1: 'Confirmed Up',
  2: 'Silent Accum',
  3: 'Bull Diverge',
  4: 'Neutral',
  5: 'Bear Diverge',
  6: 'Silent Dist',
  7: 'Confirmed Dn',
};

export const QUAD_EMOJI: Record<number, string> = {
  1: '✅', 2: '🟢', 3: '🟡', 4: '⬜', 5: '🔴', 6: '🟠', 7: '❌',
};
