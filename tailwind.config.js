/** @type {import('tailwindcss').Config} */
// Theme colours are CSS variables; this lets classes like bg-accent/30 fade them too.
const withAlpha = (v) => ({ opacityValue }) => (opacityValue === undefined ? `var(${v})` : `color-mix(in srgb, var(${v}) calc(${opacityValue} * 100%), transparent)`);
// Each business model sets these CSS variables, so one set of classes gives four different looks.
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: withAlpha('--bg'),
        fg: withAlpha('--text'),
        muted: withAlpha('--muted'),
        accent: withAlpha('--accent'),
        'on-accent': withAlpha('--accent-text'),
        card: withAlpha('--card'),
        line: withAlpha('--line'),
        soft: withAlpha('--soft'),
        gold: { DEFAULT: '#E8A33D', light: '#F6C66B', dark: '#B9771E', soft: '#FBF1E0' },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['var(--display)'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        brand: ['Cinzel', 'Georgia', 'serif'],
      },
    },
  },
  plugins: [],
};
