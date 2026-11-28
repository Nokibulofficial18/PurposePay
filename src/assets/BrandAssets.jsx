import React from 'react';

export function PurposePayLogo({ size = 36, showWordmark = true, compact = false, lang = 'en' }) {
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <svg
        width={size}
        height={size}
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0"
        aria-hidden="true"
      >
        <rect width="48" height="48" rx="13" fill="#131829" />
        <rect
          x="1"
          y="1"
          width="46"
          height="46"
          rx="12"
          stroke="url(#pp_border_grad)"
          strokeOpacity="0.6"
        />
        <path
          d="M15 34V14H25.5C29.9183 14 33.5 17.5817 33.5 22C33.5 26.4183 29.9183 30 25.5 30H20.5V34H15Z"
          fill="url(#pp_violet_grad)"
        />
        <path
          d="M20.5 18.8V25.2H25.2C26.9673 25.2 28.4 23.7673 28.4 22C28.4 20.2327 26.9673 18.8 25.2 18.8H20.5Z"
          fill="#131829"
        />
        <circle cx="31" cy="31.5" r="6.5" fill="#090B14" />
        <circle cx="31" cy="31.5" r="5.2" fill="#38BDF8" />
        <path
          d="M28.8 31.5L30.3 33L33.4 29.9"
          stroke="#090B14"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <defs>
          <linearGradient id="pp_violet_grad" x1="15" y1="14" x2="33.5" y2="34" gradientUnits="userSpaceOnUse">
            <stop stopColor="#A78BFA" />
            <stop offset="1" stopColor="#7C3AED" />
          </linearGradient>
          <linearGradient id="pp_border_grad" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
            <stop stopColor="#8B5CF6" />
            <stop offset="1" stopColor="#38BDF8" />
          </linearGradient>
        </defs>
      </svg>

      {showWordmark && (
        <div className="flex flex-col leading-none">
          <div className="flex items-center gap-1.5">
            <span className="font-bold tracking-tight text-ink-primary text-lg">
              {lang === 'bn' ? (
                <>
                  পারপাস<span className="text-purpose-light">পে</span>
                </>
              ) : (
                <>
                  Purpose<span className="text-purpose-light">Pay</span>
                </>
              )}
            </span>
          </div>
          {!compact && (
            <span className="text-[10px] font-medium tracking-wider uppercase text-ink-muted mt-0.5">
              {lang === 'bn' ? 'আস্থা ও তারল্য স্তর' : 'Trust & Liquidity Layer'}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

export function UserAvatar({ name = 'User', color = 'violet', size = 'md', verified = false }) {
  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');

  const palettes = {
    violet: 'from-purpose/30 to-purpose-dark/40 text-purpose-light border-purpose/40',
    sky: 'from-sky-electric/25 to-blue-600/30 text-sky-electric border-sky-electric/40',
    emerald: 'from-liquidity-high/25 to-emerald-700/30 text-liquidity-high border-liquidity-high/40',
    amber: 'from-liquidity-medium/25 to-amber-700/30 text-liquidity-medium border-liquidity-medium/40',
    slate: 'from-slate-700/60 to-slate-800/80 text-slate-200 border-white/10',
  };

  const sizes = {
    sm: 'w-8 h-8 text-xs rounded-lg',
    md: 'w-10 h-10 text-sm rounded-xl',
    lg: 'w-12 h-12 text-base rounded-2xl',
    xl: 'w-16 h-16 text-xl rounded-2xl',
  };

  return (
    <div className="relative inline-flex shrink-0">
      <div
        className={`bg-gradient-to-br border flex items-center justify-center font-bold tracking-tight ${
          palettes[color] || palettes.violet
        } ${sizes[size] || sizes.md}`}
      >
        {initials || 'PP'}
      </div>
      {verified && (
        <span
          title="KYC Verified"
          className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-liquidity-high text-canvas flex items-center justify-center ring-2 ring-canvas"
        >
          <svg viewBox="0 0 16 16" className="w-2.5 h-2.5" fill="none">
            <path
              d="M3.5 8.2L6.5 11.2L12.5 5.2"
              stroke="currentColor"
              strokeWidth="2.3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      )}
    </div>
  );
}

export function StylizedQRCode({ code = 'PP-849201', accent = '#38BDF8', size = 136 }) {
  const seed = code.split('').reduce((acc, ch, idx) => acc + ch.charCodeAt(0) * (idx + 3), 17);
  const cells = [];
  const grid = 13;

  const isFinderCorner = (r, c) => {
    const topLeft = r < 4 && c < 4;
    const topRight = r < 4 && c >= grid - 4;
    const bottomLeft = r >= grid - 4 && c < 4;
    return topLeft || topRight || bottomLeft;
  };

  for (let r = 0; r < grid; r++) {
    for (let c = 0; c < grid; c++) {
      if (isFinderCorner(r, c)) continue;
      const val = (r * 31 + c * 17 + seed) % 7;
      if (val === 0 || val === 2 || val === 5) {
        cells.push({ r, c });
      }
    }
  }

  const unit = 100 / grid;

  return (
    <div
      className="p-3 rounded-2xl bg-[#0B0F1C] border border-white/10 inline-flex items-center justify-center shadow-inner"
      style={{ width: size, height: size }}
    >
      <svg viewBox="0 0 100 100" className="w-full h-full" aria-label={`QR Code for ${code}`}>
        {[
          { x: 0, y: 0 },
          { x: (grid - 3.6) * unit, y: 0 },
          { x: 0, y: (grid - 3.6) * unit },
        ].map((pos, idx) => (
          <g key={idx}>
            <rect
              x={pos.x}
              y={pos.y}
              width={unit * 3.5}
              height={unit * 3.5}
              rx="3.5"
              stroke={accent}
              strokeWidth="2.6"
              fill="none"
            />
            <rect
              x={pos.x + unit * 0.95}
              y={pos.y + unit * 0.95}
              width={unit * 1.6}
              height={unit * 1.6}
              rx="1.8"
              fill="#F8FAFC"
            />
          </g>
        ))}

        {cells.map(({ r, c }) => (
          <rect
            key={`${r}-${c}`}
            x={c * unit + 0.9}
            y={r * unit + 0.9}
            width={unit - 1.8}
            height={unit - 1.8}
            rx="1.4"
            fill={(r + c) % 4 === 0 ? accent : '#E2E8F0'}
          />
        ))}
      </svg>
    </div>
  );
}
