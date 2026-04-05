'use client';

import { useState, useEffect } from 'react';
import {
  DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors, DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy,
  useSortable, arrayMove,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, X } from 'lucide-react';
import { Ticker } from '@/types';
import { TICKER_GROUPS } from '@/lib/constants';
import { TickerSearch } from './TickerSearch';

function SortableItem({ ticker, onRemove }: { ticker: Ticker; onRemove: () => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: ticker.sym,
  });

  return (
    <div
      ref={setNodeRef}
      style={{
        transform:   CSS.Transform.toString(transform),
        transition,
        opacity:     isDragging ? 0.5 : 1,
        background:  isDragging ? 'var(--bg-elevated)' : 'transparent',
        borderBottom: '1px solid var(--border-subtle)',
      }}
      className="flex items-center gap-2 px-4 py-2"
    >
      <button
        {...attributes}
        {...listeners}
        className="cursor-grab active:cursor-grabbing"
        style={{ color: 'var(--text-muted)' }}
      >
        <GripVertical size={14} />
      </button>
      <span
        className="font-mono text-xs font-semibold w-14"
        style={{ color: 'var(--text-primary)' }}
      >
        {ticker.sym}
      </span>
      <span className="text-xs flex-1" style={{ color: 'var(--text-secondary)' }}>
        {ticker.name}
      </span>
      <span
        className="text-[10px] px-1.5 py-0.5 rounded"
        style={{
          background: `${TICKER_GROUPS[ticker.group]?.color ?? '#546E7A'}22`,
          color:       TICKER_GROUPS[ticker.group]?.color ?? '#546E7A',
          border:      `1px solid ${TICKER_GROUPS[ticker.group]?.color ?? '#546E7A'}44`,
        }}
      >
        {TICKER_GROUPS[ticker.group]?.label ?? ticker.group}
      </span>
      <button
        onClick={onRemove}
        className="ml-2 transition-colors hover:text-red-400"
        style={{ color: 'var(--text-muted)' }}
      >
        <X size={14} />
      </button>
    </div>
  );
}

export function TickerManager() {
  const [tickers, setTickers] = useState<Ticker[]>([]);
  const [loading, setLoading] = useState(true);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  useEffect(() => {
    fetch('/api/tickers')
      .then(r => r.json())
      .then(data => setTickers(data))
      .finally(() => setLoading(false));
  }, []);

  async function handleRemove(sym: string) {
    await fetch(`/api/tickers?sym=${sym}`, { method: 'DELETE' });
    setTickers(prev => prev.filter(t => t.sym !== sym));
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    setTickers(prev => {
      const oldIdx = prev.findIndex(t => t.sym === active.id);
      const newIdx = prev.findIndex(t => t.sym === over.id);
      return arrayMove(prev, oldIdx, newIdx);
    });
  }

  function handleAdd(ticker: Ticker) {
    setTickers(prev => [...prev, ticker]);
  }

  if (loading) {
    return (
      <div className="p-4 space-y-2">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="skeleton h-8 rounded" />
        ))}
      </div>
    );
  }

  // Group tickers
  const groups = Object.keys(TICKER_GROUPS);
  const byGroup: Record<string, Ticker[]> = {};
  for (const t of tickers) {
    const g = t.group;
    if (!byGroup[g]) byGroup[g] = [];
    byGroup[g].push(t);
  }

  return (
    <div>
      <TickerSearch onAdd={handleAdd} />

      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={tickers.map(t => t.sym)} strategy={verticalListSortingStrategy}>
          {groups.map(g => {
            const items = byGroup[g];
            if (!items?.length) return null;
            const meta = TICKER_GROUPS[g];
            return (
              <div key={g}>
                <div
                  className="px-4 py-2 text-[10px] uppercase tracking-wider font-semibold"
                  style={{
                    color:      meta.color,
                    background: `${meta.color}0d`,
                    borderBottom: '1px solid var(--border-subtle)',
                  }}
                >
                  {meta.label} ({items.length})
                </div>
                {items.map(t => (
                  <SortableItem
                    key={t.sym}
                    ticker={t}
                    onRemove={() => handleRemove(t.sym)}
                  />
                ))}
              </div>
            );
          })}
        </SortableContext>
      </DndContext>
    </div>
  );
}
