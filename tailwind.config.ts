import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './features/**/*.{ts,tsx}', './lib/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        background: 'rgb(var(--color-background) / <alpha-value>)',
        foreground: 'rgb(var(--color-foreground) / <alpha-value>)',
        surface: 'rgb(var(--color-surface) / <alpha-value>)',
        'surface-soft': 'rgb(var(--cwt-surface-soft) / <alpha-value>)',
        border: 'rgb(var(--color-border) / <alpha-value>)',
        muted: 'rgb(var(--color-muted) / <alpha-value>)',
        'muted-foreground': 'rgb(var(--cwt-muted) / <alpha-value>)',
        accent: 'rgb(var(--color-accent) / <alpha-value>)',
        cwt: {
          bg: 'rgb(var(--cwt-bg) / <alpha-value>)',
          surface: 'rgb(var(--cwt-surface) / <alpha-value>)',
          'surface-soft': 'rgb(var(--cwt-surface-soft) / <alpha-value>)',
          yellow: 'rgb(var(--cwt-yellow) / <alpha-value>)',
          'yellow-soft': 'rgb(var(--cwt-yellow-soft) / <alpha-value>)',
          text: 'rgb(var(--cwt-text) / <alpha-value>)',
          muted: 'rgb(var(--cwt-muted) / <alpha-value>)',
          border: 'rgb(var(--cwt-border) / <alpha-value>)',
          glow: 'rgb(var(--cwt-glow) / <alpha-value>)'
        },
        brand: {
          50: 'rgb(var(--color-brand-50) / <alpha-value>)',
          100: 'rgb(var(--color-brand-100) / <alpha-value>)',
          200: 'rgb(var(--color-brand-200) / <alpha-value>)',
          300: 'rgb(var(--color-brand-300) / <alpha-value>)',
          400: 'rgb(var(--color-brand-400) / <alpha-value>)',
          500: 'rgb(var(--color-brand-500) / <alpha-value>)',
          600: 'rgb(var(--color-brand-600) / <alpha-value>)',
          700: 'rgb(var(--color-brand-700) / <alpha-value>)',
          800: 'rgb(var(--color-brand-800) / <alpha-value>)',
          900: 'rgb(var(--color-brand-900) / <alpha-value>)'
        }
      },
      fontFamily: {
        body: ['var(--font-body)'],
        display: ['var(--font-display)']
      },
      boxShadow: {
        soft: '0 24px 80px rgba(0, 0, 0, 0.28)'
      },
      backgroundImage: {
        'hero-grid': 'linear-gradient(rgb(var(--cwt-yellow) / 0.08) 1px, transparent 1px), linear-gradient(90deg, rgb(var(--cwt-yellow) / 0.06) 1px, transparent 1px)'
      }
    }
  },
  plugins: []
};

export default config;
