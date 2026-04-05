'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { ADLBar, SymbolSnapshot } from '@/types';
import { SignalBadge } from '@/components/dashboard/SignalBadge';
import { PersistBadge } from '@/components/dashboard/PersistBadge';
import { formatAdlMom } from '@/lib/quadrant';
import { X } from 'lucide-react';
import { clsx } from 'clsx';

interface CandleChartProps {
  sym:     string;
  bars:    ADLBar[];
  snap:    SymbolSnapshot;
  onClose: () => void;
}

type Period = 30 | 90 | 180 | 252 | 504;
const PERIODS: { label: string; value: Period }[] = [
  { label: '1M', value: 30 },
  { label: '3M', value: 90 },
  { label: '6M', value: 180 },
  { label: '1Y', value: 252 },
  { label: '2Y', value: 504 },
];

const PAD_L = 10;
const PAD_R = 55; // room for Y-axis labels

function calcSMA(bars: ADLBar[], len: number): (number | null)[] {
  return bars.map((_, i) => {
    if (i < len - 1) return null;
    const slice = bars.slice(i - len + 1, i + 1);
    return slice.reduce((s, b) => s + b.close, 0) / len;
  });
}

function drawCandlePane(
  canvas: HTMLCanvasElement,
  bars: ADLBar[],
  hoverIdx: number | null
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const W = canvas.width, H = canvas.height;
  ctx.clearRect(0, 0, W, H);

  if (!bars.length) return;

  const sma20 = calcSMA(bars, 20);
  const sma50 = calcSMA(bars, 50);

  const hi  = Math.max(...bars.map(b => b.high));
  const lo  = Math.min(...bars.map(b => b.low));
  const pad = (hi - lo) * 0.05;
  const yHi = hi + pad, yLo = lo - pad;

  const usableW = W - PAD_L - PAD_R;
  const bw      = usableW / bars.length;
  const xOf     = (i: number) => PAD_L + i * bw + bw / 2;
  const yOf     = (v: number) => ((yHi - v) / (yHi - yLo)) * H;

  // Gridlines
  ctx.strokeStyle = 'rgba(61,79,99,0.4)';
  ctx.lineWidth = 0.5;
  for (let g = 0; g <= 4; g++) {
    const y = (H / 4) * g;
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W - PAD_R + 8, y); ctx.stroke();
    const price = yHi - (g / 4) * (yHi - yLo);
    ctx.fillStyle = 'rgba(124,141,166,0.7)';
    ctx.font = '9px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(price.toFixed(2), W - PAD_R + 12, y + 3);
  }

  // Candles
  bars.forEach((b, i) => {
    const up    = b.close >= b.open;
    const color = up ? '#00C853' : '#E53935';
    const x     = xOf(i);
    const openY = yOf(b.open);
    const cloY  = yOf(b.close);
    const hiY   = yOf(b.high);
    const loY   = yOf(b.low);
    const bodyW = Math.max(bw * 0.6, 1);

    // Wick
    ctx.strokeStyle = color;
    ctx.lineWidth   = 1;
    ctx.beginPath();
    ctx.moveTo(x, hiY);
    ctx.lineTo(x, loY);
    ctx.stroke();

    // Body
    const bodyTop = Math.min(openY, cloY);
    const bodyH   = Math.max(Math.abs(cloY - openY), 1);
    ctx.fillStyle = up ? color : `${color}99`;
    ctx.fillRect(x - bodyW / 2, bodyTop, bodyW, bodyH);
  });

  // Signal markers (quad 2 or 3) — triangle below candle low
  bars.forEach((b, i) => {
    if (b.quad !== 2 && b.quad !== 3) return;
    const x = xOf(i);
    const y = yOf(b.low) + 6;
    ctx.fillStyle = '#00C853';
    ctx.beginPath();
    ctx.moveTo(x, y + 6);
    ctx.lineTo(x - 4, y);
    ctx.lineTo(x + 4, y);
    ctx.closePath();
    ctx.fill();
  });

  // SMA 20 — orange solid
  ctx.strokeStyle = '#FF9800';
  ctx.lineWidth   = 1.2;
  ctx.setLineDash([]);
  ctx.beginPath();
  let started = false;
  sma20.forEach((v, i) => {
    if (v === null) return;
    const x = xOf(i), y = yOf(v);
    if (!started) { ctx.moveTo(x, y); started = true; }
    else ctx.lineTo(x, y);
  });
  ctx.stroke();

  // SMA 50 — blue dashed
  ctx.strokeStyle = '#2196F3';
  ctx.lineWidth   = 1.2;
  ctx.setLineDash([3, 2]);
  ctx.beginPath();
  started = false;
  sma50.forEach((v, i) => {
    if (v === null) return;
    const x = xOf(i), y = yOf(v);
    if (!started) { ctx.moveTo(x, y); started = true; }
    else ctx.lineTo(x, y);
  });
  ctx.stroke();
  ctx.setLineDash([]);

  // Crosshair
  if (hoverIdx !== null && hoverIdx >= 0 && hoverIdx < bars.length) {
    const x = xOf(hoverIdx);
    ctx.strokeStyle = 'rgba(255,255,255,0.2)';
    ctx.lineWidth = 0.5;
    ctx.setLineDash([3, 3]);
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
    ctx.setLineDash([]);
  }

  // X-axis date labels
  ctx.fillStyle = 'rgba(124,141,166,0.7)';
  ctx.font = '9px monospace';
  ctx.textAlign = 'center';
  const step = Math.max(Math.floor(bars.length / 6), 1);
  bars.forEach((b, i) => {
    if (i % step !== 0) return;
    const d = new Date(b.date);
    const label = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    ctx.fillText(label, xOf(i), H - 2);
  });
}

function drawVolumePane(canvas: HTMLCanvasElement, bars: ADLBar[]) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const W = canvas.width, H = canvas.height;
  ctx.clearRect(0, 0, W, H);
  if (!bars.length) return;

  const maxVol  = Math.max(...bars.map(b => b.volume));
  const usableW = W - PAD_L - PAD_R;
  const bw      = usableW / bars.length;
  const xOf     = (i: number) => PAD_L + i * bw + bw / 2;

  bars.forEach((b, i) => {
    const up    = b.close >= b.open;
    const color = up ? '#00C85366' : '#E5393566';
    const x     = xOf(i);
    const barH  = (b.volume / maxVol) * H * 0.9;
    const barW  = Math.max(bw * 0.6, 1);
    ctx.fillStyle = color;
    ctx.fillRect(x - barW / 2, H - barH, barW, barH);
  });
}

function drawHLine(ctx: CanvasRenderingContext2D, y: number, color: string, dash: number[]) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth   = 0.8;
  ctx.setLineDash(dash);
  ctx.beginPath();
  ctx.moveTo(0, y);
  ctx.lineTo(ctx.canvas.width, y);
  ctx.stroke();
  ctx.restore();
}

function drawADLPane(canvas: HTMLCanvasElement, bars: ADLBar[]) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const W = canvas.width, H = canvas.height;
  ctx.clearRect(0, 0, W, H);
  if (!bars.length) return;

  // Use adlNormZ for a cross-stock comparable ±3σ scale
  const vals  = bars.map(b => b.adlNormZ ?? 0);
  const yMin  = -3;
  const yMax  = +3;
  const toY   = (v: number) => H - ((v - yMin) / (yMax - yMin)) * H;

  const usableW = W - PAD_L - PAD_R;
  const bw      = usableW / bars.length;
  const xOf     = (i: number) => PAD_L + i * bw + bw / 2;

  // Reference lines
  drawHLine(ctx, toY(0),  'rgba(255,255,255,0.15)', []);
  drawHLine(ctx, toY(1),  'rgba(0,200,83,0.25)',    [4, 3]);
  drawHLine(ctx, toY(-1), 'rgba(229,57,53,0.25)',   [4, 3]);

  // σ labels
  ctx.fillStyle = 'rgba(124,141,166,0.5)';
  ctx.font = '8px monospace';
  ctx.textAlign = 'left';
  ctx.fillText('+1σ', W - PAD_R + 4, toY(1) + 3);
  ctx.fillText(' 0',  W - PAD_R + 4, toY(0) + 3);
  ctx.fillText('-1σ', W - PAD_R + 4, toY(-1) + 3);

  // Fill area above/below zero
  const zeroY = toY(0);
  bars.forEach((v, i) => {
    if (vals[i] === 0) return;
    const x  = xOf(i);
    const y  = toY(vals[i]);
    const positive = vals[i] > 0;
    ctx.fillStyle = positive ? 'rgba(0,200,83,0.12)' : 'rgba(229,57,53,0.12)';
    ctx.fillRect(x - bw / 2, Math.min(y, zeroY), bw, Math.abs(y - zeroY));
  });

  // ADL Z-Score line
  ctx.strokeStyle = 'var(--adl-accent, #00d4f0)';
  ctx.lineWidth   = 1.5;
  ctx.setLineDash([]);
  let started = false;
  bars.forEach((_, i) => {
    if (vals[i] === 0 && bars[i].adlNormZ === null) return;
    const x = xOf(i), y = toY(vals[i]);
    if (!started) { ctx.beginPath(); ctx.moveTo(x, y); started = true; }
    else ctx.lineTo(x, y);
  });
  ctx.stroke();

  // Accent dots on quad 2/3
  bars.forEach((b, i) => {
    if (b.quad !== 2 && b.quad !== 3) return;
    ctx.fillStyle = '#00C85388';
    ctx.beginPath();
    ctx.arc(xOf(i), toY(vals[i]), 2.5, 0, Math.PI * 2);
    ctx.fill();
  });

  // Last Z value label
  const lastZ = vals[vals.length - 1];
  const lastY = toY(lastZ);
  ctx.fillStyle = 'var(--adl-accent, #00d4f0)';
  ctx.font = '9px monospace';
  ctx.textAlign = 'left';
  ctx.fillText(`${lastZ >= 0 ? '+' : ''}${lastZ.toFixed(2)}σ`, W - PAD_R + 4, Math.max(10, Math.min(H - 4, lastY)));
}

export function CandleChart({ sym, bars, snap, onClose }: CandleChartProps) {
  const [period,    setPeriod]    = useState<Period>(90);
  const [hoverIdx,  setHoverIdx]  = useState<number | null>(null);
  const [hoverBar,  setHoverBar]  = useState<ADLBar | null>(null);

  const candleRef = useRef<HTMLCanvasElement>(null);
  const volumeRef = useRef<HTMLCanvasElement>(null);
  const adlRef    = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const visibleBars = bars.slice(-period);

  const redraw = useCallback(() => {
    if (candleRef.current) drawCandlePane(candleRef.current, visibleBars, hoverIdx);
    if (volumeRef.current) drawVolumePane(volumeRef.current, visibleBars);
    if (adlRef.current)    drawADLPane(adlRef.current, visibleBars);
  }, [visibleBars, hoverIdx]);

  // Resize observer
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const observer = new ResizeObserver(() => {
      const w = container.clientWidth;
      [candleRef, volumeRef, adlRef].forEach(ref => {
        if (!ref.current) return;
        const h = ref.current.parentElement?.clientHeight ?? ref.current.height;
        ref.current.width  = w;
        ref.current.height = h;
      });
      redraw();
    });

    observer.observe(container);
    return () => observer.disconnect();
  }, [redraw]);

  useEffect(() => { redraw(); }, [redraw]);

  function handleMouseMove(e: React.MouseEvent<HTMLCanvasElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const x    = e.clientX - rect.left - PAD_L;
    const bw   = (rect.width - PAD_L - PAD_R) / visibleBars.length;
    const idx  = Math.max(0, Math.min(visibleBars.length - 1, Math.floor(x / bw)));
    setHoverIdx(idx);
    setHoverBar(visibleBars[idx] ?? null);
  }

  function handleMouseLeave() {
    setHoverIdx(null);
    setHoverBar(null);
  }

  const displayBar = hoverBar ?? visibleBars[visibleBars.length - 1];

  function volLabel(v: number): string {
    if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(1)}M`;
    if (v >= 1_000)     return `${(v / 1_000).toFixed(0)}K`;
    return String(v);
  }

  return (
    <div
      className="flex flex-col h-full"
      style={{ background: 'var(--bg-surface)' }}
    >
      {/* Topbar */}
      <div
        className="flex items-center gap-3 px-4 py-3 border-b shrink-0"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        <button
          onClick={onClose}
          className="flex items-center justify-center w-7 h-7 rounded-md transition-colors hover:bg-white/10"
          style={{ color: 'var(--text-muted)' }}
        >
          <X size={14} />
        </button>
        <span
          className="font-mono text-base font-bold"
          style={{ color: 'var(--text-primary)' }}
        >
          {sym}
        </span>
        <span
          className="text-sm"
          style={{ color: 'var(--text-muted)' }}
        >
          {snap.name}
        </span>
        <div className="ml-auto flex items-center gap-2">
          <span
            className="font-mono text-sm font-semibold"
            style={{ color: 'var(--text-primary)' }}
          >
            ${snap.price.toFixed(2)}
          </span>
          <span
            className="font-mono text-xs px-1.5 py-0.5 rounded"
            style={{
              background: snap.priceRoc >= 0 ? '#00C85322' : '#E5393522',
              color:      snap.priceRoc >= 0 ? '#00C853'   : '#E53935',
            }}
          >
            {snap.priceRoc >= 0 ? '+' : ''}{snap.priceRoc.toFixed(2)}%
          </span>
        </div>
      </div>

      {/* Period selector + signal */}
      <div
        className="flex items-center gap-2 px-4 py-2 border-b shrink-0"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        <div className="flex gap-1">
          {PERIODS.map(p => (
            <button
              key={p.value}
              onClick={() => setPeriod(p.value)}
              className="px-2.5 py-1 rounded text-xs font-mono transition-colors"
              style={{
                background: period === p.value ? 'var(--adl-accent)' : 'transparent',
                color:      period === p.value ? 'var(--bg-base)'    : 'var(--text-muted)',
                border:     `1px solid ${period === p.value ? 'var(--adl-accent)' : 'var(--border-subtle)'}`,
              }}
            >
              {p.label}
            </button>
          ))}
        </div>
        <div className="ml-auto flex items-center gap-2">
          <SignalBadge quad={snap.quad} size="sm" />
          <PersistBadge persist={snap.persist} />
        </div>
      </div>

      {/* Charts */}
      <div ref={containerRef} className="flex flex-col flex-1 min-h-0">

        {/* Pane 1 — Price (flex 5) */}
        <div
          className="relative"
          style={{ flex: 5, borderBottom: '1px solid var(--border-subtle)' }}
        >
          <div
            className="absolute top-1 left-2 text-[9px] font-mono flex gap-2 z-10"
            style={{ color: 'var(--text-muted)' }}
          >
            <span>Price</span>
            <span style={{ color: '#FF9800' }}>SMA20</span>
            <span style={{ color: '#2196F3' }}>SMA50</span>
            {displayBar && (
              <span className="ml-2" style={{ color: 'var(--text-secondary)' }}>
                O:{displayBar.open.toFixed(2)} H:{displayBar.high.toFixed(2)} L:{displayBar.low.toFixed(2)} C:{displayBar.close.toFixed(2)}
              </span>
            )}
          </div>
          <canvas
            ref={candleRef}
            className="w-full h-full block"
            style={{ cursor: 'crosshair' }}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
          />
        </div>

        {/* Pane 2 — Volume (flex 1) */}
        <div
          className="relative"
          style={{ flex: 1, borderBottom: '1px solid var(--border-subtle)' }}
        >
          <div
            className="absolute top-1 left-2 text-[9px] font-mono flex gap-2 z-10"
            style={{ color: 'var(--text-muted)' }}
          >
            <span>Volume</span>
            {displayBar && (
              <span style={{ color: 'var(--text-secondary)' }}>
                {volLabel(displayBar.volume)}
              </span>
            )}
          </div>
          <canvas ref={volumeRef} className="w-full h-full block" />
        </div>

        {/* Pane 3 — ADL (flex 2) */}
        <div className="relative" style={{ flex: 2 }}>
          <div
            className="absolute top-1 left-2 text-[9px] font-mono z-10"
            style={{ color: 'var(--text-muted)' }}
          >
            ADL Z-Score (±3σ normalized)
          </div>
          <canvas ref={adlRef} className="w-full h-full block" />
        </div>
      </div>

      {/* Stats bar */}
      <div
        className="grid grid-cols-6 border-t shrink-0"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        {[
          {
            label: 'Signal',
            value: <SignalBadge quad={snap.quad} size="sm" />,
          },
          {
            label: 'Persist',
            value: <PersistBadge persist={snap.persist} />,
          },
          {
            label: 'Price ROC',
            value: (
              <span
                className="font-mono text-xs"
                style={{ color: snap.priceRoc >= 0 ? '#00C853' : '#E53935' }}
              >
                {snap.priceRoc >= 0 ? '+' : ''}{snap.priceRoc.toFixed(2)}%
              </span>
            ),
          },
          {
            label: 'ADL ROC',
            value: (
              <span
                className="font-mono text-xs"
                style={{ color: snap.adlRoc >= 0 ? '#00C853' : '#E53935' }}
              >
                {snap.adlRoc >= 0 ? '+' : ''}{snap.adlRoc.toFixed(2)}%
              </span>
            ),
          },
          {
            label: 'ADL Mom',
            value: (
              <span
                className="font-mono text-xs"
                style={{ color: snap.adlMom >= 0 ? '#00C853' : '#E53935' }}
              >
                {formatAdlMom(snap.adlMom)}
              </span>
            ),
          },
          {
            label: 'Rank',
            value: (
              <span
                className="font-mono text-xs font-semibold"
                style={{
                  color: snap.rank === 1 ? '#FFD600'
                       : snap.rank <= 3 ? '#00e5ff'
                       : snap.rank <= 5 ? '#00C853'
                       : 'var(--text-secondary)',
                }}
              >
                #{snap.rank}
              </span>
            ),
          },
        ].map(cell => (
          <div
            key={cell.label}
            className="flex flex-col items-center justify-center gap-0.5 py-2 px-2"
            style={{ borderRight: '1px solid var(--border-subtle)' }}
          >
            <span
              className="text-[9px] uppercase tracking-wider"
              style={{ color: 'var(--text-muted)' }}
            >
              {cell.label}
            </span>
            {cell.value}
          </div>
        ))}
      </div>
    </div>
  );
}
