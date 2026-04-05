import { persistColor } from '@/lib/quadrant';

interface PersistBadgeProps {
  persist: number;
}

export function PersistBadge({ persist }: PersistBadgeProps) {
  const color = persistColor(persist);

  return (
    <span
      className="inline-flex items-center rounded font-mono font-medium leading-none"
      style={{
        background: `${color}22`,
        border:     `1px solid ${color}44`,
        color:       color,
        fontSize:    '11px',
        padding:     '3px 6px',
      }}
    >
      {persist}d
    </span>
  );
}
