export type QuadrantId = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export interface OHLCVBar {
  date:   string;   // ISO date
  open:   number;
  high:   number;
  low:    number;
  close:  number;
  volume: number;
}

export interface ADLBar extends OHLCVBar {
  mfm:       number;
  mfv:       number;
  adl:       number;
  priceRoc:  number | null;
  adlRoc:    number | null;
  adlMom:    number | null;
  quad:      QuadrantId | null;
  persist:   number;
  // Z-Score normalization
  priceRocZ: number | null;
  adlRocZ:   number | null;
  adlNormZ:  number | null;
  atrPct:    number | null;
}

export interface SymbolSnapshot {
  sym:       string;
  name:      string;
  group:     string;
  price:     number;
  priceRoc:  number;
  adlRoc:    number;
  adlMom:    number;
  quad:      QuadrantId;
  persist:   number;
  rank:      number;
  updatedAt: string;
  // Z-Score normalization
  priceRocZ: number;
  adlRocZ:   number;
}

export interface Ticker {
  sym:   string;
  name:  string;
  group: 'sector' | 'metal' | 'miner' | 'thematic' | 'broad' | 'macro' | 'custom';
}

export interface DashboardData {
  snapshots:  SymbolSnapshot[];
  updatedAt:  string;
}
