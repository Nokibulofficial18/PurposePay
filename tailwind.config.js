/** @type {import('tailwindcss').Config} */
/*
 * PurposePay Design System — Warm orange & cream visual identity
 * Typography: Inter (English) + Noto Sans Bengali (Bangla)
 */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: '#FE754D',
          hover: '#F2663D',
          mid: '#FE9156',
          amber: '#FEAD5E',
          gold: '#F3C162',
          soft: '#FFE7DC',
          ink: '#B5431F',
        },
        surface: {
          canvas: '#F5F1E8',
          card: '#FFFFFF',
          sunken: '#F3F3F3',
          dark: '#1C1C1C',
          'dark-2': '#292929',
          'dark-3': '#454545',
          ink: '#171717',
        },
        ink: {
          DEFAULT: '#1E1E1E',
          muted: '#636360',
          subtle: '#8A8A86',
          inverse: '#FFFFFF',
        },
        positive: { DEFAULT: '#027B26', soft: '#CEFFD0' },
        negative: { DEFAULT: '#B51B37', soft: '#FFE1E1' },
        settled: { DEFAULT: '#57503F', soft: '#F5F1E8' },
        caution: { DEFAULT: '#8A5300', soft: '#FFEFD2' },
        line: {
          DEFAULT: 'rgba(30, 30, 30, 0.08)',
          strong: 'rgba(30, 30, 30, 0.15)',
        },
      },
      fontFamily: {
        sans: [
          'Inter',
          '"Noto Sans Bengali"',
          'system-ui',
          '-apple-system',
          '"Segoe UI"',
          'sans-serif',
        ],
        bn: [
          '"Noto Sans Bengali"',
          'Inter',
          'system-ui',
          '-apple-system',
          '"Segoe UI"',
          'sans-serif',
        ],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace'],
      },
      fontSize: {
        // Main balance: 34px mobile, scaled via .text-balance to 40px on desktop (weight 700)
        balance: ['34px', { lineHeight: '1.2', fontWeight: '700', letterSpacing: '-0.02em' }],
        'balance-lg': ['40px', { lineHeight: '1.18', fontWeight: '700', letterSpacing: '-0.02em' }],
        // Display / modal hero figures
        display: ['30px', { lineHeight: '1.25', fontWeight: '700', letterSpacing: '-0.015em' }],
        // Page headings: 26–32px
        'title-lg': ['27px', { lineHeight: '1.3', fontWeight: '700', letterSpacing: '-0.015em' }],
        // Section headings: 19–22px
        title: ['20px', { lineHeight: '1.38', fontWeight: '600', letterSpacing: '-0.01em' }],
        // Card / row headings
        'card-title': ['16px', { lineHeight: '1.45', fontWeight: '600' }],
        // Transaction / ledger amounts
        amount: ['17px', { lineHeight: '1.4', fontWeight: '600' }],
        // Body text, form inputs, primary actions: 16px
        body: ['16px', { lineHeight: '1.5' }],
        // Secondary labels: 14px
        caption: ['14px', { lineHeight: '1.45' }],
        // Compact badges / pills
        micro: ['12px', { lineHeight: '1.4' }],
      },
      borderRadius: {
        card: '20px',
        stat: '20px',
        sheet: '28px',
        row: '16px',
        pill: '14px',
        btn: '12px',
      },
      boxShadow: {
        card: '0 4px 18px rgba(92, 52, 24, 0.07)',
        raised: '0 10px 28px rgba(92, 52, 24, 0.12)',
        float: '0 12px 32px rgba(0, 0, 0, 0.26)',
        fab: '0 6px 18px rgba(254, 117, 77, 0.42)',
      },
      backgroundImage: {
        'brand-header': 'linear-gradient(180deg, #FE754D 0%, #FE9156 52%, #FEAD5E 100%)',
        'brand-header-long': 'linear-gradient(180deg, #FE754D 0%, #FEA65C 60%, #F3C162 100%)',
        'stat-card': 'linear-gradient(210deg, #3D3D3D 0%, #222222 45%, #1A1A1A 100%)',
        'brand-progress': 'linear-gradient(90deg, #FE754D 0%, #FEAD5E 100%)',
      },
      transitionTimingFunction: {
        out: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
      transitionDuration: {
        fast: '130ms',
        state: '220ms',
        panel: '290ms',
      },
      keyframes: {
        pageEnter: {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideForward: {
          '0%': { opacity: '0', transform: 'translateX(18px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        slideBackward: {
          '0%': { opacity: '0', transform: 'translateX(-18px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        sheetUp: {
          '0%': { opacity: '0', transform: 'translateY(28px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        dialogIn: {
          '0%': { opacity: '0', transform: 'scale(0.97) translateY(6px)' },
          '100%': { opacity: '1', transform: 'scale(1) translateY(0)' },
        },
        drawerRight: {
          '0%': { opacity: '0', transform: 'translateX(24px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        dashFlow: {
          '0%': { strokeDashoffset: '24' },
          '100%': { strokeDashoffset: '0' },
        },
        checkDraw: {
          '0%': { strokeDashoffset: '48' },
          '100%': { strokeDashoffset: '0' },
        },
        popOnce: {
          '0%': { opacity: '0', transform: 'scale(0.88)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
      },
      animation: {
        'page-enter': 'pageEnter 280ms cubic-bezier(0.22, 1, 0.36, 1) both',
        'slide-forward': 'slideForward 240ms cubic-bezier(0.22, 1, 0.36, 1) both',
        'slide-backward': 'slideBackward 240ms cubic-bezier(0.22, 1, 0.36, 1) both',
        'sheet-up': 'sheetUp 280ms cubic-bezier(0.22, 1, 0.36, 1) both',
        'dialog-in': 'dialogIn 220ms cubic-bezier(0.22, 1, 0.36, 1) both',
        'drawer-right': 'drawerRight 260ms cubic-bezier(0.22, 1, 0.36, 1) both',
        'dash-flow': 'dashFlow 1.2s linear infinite',
        'check-draw': 'checkDraw 320ms cubic-bezier(0.22, 1, 0.36, 1) 80ms both',
        'pop-once': 'popOnce 240ms cubic-bezier(0.22, 1, 0.36, 1) both',
      },
    },
  },
  plugins: [],
};
