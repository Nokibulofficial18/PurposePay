import React from 'react';

/*
 * tone="light" (default) = white bill card from the design.
 * tone="dark"  = dark summary card ("You Owe" / "Owes you").
 * tone="cream" = cream sheet surface.
 */
export default function Card({
  children,
  className = '',
  padding = 'p-4 sm:p-5',
  interactive = false,
  tone = 'light',
  onClick,
}) {
  const tones = {
    light: 'bg-surface-card text-ink shadow-card',
    dark: 'bg-stat-card text-ink-inverse',
    cream: 'bg-surface-canvas text-ink',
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
        interactive ? 'transition-shadow duration-200 hover:shadow-raised cursor-pointer' : ''
      } ${className}`}
    >
      {children}
    </div>
  );
}
