/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'Noto Sans Georgian', 'sans-serif'],
      },
      colors: {
        background: 'var(--bg)',
        surface: 'var(--surface)',
        primary: '#6366f1',
        secondary: '#a855f7',
        zinc: {
          50: '#fafafa',
          100: '#f4f4f5',
          200: '#e4e4e7',
          300: '#d4d4d8',
          400: '#a1a1aa',
          500: '#71717a',
          600: '#52525b',
          700: '#3f3f46',
          800: '#27272a',
          900: '#18181b',
        },
      },
      animation: {
        blob: 'blob 12s ease-in-out infinite',
        marquee: 'marquee 28s linear infinite',
        'reverse-marquee': 'marquee 28s linear infinite reverse',
      },
      keyframes: {
        blob: {
          '0%, 100%': { transform: 'translate3d(0px, 0px, 0px) scale(1)' },
          '33%': { transform: 'translate3d(30px, -40px, 0px) scale(1.08)' },
          '66%': { transform: 'translate3d(-20px, 20px, 0px) scale(0.94)' },
        },
        marquee: {
          '0%': { transform: 'translate3d(0%, 0, 0)' },
          '100%': { transform: 'translate3d(-50%, 0, 0)' },
        },
      },
    },
  },
  plugins: [],
};
