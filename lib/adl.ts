import { OHLCVBar, ADLBar, QuadrantId } from '@/types';
import { NORM_LEN, ATR_LEN } from './constants';
import { classifyQuadrant } from './quadrant';

const ROC_LEN = 20;

// ── Rolling stat helpers ──────────────────────────────────

function rollingMean(values: number[], i: number, len: number): number {
  const slice = values.slice(Math.max(0, i - len + 1), i + 1)
                      .filter(v => v != null && !isNaN(v));
  if (slice.length === 0) return 0;
  return slice.reduce((a, b) => a + b, 0) / slice.length;
}

function rollingStd(values: number[], i: number, len: number, mean: number): number {
  const slice = values.slice(Math.max(0, i - len + 1), i + 1)
                      .filter(v => v != null && !isNaN(v));
  if (slice.length < 2) return 0;
  const variance = slice.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / slice.length;
  return Math.sqrt(variance);
}

function calcATRPercent(bars: OHLCVBar[], i: number, len: number): number {
  if (i === 0) return 0;
  let sum = 0, count = 0;
  for (let j = Math.max(1, i - len + 1); j <= i; j++) {
    const tr = Math.max(
      bars[j].high - bars[j].low,
      Math.abs(bars[j].high - bars[j - 1].close),
      Math.abs(bars[j].low  - bars[j - 1].close)
    );
    sum += tr;
    count++;
  }
  const atr = count > 0 ? sum / count : 0;
  return bars[i].close > 0 ? (atr / bars[i].close) * 100 : 0;
}

// ── Core calculation ──────────────────────────────────────

export function calcMFM(high: number, low: number, close: number): number {
  const denom = high - low;
  if (denom === 0) return 0;
  return ((close - low) - (high - close)) / denom;
}

export function calcADLSeries(bars: OHLCVBar[]): ADLBar[] {
  // Pass 1 — MFM + cumulative ADL
  let cumADL = 0;
  const result: ADLBar[] = bars.map(b => {
    const mfm = calcMFM(b.high, b.low, b.close);
    const mfv = mfm * b.volume;
    cumADL += mfv;
    return {
      ...b,
      mfm,
      mfv,
      adl:       cumADL,
      priceRoc:  null,
      adlRoc:    null,
      adlMom:    null,
      quad:      null,
      persist:   1,
      priceRocZ: null,
      adlRocZ:   null,
      adlNormZ:  null,
      atrPct:    null,
    };
  });

  // Pass 2 — raw ROC
  for (let i = ROC_LEN; i < result.length; i++) {
    const prev = result[i - ROC_LEN];
    result[i].priceRoc = (result[i].close - prev.close) / prev.close * 100;
    result[i].adlRoc   = prev.adl !== 0
      ? (result[i].adl - prev.adl) / Math.abs(prev.adl) * 100
      : 0;
    result[i].adlMom = result[i].adl - prev.adl;
  }

  // Pass 3 — Z-Score normalization + reclassify
  const priceRocs = result.map(b => b.priceRoc ?? 0);
  const adlRocs   = result.map(b => b.adlRoc   ?? 0);
  const adlLevels = result.map(b => b.adl);

  for (let i = NORM_LEN; i < result.length; i++) {
    const pMean = rollingMean(priceRocs, i, NORM_LEN);
    const pStd  = rollingStd(priceRocs,  i, NORM_LEN, pMean);
    result[i].priceRocZ = pStd > 0 ? (priceRocs[i] - pMean) / pStd : 0;

    const aMean = rollingMean(adlRocs, i, NORM_LEN);
    const aStd  = rollingStd(adlRocs,  i, NORM_LEN, aMean);
    result[i].adlRocZ = aStd > 0 ? (adlRocs[i] - aMean) / aStd : 0;

    const adlMean = rollingMean(adlLevels, i, NORM_LEN);
    const adlStd  = rollingStd(adlLevels,  i, NORM_LEN, adlMean);
    result[i].adlNormZ = adlStd > 0 ? (adlLevels[i] - adlMean) / adlStd : 0;

    result[i].atrPct = calcATRPercent(bars, i, ATR_LEN);

    result[i].quad = classifyQuadrant(
      result[i].priceRocZ!,
      result[i].adlRocZ!,
      result[i].priceRoc!,
      result[i].atrPct!
    );
  }

  // Pass 4 — persistence (after reclassification)
  let p = 1;
  for (let i = 1; i < result.length; i++) {
    p = result[i].quad === result[i - 1].quad ? p + 1 : 1;
    result[i].persist = p;
  }

  return result;
}
