import React from 'react';

/*
 * Tactile button primitive on 4px/8px scale:
 * - 44px minimum touch height on mobile, crisp 36px–44px proportions on desktop.
 * - Quiet neutral secondary and graphite/brand primary states without glows or bounce.
 */
export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  leftIcon = null,
  rightIcon = null,
  className = '',
  disabled = false,
  type = 'button',
  onClick,
  ...rest
}) {
  const variants = {
    primary: 'bg-surface-ink hover:bg-surface-dark-3 text-ink-inverse',
    secondary: 'bg-surface-card hover:bg-surface-sunken text-ink border border-line-strong',
    sky: 'bg-brand hover:bg-brand-hover text-white font-medium',
    emerald: 'bg-positive-soft hover:brightness-95 text-positive border border-positive/20 font-medium',
    ghost: 'bg-transparent hover:bg-ink/[0.06] text-ink-muted hover:text-ink',
    danger: 'bg-negative-soft hover:brightness-95 text-negative border border-negative/20 font-medium',
  };

  const sizes = {
    xs: 'min-h-[36px] sm:min-h-[32px] px-3 py-1.5 text-caption rounded-btn gap-1.5',
    sm: 'min-h-[44px] sm:min-h-[36px] px-3.5 py-2 text-caption rounded-btn gap-1.5',
    md: 'min-h-[44px] sm:min-h-[40px] px-4 py-2 text-body rounded-btn gap-2',
    lg: 'min-h-[46px] sm:min-h-[44px] px-5 py-2.5 text-body rounded-btn gap-2',
  };

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`press-scale inline-flex items-center justify-center font-medium text-center leading-snug focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink disabled:opacity-45 disabled:pointer-events-none ${
        variants[variant] || variants.primary
      } ${sizes[size] || sizes.md} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...rest}
    >
      {leftIcon && <span className="shrink-0 inline-flex">{leftIcon}</span>}
      <span>{children}</span>
      {rightIcon && <span className="shrink-0 inline-flex">{rightIcon}</span>}
    </button>
  );
}
