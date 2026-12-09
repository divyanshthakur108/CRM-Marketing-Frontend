import React, { forwardRef } from 'react';
import { cn } from '../../lib/utils';
import { Loader2 } from 'lucide-react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'destructive' | 'link';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = 'primary',
      size = 'md',
      isLoading = false,
      leftIcon,
      rightIcon,
      disabled,
      children,
      ...props
    },
    ref
  ) => {
    const baseStyles =
      'inline-flex items-center justify-center font-medium rounded-pill transition-[transform,opacity] duration-150 ease-out hover:-translate-y-px active:translate-y-0 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 select-none cursor-pointer';

    const variants = {
      primary:
        'bg-brand-primary text-brand-on-primary hover:bg-brand-primary-hover border border-brand-primary',
      secondary:
        'bg-app-surface text-ink border border-app-border hover:bg-app-surface-muted hover:border-app-border-strong shadow-xs',
      outline:
        'bg-transparent text-ink border border-app-border hover:bg-app-surface-muted hover:border-app-border-strong shadow-xs',
      ghost:
        'bg-transparent text-ink-muted hover:text-ink hover:bg-app-surface-muted',
      destructive:
        'bg-feedback-danger text-brand-on-primary hover:opacity-90 border border-transparent shadow-xs',
      link:
        'text-ink underline-offset-4 hover:underline p-0 h-auto font-normal',
    };

    const sizes = {
      sm: 'h-[32px] px-3 text-[12px] gap-1.5',
      md: 'h-[38px] px-4 text-[13px] gap-2',
      lg: 'h-[44px] px-5 text-[14px] gap-2.5',
    };

    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        className={cn(baseStyles, variants[variant], sizes[size], className)}
        {...props}
      >
        {isLoading && <Loader2 className="h-4 w-4 shrink-0 animate-spin text-current" />}
        {!isLoading && leftIcon && <span className="inline-flex items-center shrink-0">{leftIcon}</span>}
        <span className="truncate">{children}</span>
        {!isLoading && rightIcon && <span className="inline-flex items-center shrink-0">{rightIcon}</span>}
      </button>
    );
  }
);

Button.displayName = 'Button';
