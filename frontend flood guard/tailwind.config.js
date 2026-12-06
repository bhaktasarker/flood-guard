/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: ['class', '[data-theme="dark"]'],
  theme: {
    extend: {
      colors: {
        fg: {
          bg: 'var(--fg-bg)',
          bg2: 'var(--fg-bg2)',
          card: 'var(--fg-card)',
          border: 'var(--fg-border)',
          text: 'var(--fg-text)',
          muted: 'var(--fg-muted)',
          accent: 'var(--fg-accent)',
          high: 'var(--fg-high)',
          med: 'var(--fg-med)',
          low: 'var(--fg-low)'
        }
      },
      boxShadow: {
        glow: '0 0 24px -6px rgba(25, 182, 255, 0.35), inset 0 0 28px -22px rgba(74, 163, 255, 0.6)'
      }
    }
  },
  plugins: []
};
