import React from 'react';

export default function Card({
  children,
  className = '',
  padding = 'p-5 sm:p-6',
  interactive = false,
  onClick,
}) {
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
      className={`surface-elevated rounded-2xl ${padding} ${
        interactive
          ? 'transition-all duration-200 hover:-translate-y-0.5 hover:border-white/15 cursor-pointer'
          : ''
      } ${className}`}
    >
      {children}
    </div>
  );
}
