/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        charcoal: {
          950: '#0b0b0c',
          900: '#121213',
          850: '#181819',
          800: '#202021',
          700: '#2c2c2e',
        },
        ivory: {
          50: '#fbfaf8',
          100: '#f5f2ed',
          200: '#eae5dc',
          300: '#d9d2c5',
        },
        champagne: {
          100: '#e8dfcd',
          200: '#d8c8ad',
          300: '#c8b390',
          400: '#b79d75',
          500: '#9c825d',
        },
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Jost"', 'Inter', 'system-ui', 'sans-serif'],
      },
      letterSpacing: {
        luxe: '0.28em',
      },
      transitionTimingFunction: {
        luxe: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
      animation: {
        'fade-up': 'fadeUp 0.8s cubic-bezier(0.22, 1, 0.36, 1) both',
      },
      keyframes: {
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(18px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
};
