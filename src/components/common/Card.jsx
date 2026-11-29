import React from 'react';

/*
 * Quiet surface container on 4px/8px grid:
 * - light: warm off-white card with hairline border and minimal elevation
 * - dark: solid graphite panel with subtle hairline border
 * - cream: canvas-tinted nested block
 */
export default function Card({
  children,
  className = '',
  padding = 'p-5',
  interactive = false,
  tone = 'light',
  onClick,
  ...rest
}) {
  const tones = {
    light: 'bg-surface-card text-ink border border-line shadow-card',
    dark: 'bg-surface-dark-2 text-ink-inverse border border-white/[0.08]',
    cream: 'bg-surface-canvas text-ink border border-line',
  };

  return (
    <div
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onClick(e);
              }
            }
          : undefined
      }
      className={`rounded-card ${tones[tone] || tones.light} ${padding} ${
        interactive
          ? 'transition-[border-color,background-color] duration-fast hover:border-line-strong cursor-pointer'
          : ''
      } ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
}
