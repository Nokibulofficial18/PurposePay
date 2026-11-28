/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        canvas: '#090B14',
        sidebar: '#111827',
        card: '#171D2E',
        'card-hover': '#1D253B',
        purpose: {
          DEFAULT: '#8B5CF6',
          light: '#A78BFA',
          dark: '#7C3AED',
        },
        sky: {
          electric: '#38BDF8',
        },
        liquidity: {
          high: '#22C55E',
          medium: '#F59E0B',
          low: '#EF4444',
        },
        ink: {
          primary: '#F8FAFC',
          muted: '#94A3B8',
          subtle: '#64748B',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', '"Inter"', 'system-ui', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', 'monospace'],
      },
      boxShadow: {
        'purpose-glow': '0 0 28px -4px rgba(139, 92, 246, 0.38), inset 0 1px 0 0 rgba(255, 255, 255, 0.12)',
        'sky-glow': '0 0 28px -4px rgba(56, 189, 248, 0.32), inset 0 1px 0 0 rgba(255, 255, 255, 0.12)',
        'emerald-glow': '0 0 24px -4px rgba(34, 197, 94, 0.32), inset 0 1px 0 0 rgba(255, 255, 255, 0.12)',
        'card-elevated': '0 14px 34px -12px rgba(0, 0, 0, 0.65), inset 0 1px 0 0 rgba(255, 255, 255, 0.07)',
        'specular': 'inset 0 1px 0 0 rgba(255, 255, 255, 0.08)',
      },
      keyframes: {
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        scaleIn: {
          '0%': { opacity: '0', transform: 'scale(0.97)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        dashFlow: {
          '0%': { strokeDashoffset: '24' },
          '100%': { strokeDashoffset: '0' },
        },
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'fade-up': 'fadeUp 0.28s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'scale-in': 'scaleIn 0.2s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'dash-flow': 'dashFlow 1.2s linear infinite',
      },
    },
  },
  plugins: [],
};
