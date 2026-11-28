import React from 'react';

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
    primary:
      'bg-purpose hover:bg-purpose-dark text-white shadow-purpose-glow border border-purpose-light/30',
    secondary:
      'bg-card hover:bg-card-hover text-ink-primary border border-white/10 hover:border-white/20',
    sky: 'bg-sky-electric hover:bg-sky-400 text-canvas font-semibold shadow-sky-glow border border-sky-300/40',
    emerald:
      'bg-liquidity-high hover:bg-emerald-400 text-canvas font-semibold shadow-emerald-glow border border-emerald-300/40',
    ghost:
      'bg-transparent hover:bg-white/[0.06] text-ink-muted hover:text-ink-primary border border-transparent',
    danger:
      'bg-liquidity-low/15 hover:bg-liquidity-low/25 text-liquidity-low border border-liquidity-low/30',
  };

  const sizes = {
    xs: 'px-2.5 py-1.5 text-xs rounded-lg gap-1.5',
    sm: 'px-3.5 py-2 text-xs rounded-xl gap-1.5',
    md: 'px-4 py-2.5 text-sm rounded-xl gap-2',
    lg: 'px-5 py-3 text-sm sm:text-base rounded-2xl gap-2.5',
  };

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`inline-flex items-center justify-center font-semibold tracking-tight transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-purpose/70 active:scale-[0.99] disabled:opacity-45 disabled:pointer-events-none ${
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
