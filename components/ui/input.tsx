import React from 'react';
import { clsx } from 'clsx';

type InputProps = React.InputHTMLAttributes<HTMLInputElement> & {
  startIcon?: React.ReactNode;
};

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, startIcon, ...props }, ref) => (
    <div className="relative flex items-center">
      {startIcon ? <span className="absolute left-4 text-slate-500">{startIcon}</span> : null}
      <input
        ref={ref}
        className={clsx(
          'w-full rounded-xl bg-slate-900/60 px-4 py-3 text-sm text-slate-100 placeholder:text-slate-500 focus:outline focus:outline-2 focus:outline-brand-400',
          startIcon && 'pl-11',
          className
        )}
        {...props}
      />
    </div>
  )
);

Input.displayName = 'Input';
