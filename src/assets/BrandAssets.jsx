import React from 'react';

/*
 * PurposePay brand marks (the user's own brand — the Figma file's "Splitty" logo is NOT used).
 * Recoloured to the new palette. tone="light" for cream/orange backgrounds, tone="dark" for the dark rail.
 */
export function PurposePayLogo({
  size = 36,
  showWordmark = true,
  compact = false,
  lang = 'en',
  tone = 'light',
}) {
  const onDark = tone === 'dark';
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
        <rect width="48" height="48" rx="14" fill={onDark ? '#FE754D' : '#1E1E1E'} />
        <path
          d="M15 34V14H25.5C29.9183 14 33.5 17.5817 33.5 22C33.5 26.4183 29.9183 30 25.5 30H20.5V34H15Z"
          fill={onDark ? '#1E1E1E' : '#FFFFFF'}
        />
        <path
          d="M20.5 18.8V25.2H25.2C26.9673 25.2 28.4 23.7673 28.4 22C28.4 20.2327 26.9673 18.8 25.2 18.8H20.5Z"
          fill={onDark ? '#FE754D' : '#1E1E1E'}
        />
        <circle cx="31" cy="31.5" r="6.5" fill={onDark ? '#FE754D' : '#1E1E1E'} />
        <circle cx="31" cy="31.5" r="5.2" fill="#CEFFD0" />
        <path
          d="M28.8 31.5L30.3 33L33.4 29.9"
          stroke="#027B26"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      {showWordmark && (
        <div className="flex flex-col leading-none">
          <span
            className={`font-semibold text-[18px] leading-6 ${onDark ? 'text-ink-inverse' : 'text-ink'}`}
          >
            {lang === 'bn' ? 'পারপাসপে' : 'PurposePay'}
          </span>
          {!compact && (
            <span
              className={`text-micro mt-0.5 ${onDark ? 'text-ink-inverse/60' : 'text-ink/70'}`}
            >
              {lang === 'bn' ? 'আস্থা ও তারল্য স্তর' : 'Trust & Liquidity Layer'}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

/* Initials avatar — placeholder for user photos (design avatar photos are NOT reused). */
export function UserAvatar({ name = 'User', color = 'violet', size = 'md', verified = false }) {
  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');

  const palettes = {
    violet: 'bg-brand-soft text-brand-ink',
    sky: 'bg-surface-sunken text-ink',
    emerald: 'bg-positive-soft text-positive',
    amber: 'bg-caution-soft text-caution',
    slate: 'bg-surface-dark text-ink-inverse',
  };

  const sizes = {
    sm: 'w-8 h-8 text-micro',
    md: 'w-10 h-10 text-caption',
    lg: 'w-12 h-12 text-body',
    xl: 'w-16 h-16 text-title',
  };

  return (
    <div className="relative inline-flex shrink-0">
      <div
        className={`rounded-full flex items-center justify-center font-semibold ${
          palettes[color] || palettes.violet
        } ${sizes[size] || sizes.md}`}
      >
        {initials || 'PP'}
      </div>
      {verified && (
        <span
          title="KYC Verified"
          className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-positive text-ink-inverse flex items-center justify-center ring-2 ring-surface-card"
        >
          <svg viewBox="0 0 16 16" className="w-2.5 h-2.5" fill="none" aria-hidden="true">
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

export function StylizedQRCode({
  code = 'PP-849201',
  accent = '#FE754D',
  size = 136,
  lang = 'en',
  showCaption = true,
}) {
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
    <div className="inline-flex flex-col items-center gap-1.5">
      <div
        className="p-3 rounded-card bg-surface-card shadow-card inline-flex items-center justify-center"
        style={{ width: size, height: size }}
      >
        <svg
          viewBox="0 0 100 100"
          className="w-full h-full"
          role="img"
          aria-label={
            lang === 'bn'
              ? `ডেমো ভিজ্যুয়াল কিউআর (${code})`
              : `Demo visual QR illustration for ${code}`
          }
        >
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
                stroke="#1E1E1E"
                strokeWidth="2.6"
                fill="none"
              />
              <rect
                x={pos.x + unit * 0.95}
                y={pos.y + unit * 0.95}
                width={unit * 1.6}
                height={unit * 1.6}
                rx="1.8"
                fill={accent}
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
              fill={(r + c) % 4 === 0 ? accent : '#1E1E1E'}
            />
          ))}
        </svg>
      </div>
      {showCaption && (
        <span className="text-[11px] text-ink-muted">
          {lang === 'bn'
            ? 'ডেমো ভিজ্যুয়াল কিউআর (স্ক্যানযোগ্য নয়)'
            : 'Demo visual QR (decorative)'}
        </span>
      )}
    </div>
  );
}
