import React from 'react';

/*
 * Wrap-safe, tactile button primitive.
 * Primary actions default to 16px (text-body), grow vertically if Bengali labels wrap,
 * and provide crisp press + focus feedback across mouse, keyboard, and touch.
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
    sky: 'bg-brand hover:bg-brand-hover text-ink font-semibold',
    emerald: 'bg-positive-soft hover:brightness-95 text-positive font-semibold',
    ghost: 'bg-transparent hover:bg-ink/[0.06] text-ink-muted hover:text-ink',
    danger: 'bg-negative-soft hover:brightness-95 text-negative font-semibold',
  };

  const sizes = {
    xs: 'min-h-[36px] px-3 py-1.5 text-caption rounded-btn gap-1.5',
    sm: 'min-h-[40px] px-3.5 py-2 text-caption rounded-btn gap-1.5',
    md: 'min-h-[44px] px-4 py-2.5 text-body rounded-btn gap-2',
    lg: 'min-h-[48px] px-5 py-3 text-body rounded-btn gap-2.5',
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
