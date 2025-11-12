import { clsx } from 'clsx';
import type { PropsWithChildren } from 'react';

type BadgeProps = PropsWithChildren<{ variant?: 'blue' | 'green' | 'yellow' | 'red' | 'slate'; } & React.HTMLAttributes<HTMLSpanElement>>;

export function Badge({ children, className, variant = 'blue', ...props }: BadgeProps) {
  const palette = {
    blue: 'bg-sky-500/20 text-sky-200 border border-sky-400/30',
    green: 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/30',
    yellow: 'bg-amber-500/20 text-amber-200 border border-amber-400/30',
    red: 'bg-rose-500/20 text-rose-200 border border-rose-400/30',
    slate: 'bg-slate-700/50 text-slate-200 border border-slate-500/40'
  } as const;

  return (
    <span
      className={clsx('inline-flex items-center rounded-full px-3 py-1 text-xs font-medium uppercase tracking-wide', palette[variant], className)}
      {...props}
    >
      {children}
    </span>
  );
}
