/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ['class'],
  content: ['./src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#F8FAFC',
        surface: '#FFFFFF',
        border: '#E2E8F0',
        navy: {
          DEFAULT: '#0F1E2E',
          light: '#1B2E44',
        },
        teal: {
          primary: '#0F5246',
          hover: '#115E59',
        },
        muted: {
          DEFAULT: '#F1F5F9',
          foreground: '#64748B',
        },
        mint: {
          bg: '#ECFDF5',
          text: '#065F46',
          border: '#A7F3D0',
        },
        amberBadge: {
          bg: '#FFFBEB',
          text: '#B45309',
          border: '#FDE68A',
        },
        slateBadge: {
          bg: '#F1F5F9',
          text: '#334155',
          border: '#E2E8F0',
        },
        roseBadge: {
          bg: '#FEF2F2',
          text: '#991B1B',
          border: '#FECACA',
        },
      },
      fontFamily: {
        sans: ['var(--font-sans)'],
        mono: ['var(--font-mono)'],
      },
      borderRadius: {
        xl: '0.875rem',
        lg: '0.75rem',
        md: '0.5rem',
        sm: '0.375rem',
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
};
