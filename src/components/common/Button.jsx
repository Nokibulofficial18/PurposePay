import React from 'react';

/*
 * Variants keep their original names so every existing call-site keeps working.
 * Visuals follow the design: black "Settle" button = primary; status pairs from the design.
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
    sky: 'bg-brand hover:bg-brand-hover text-ink',
    emerald: 'bg-positive-soft hover:brightness-95 text-positive',
    ghost: 'bg-transparent hover:bg-ink/[0.06] text-ink-muted hover:text-ink',
    danger: 'bg-negative-soft hover:brightness-95 text-negative',
  };

  const sizes = {
    xs: 'min-h-[32px] px-3 text-caption rounded-btn gap-1.5',
    sm: 'min-h-[36px] px-3.5 text-caption rounded-btn gap-1.5',
    md: 'min-h-[44px] px-4 text-body rounded-btn gap-2',
    lg: 'min-h-[48px] px-5 text-body sm:text-[15px] rounded-btn gap-2.5',
  };

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`inline-flex items-center justify-center font-medium transition-colors duration-150 active:scale-[0.99] disabled:opacity-45 disabled:pointer-events-none ${
        variants[variant] || variants.primary
      } ${sizes[size] || sizes.md} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...rest}
    >
      {leftIcon && <span className="shrink-0">{leftIcon}</span>}
      <span>{children}</span>
      {rightIcon && <span className="shrink-0">{rightIcon}</span>}
    </button>
  );
}
