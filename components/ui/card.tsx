import { clsx } from 'clsx';
import type { PropsWithChildren, ReactNode } from 'react';

type CardProps = PropsWithChildren<{
  className?: string;
  header?: ReactNode;
  footer?: ReactNode;
}>;

export function Card({ children, className, header, footer }: CardProps) {
  return (
    <div className={clsx('rounded-3xl border border-white/5 bg-slate-900/60 backdrop-blur-xl shadow-soft', className)}>
      {header ? <div className="border-b border-white/5 px-6 py-4">{header}</div> : null}
      <div className="px-6 py-5">{children}</div>
      {footer ? <div className="border-t border-white/5 px-6 py-4">{footer}</div> : null}
    </div>
  );
}
