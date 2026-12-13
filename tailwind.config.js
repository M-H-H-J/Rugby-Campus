/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        heading: ['Newsreader', 'Georgia', 'serif'],
        body: ['"Libre Franklin"', 'system-ui', 'sans-serif'],
      },
      colors: {
        navy: '#00458c',
        'navy-deep': '#062B57',
        gold: '#f2b600',
        'gold-dark': '#8a6400',
        dark: '#071B33',
        ink: '#101E30',
        line: '#e5e9ef',
        // Input borders only (3.5:1 on white). Rules between rows stay `line`.
        'line-strong': '#7d8a9c',
        // Search tags: ✓ fits / ✗ doesn't fit.
        fit: { DEFAULT: '#065f46', bg: '#ecfdf5', line: '#a7f3d0' },
        miss: { DEFAULT: '#78350f', bg: '#fffbeb', line: '#fde68a' },
        muted: '#5b6b7d',
        faint: '#677489',
        terra: '#b5573a',
        'tier-gold': '#ffb700',
        'tier-navy': '#00458c',
        'tier-terra': '#b5573a',
        'tier-teal': '#0f766e',
      },
      borderRadius: {
        DEFAULT: '6px',
        md: '8px',
        lg: '10px',
        xl: '12px',
      },
      letterSpacing: {
        caps: '0.12em',
      },
      transitionDuration: {
        DEFAULT: '140ms',
      },
      transitionTimingFunction: {
        DEFAULT: 'cubic-bezier(0.2, 0, 0, 1)',
      },
    },
  },
  plugins: [],
}
