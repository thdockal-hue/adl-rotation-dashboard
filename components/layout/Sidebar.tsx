'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, ListOrdered, BarChart2, Activity } from 'lucide-react';
import { ThemeToggle } from './ThemeToggle';
import { clsx } from 'clsx';

const NAV = [
  { href: '/',        label: 'Dashboard', icon: LayoutDashboard },
  { href: '/charts',  label: 'Charts',    icon: BarChart2 },
  { href: '/tickers', label: 'Tickers',   icon: ListOrdered },
];

export function Sidebar() {
  const path = usePathname();

  return (
    <aside
      className="flex flex-col w-52 shrink-0 h-screen sticky top-0"
      style={{
        background:   'var(--bg-surface)',
        borderRight:  '1px solid var(--border-subtle)',
      }}
    >
      {/* Brand */}
      <div
        className="flex items-center gap-3 px-5 h-14 shrink-0"
        style={{ borderBottom: '1px solid var(--border-subtle)' }}
      >
        <div
          className="w-7 h-7 rounded flex items-center justify-center shrink-0"
          style={{ background: 'var(--adl-accent)' }}
        >
          <Activity size={14} style={{ color: 'var(--bg-base)' }} strokeWidth={2.5} />
        </div>
        <div className="flex flex-col leading-none">
          <span
            className="text-sm font-bold tracking-tight"
            style={{ color: 'var(--text-primary)', fontFamily: 'Arial, sans-serif' }}
          >
            ADL Radar
          </span>
          <span
            className="text-[10px] mt-0.5"
            style={{ color: 'var(--text-muted)' }}
          >
            Rotation Dashboard
          </span>
        </div>
      </div>

      {/* Nav section label */}
      <div className="px-4 pt-5 pb-2">
        <span
          className="text-[9px] font-bold uppercase tracking-widest"
          style={{ color: 'var(--text-muted)' }}
        >
          Navigation
        </span>
      </div>

      {/* Nav items */}
      <nav className="flex flex-col gap-0.5 px-2 flex-1">
        {NAV.map(({ href, label, icon: Icon }) => {
          const active = path === href;
          return (
            <Link
              key={href}
              href={href}
              className={clsx(
                'flex items-center gap-3 px-3 py-2.5 rounded-md transition-all text-sm',
                active
                  ? 'font-semibold'
                  : 'font-normal hover:bg-white/5'
              )}
              style={{
                background: active ? `var(--adl-accent)18` : 'transparent',
                color: active ? 'var(--adl-accent)' : 'var(--text-secondary)',
                borderLeft: active ? `2px solid var(--adl-accent)` : '2px solid transparent',
              }}
            >
              <Icon size={15} strokeWidth={active ? 2.2 : 1.8} />
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Bottom section */}
      <div
        className="p-4 flex items-center justify-between"
        style={{ borderTop: '1px solid var(--border-subtle)' }}
      >
        <span
          className="text-[10px]"
          style={{ color: 'var(--text-muted)' }}
        >
          Light / Dark
        </span>
        <ThemeToggle />
      </div>
    </aside>
  );
}
