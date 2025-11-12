import { cva, type VariantProps } from 'class-variance-authority';
import { clsx } from 'clsx';
import React from 'react';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 rounded-xl font-medium transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-60 disabled:cursor-not-allowed',
  {
    variants: {
      intent: {
        primary: 'bg-brand-500 text-white shadow-soft hover:bg-brand-400 focus-visible:outline-brand-200',
        secondary: 'bg-slate-800 text-slate-100 hover:bg-slate-700 focus-visible:outline-brand-200',
        ghost: 'bg-transparent text-slate-200 hover:bg-slate-800/60 focus-visible:outline-brand-200'
      },
      size: {
        sm: 'h-9 px-3 text-sm',
        md: 'h-11 px-5 text-sm',
        lg: 'h-12 px-6 text-base'
      }
    },
    defaultVariants: {
      intent: 'primary',
      size: 'md'
    }
  }
);

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & VariantProps<typeof buttonVariants>;

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, intent, size, ...props }, ref) => (
    <button ref={ref} className={clsx(buttonVariants({ intent, size }), className)} {...props} />
  )
);

Button.displayName = 'Button';
