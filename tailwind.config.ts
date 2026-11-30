import type { Config } from 'tailwindcss';
import animate from 'tailwindcss-animate';

// Every value here points at a CSS variable in src/styles/tokens.css.
// Change the look of the app by editing tokens.css only.
const c = (name: string) => `hsl(var(--${name}) / <alpha-value>)`;

const config = {
  darkMode: 'class',
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        background: c('background'),
        foreground: c('foreground'),
        card: { DEFAULT: c('card'), foreground: c('card-foreground') },
        popover: { DEFAULT: c('popover'), foreground: c('popover-foreground') },
        muted: { DEFAULT: c('muted'), foreground: c('muted-foreground') },
        border: c('border'),
        input: c('input'),
        ring: c('ring'),
        accent: { DEFAULT: c('accent'), foreground: c('accent-foreground') },
        success: c('success'),
        warning: c('warning'),
        danger: c('danger'),
        platform: {
          ig: c('platform-ig'),
          yt: c('platform-yt'),
          li: c('platform-li'),
          x: c('platform-x'),
        },
        chart: { 1: c('chart-1'), 2: c('chart-2'), 3: c('chart-3') },
      },
      borderRadius: {
        sm: 'var(--radius-sm)',
        md: 'var(--radius-md)',
        lg: 'var(--radius-lg)',
      },
      fontFamily: {
        sans: ['var(--font-sans)'],
        serif: ['var(--font-serif)'],
        mono: ['var(--font-mono)'],
      },
      boxShadow: {
        sm: 'var(--shadow-sm)',
        md: 'var(--shadow-md)',
        lg: 'var(--shadow-lg)',
      },
      spacing: {
        sidebar: 'var(--sidebar-width)',
        'sidebar-collapsed': 'var(--sidebar-collapsed-width)',
        topbar: 'var(--topbar-height)',
      },
    },
  },
  plugins: [animate],
} satisfies Config;

export default config;
