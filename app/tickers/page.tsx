import { TopBar } from '@/components/layout/TopBar';
import { TickerManager } from '@/components/ticker-manager/TickerManager';

export default function TickersPage() {
  return (
    <div className="flex flex-col min-h-screen" style={{ background: 'var(--bg-base)' }}>
      <TopBar title="Ticker Manager" />

      <div className="flex-1 p-4">
        <div
          className="max-w-2xl mx-auto rounded-md overflow-hidden"
          style={{ border: '1px solid var(--border-subtle)', background: 'var(--bg-surface)' }}
        >
          <TickerManager />
        </div>
      </div>
    </div>
  );
}
