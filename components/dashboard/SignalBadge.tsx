import { QuadrantId } from '@/types';
import { quadrantColor, quadrantLabel } from '@/lib/quadrant';

interface SignalBadgeProps {
  quad: QuadrantId | null;
  size?: 'sm' | 'md';
}

export function SignalBadge({ quad, size = 'md' }: SignalBadgeProps) {
  const color = quadrantColor(quad);
  const label = quadrantLabel(quad);

  return (
    <span
      className="inline-flex items-center rounded font-mono font-medium leading-none whitespace-nowrap"
      style={{
        background: `${color}22`,
        border:     `1px solid ${color}55`,
        color:       color,
        fontSize:    size === 'sm' ? '10px' : '11px',
        padding:     size === 'sm' ? '2px 5px' : '3px 7px',
        letterSpacing: '0.02em',
      }}
    >
      {label}
    </span>
  );
}
