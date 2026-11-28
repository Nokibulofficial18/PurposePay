/** @type {import('tailwindcss').Config} */
/*
 * Design tokens — re-skin based on the "Split Bill Money Transfer App" Figma Community file
 * (tTMefnXEbDVqg0UUJ3UEIv, node 0:2).
 * That Figma file contains ONLY a flattened 3200×2400 raster image (no layers, styles or variables),
 * so every value below was pixel-sampled from the export or derived from a sampled value.
 * ALL VALUES ARE ESTIMATED unless noted otherwise.
 */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: '#FE754D', // ESTIMATED — header gradient top / FAB (sampled #FE754D, #FF784E)
          hover: '#F2663D', // ESTIMATED — derived: DEFAULT darkened ~4%
          mid: '#FE9156', // ESTIMATED — header gradient middle
          amber: '#FEAD5E', // ESTIMATED — header gradient bottom
          gold: '#F3C162', // ESTIMATED — long-header gradient bottom (Groups frame)
          soft: '#FFE7DC', // ESTIMATED — derived tint of brand for chips/avatars
          ink: '#B5431F', // ESTIMATED — derived: AA-contrast brand text on light surfaces
        },
        surface: {
          canvas: '#F5F1E8', // ESTIMATED — cream sheet (sampled)
          card: '#FFFFFF', // ESTIMATED — white cards (sampled)
          sunken: '#F3F3F3', // ESTIMATED — calendar icon button bg (sampled)
          dark: '#1C1C1C', // ESTIMATED — stat card base (sampled)
          'dark-2': '#292929', // ESTIMATED — floating nav (sampled)
          'dark-3': '#454545', // ESTIMATED — stat card sheen (sampled)
          ink: '#171717', // ESTIMATED — "Settle" button (sampled)
        },
        ink: {
          DEFAULT: '#1E1E1E', // ESTIMATED — titles (sampled)
          muted: '#6B6B6B', // ESTIMATED — sampled #787878, darkened for WCAG AA on cream
          subtle: '#8A8A86', // ESTIMATED — icons / decorative only (not body text)
          inverse: '#FFFFFF',
        },
        positive: { DEFAULT: '#027B26', soft: '#CEFFD0' }, // ESTIMATED — "You are owed" pair (sampled)
        negative: { DEFAULT: '#B51B37', soft: '#FFE1E1' }, // ESTIMATED — "You owe" pair (sampled)
        settled: { DEFAULT: '#57503F', soft: '#F5F1E8' }, // ESTIMATED — "Settled up"/"Not Involved" pair (sampled)
        caution: { DEFAULT: '#8A5300', soft: '#FFEFD2' }, // ESTIMATED — derived; not present in design (needed for MEDIUM liquidity / demo notices)
        line: {
          DEFAULT: 'rgba(30, 30, 30, 0.08)', // ESTIMATED — row dividers
          strong: 'rgba(30, 30, 30, 0.14)', // ESTIMATED — input borders
        },
      },
      fontFamily: {
        // ESTIMATED — design typeface identified visually as Poppins (geometric sans). Hind Siliguri covers Bengali glyphs.
        sans: ['Poppins', '"Hind Siliguri"', 'system-ui', '-apple-system', '"Segoe UI"', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace'],
      },
      fontSize: {
        // ESTIMATED — measured from the 390px-wide phone frames in the export
        display: ['28px', { lineHeight: '36px', fontWeight: '600' }], // hero amounts ($1,508.32)
        'title-lg': ['24px', { lineHeight: '32px', fontWeight: '600' }], // page title ("Groups")
        title: ['18px', { lineHeight: '26px', fontWeight: '500' }], // section header ("Pending Bills")
        'card-title': ['15px', { lineHeight: '22px', fontWeight: '500' }], // card/row title ("Birthday House")
        amount: ['17px', { lineHeight: '24px', fontWeight: '600' }], // row amount ($4508.32)
        body: ['14px', { lineHeight: '20px' }],
        caption: ['12px', { lineHeight: '16px' }], // dates ("Mar 24, 2023")
        micro: ['11px', { lineHeight: '14px' }],
      },
      borderRadius: {
        card: '20px', // ESTIMATED — white bill cards
        stat: '20px', // ESTIMATED — dark summary cards
        sheet: '32px', // ESTIMATED — cream sheet top corners
        row: '16px', // ESTIMATED — expense rows
        pill: '14px', // ESTIMATED — status pills
        btn: '12px', // ESTIMATED — "Settle" button
      },
      boxShadow: {
        card: '0 4px 18px rgba(92, 52, 24, 0.08)', // ESTIMATED — soft diffused card shadow
        raised: '0 10px 30px rgba(92, 52, 24, 0.12)', // ESTIMATED — "You are owed" floating card
        float: '0 12px 32px rgba(0, 0, 0, 0.28)', // ESTIMATED — floating nav
        fab: '0 6px 18px rgba(254, 117, 77, 0.45)', // ESTIMATED — orange "+" action
      },
      backgroundImage: {
        'brand-header': 'linear-gradient(180deg, #FE754D 0%, #FE9156 48%, #FEAD5E 100%)', // ESTIMATED
        'brand-header-long': 'linear-gradient(180deg, #FE754D 0%, #FEA65C 60%, #F3C162 100%)', // ESTIMATED
        'stat-card': 'linear-gradient(210deg, #454545 0%, #222222 42%, #1C1C1C 100%)', // ESTIMATED
        'brand-progress': 'linear-gradient(90deg, #FE754D 0%, #FEAD5E 100%)', // ESTIMATED — derived
      },
      keyframes: {
        scaleIn: {
          '0%': { opacity: '0', transform: 'scale(0.98)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        dashFlow: {
          '0%': { strokeDashoffset: '24' },
          '100%': { strokeDashoffset: '0' },
        },
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'scale-in': 'scaleIn 0.18s ease-out forwards',
        'dash-flow': 'dashFlow 1.2s linear infinite',
      },
    },
  },
  plugins: [],
};
