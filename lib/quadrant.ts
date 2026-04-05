import { QuadrantId } from '@/types';
import { QUAD_COLORS, QUAD_LABELS, QUAD_EMOJI, Z_UP_MIN, ADL_Z_MIN, ATR_MULT } from './constants';

// ── Z-Score classifier ────────────────────────────────────

export function classifyQuadrant(
  priceRocZ: number,
  adlRocZ:   number,
  priceRoc:  number,
  atrPct:    number
): QuadrantId {
  let priceUp   = priceRocZ >  Z_UP_MIN;
  let priceDown = priceRocZ < -Z_UP_MIN;
  let priceFlat = !priceUp && !priceDown;

  // Secondary ATR check: if Z says flat but raw move is large vs ATR, override
  if (priceFlat) {
    const atrFlat = Math.abs(priceRoc) < atrPct * ATR_MULT;
    if (!atrFlat) {
      priceFlat = false;
      priceUp   = priceRoc > 0;
      priceDown = priceRoc < 0;
    }
  }

  const adlUp = adlRocZ > ADL_Z_MIN;

  if (priceUp   && adlUp)  return 1;  // Confirmed Up
  if (priceFlat && adlUp)  return 2;  // Silent Accum
  if (priceDown && adlUp)  return 3;  // Bull Diverge
  if (priceUp   && !adlUp) return 5;  // Bear Diverge
  if (priceFlat && !adlUp) return 6;  // Silent Dist
  if (priceDown && !adlUp) return 7;  // Confirmed Dn
  return 4;                           // Neutral
}

// ── Display helpers ───────────────────────────────────────

export function quadrantColor(id: QuadrantId | null): string {
  if (id === null) return '#546E7A';
  return QUAD_COLORS[id] ?? '#546E7A';
}

export function quadrantLabel(id: QuadrantId | null): string {
  if (id === null) return 'N/A';
  return QUAD_LABELS[id] ?? 'N/A';
}

export function quadrantEmoji(id: QuadrantId | null): string {
  if (id === null) return '⬜';
  return QUAD_EMOJI[id] ?? '⬜';
}

export function persistColor(persist: number): string {
  if (persist >= 10) return '#FFD600';
  if (persist >= 5)  return 'var(--adl-accent)';
  return '#546E7A';
}

export function priceArrow(roc: number | null): string {
  if (roc === null) return '→';
  if (roc >  3)   return '↑↑';
  if (roc >  0.5) return '↑';
  if (roc < -3)   return '↓↓';
  if (roc < -0.5) return '↓';
  return '→';
}

export function formatAdlMom(mom: number | null): string {
  if (mom === null) return '—';
  const abs  = Math.abs(mom);
  const sign = mom >= 0 ? '+' : '-';
  if (abs >= 1_000_000_000) return `${sign}${(abs / 1_000_000_000).toFixed(1)}B`;
  if (abs >= 1_000_000)     return `${sign}${(abs / 1_000_000).toFixed(1)}M`;
  if (abs >= 1_000)         return `${sign}${(abs / 1_000).toFixed(1)}K`;
  return `${sign}${abs.toFixed(0)}`;
}

export function formatZ(z: number | null): string {
  if (z === null) return '—';
  return `${z >= 0 ? '+' : ''}${z.toFixed(2)}σ`;
}
