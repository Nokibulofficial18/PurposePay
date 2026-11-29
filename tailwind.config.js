/** @type {import('tailwindcss').Config} */
/*
 * PurposePay Design System — Unslopped Craft Pass
 * Palette: Graphite chrome (#141415 / #232325) + Warm off-white surfaces (#F7F4EE / #FDFBF7) + Ember Orange mark (#E85D2A / #FE754D)
 * Typography: Inter (English) + Noto Sans Bengali (Bangla), 4px/8px spacing grid, sentence case, tabular figures
 */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: '#EA5E2C',
          hover: '#D54E1E',
          mid: '#FE754D',
          amber: '#F39B56',
          gold: '#E7B96B',
          soft: '#FDECE4',
          ink: '#A93D17',
        },
        surface: {
          canvas: '#F7F4EE',
          card: '#FFFFFF',
          warm: '#FDFBF7',
          sunken: '#EFE9DF',
          dark: '#141415',
          'dark-2': '#1D1D1F',
          'dark-3': '#2A2A2D',
          ink: '#171717',
        },
        ink: {
          DEFAULT: '#1F1B16',
          muted: '#5E554A',
          subtle: '#7B7266',
          inverse: '#F5F3EF',
        },
        positive: { DEFAULT: '#157347', soft: '#E3F5EC' },
        negative: { DEFAULT: '#B4232C', soft: '#FDECEC' },
        settled: { DEFAULT: '#5E554A', soft: '#EFE9DF' },
        caution: { DEFAULT: '#925200', soft: '#FDF2DC' },
        line: {
          DEFAULT: 'rgba(31, 27, 22, 0.09)',
          strong: 'rgba(31, 27, 22, 0.16)',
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
        balance: ['32px', { lineHeight: '1.15', fontWeight: '600', letterSpacing: '-0.02em' }],
        'balance-lg': ['38px', { lineHeight: '1.12', fontWeight: '600', letterSpacing: '-0.02em' }],
        display: ['28px', { lineHeight: '1.2', fontWeight: '600', letterSpacing: '-0.015em' }],
        'title-lg': ['24px', { lineHeight: '1.25', fontWeight: '600', letterSpacing: '-0.01em' }],
        title: ['18px', { lineHeight: '1.35', fontWeight: '600' }],
        'card-title': ['15px', { lineHeight: '1.4', fontWeight: '600' }],
        amount: ['15px', { lineHeight: '1.35', fontWeight: '600' }],
        body: ['15px', { lineHeight: '1.5' }],
        caption: ['13px', { lineHeight: '1.45' }],
        micro: ['12px', { lineHeight: '1.4' }],
      },
      borderRadius: {
        card: '14px',
        stat: '14px',
        sheet: '20px',
        row: '10px',
        pill: '8px',
        btn: '8px',
      },
      boxShadow: {
        card: '0 1px 2px rgba(31, 27, 22, 0.04)',
        raised: '0 6px 20px rgba(31, 27, 22, 0.08)',
        float: '0 12px 32px rgba(15, 15, 16, 0.22)',
        fab: '0 1px 2px rgba(31, 27, 22, 0.14)',
      },
      backgroundImage: {
        'brand-header': 'none',
        'brand-header-long': 'none',
        'stat-card': 'linear-gradient(180deg, #1E1E20 0%, #171719 100%)',
        'brand-progress': 'linear-gradient(90deg, #EA5E2C 0%, #FE754D 100%)',
      },
      transitionTimingFunction: {
        out: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
      transitionDuration: {
        fast: '140ms',
        state: '220ms',
        panel: '280ms',
      },
      keyframes: {
        pageEnter: {
          '0%': { opacity: '0', transform: 'translateY(6px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideForward: {
          '0%': { opacity: '0', transform: 'translateX(12px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        slideBackward: {
          '0%': { opacity: '0', transform: 'translateX(-12px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        sheetUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        dialogIn: {
          '0%': { opacity: '0', transform: 'scale(0.98) translateY(4px)' },
          '100%': { opacity: '1', transform: 'scale(1) translateY(0)' },
        },
        drawerRight: {
          '0%': { opacity: '0', transform: 'translateX(20px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        checkDraw: {
          '0%': { strokeDashoffset: '48' },
          '100%': { strokeDashoffset: '0' },
        },
        popOnce: {
          '0%': { opacity: '0', transform: 'scale(0.92)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
      },
      animation: {
        'page-enter': 'pageEnter 240ms cubic-bezier(0.22, 1, 0.36, 1) both',
        'slide-forward': 'slideForward 220ms cubic-bezier(0.22, 1, 0.36, 1) both',
        'slide-backward': 'slideBackward 220ms cubic-bezier(0.22, 1, 0.36, 1) both',
        'sheet-up': 'sheetUp 260ms cubic-bezier(0.22, 1, 0.36, 1) both',
        'dialog-in': 'dialogIn 200ms cubic-bezier(0.22, 1, 0.36, 1) both',
        'drawer-right': 'drawerRight 240ms cubic-bezier(0.22, 1, 0.36, 1) both',
        'check-draw': 'checkDraw 320ms cubic-bezier(0.22, 1, 0.36, 1) 60ms both',
        'pop-once': 'popOnce 220ms cubic-bezier(0.22, 1, 0.36, 1) both',
      },
    },
  },
  plugins: [],
};
