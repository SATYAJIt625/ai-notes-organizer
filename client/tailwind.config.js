/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-body)', 'system-ui', 'sans-serif'],
        display: ['var(--font-display)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'monospace'],
      },
      colors: {
        ink: {
          50:  '#f5f3ef',
          100: '#e8e4db',
          200: '#d3ccc0',
          300: '#b8ad9e',
          400: '#9c8d7a',
          500: '#847560',
          600: '#6e6051',
          700: '#5a4f45',
          800: '#4a413a',
          900: '#3d362f',
          950: '#201d19',
        },
        accent: {
          50:  '#fdf7ee',
          100: '#faecd6',
          200: '#f5d5ab',
          300: '#efb976',
          400: '#e8953f',
          500: '#e37520',
          600: '#d45c16',
          700: '#b04416',
          800: '#8c3619',
          900: '#712e18',
          950: '#3d150a',
        },
        sage: {
          50:  '#f3f7f4',
          100: '#e0ebe3',
          200: '#c2d7c8',
          300: '#97bba1',
          400: '#679876',
          500: '#467b56',
          600: '#356244',
          700: '#2c4f38',
          800: '#25402e',
          900: '#1f3527',
          950: '#0f1e16',
        },
      },
      animation: {
        'fade-in': 'fadeIn 0.4s ease-out forwards',
        'slide-up': 'slideUp 0.35s ease-out forwards',
        'slide-in-right': 'slideInRight 0.3s ease-out forwards',
        'scale-in': 'scaleIn 0.2s ease-out forwards',
        'spin-slow': 'spin 2s linear infinite',
        'pulse-soft': 'pulseSoft 2s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideInRight: {
          '0%': { opacity: '0', transform: 'translateX(20px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        scaleIn: {
          '0%': { opacity: '0', transform: 'scale(0.95)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        pulseSoft: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.6' },
        },
      },
      boxShadow: {
        'card': '0 2px 8px -1px rgba(0,0,0,0.08), 0 1px 3px -1px rgba(0,0,0,0.06)',
        'card-hover': '0 8px 24px -4px rgba(0,0,0,0.12), 0 2px 8px -2px rgba(0,0,0,0.08)',
        'modal': '0 20px 60px -10px rgba(0,0,0,0.2)',
      },
    },
  },
  plugins: [],
};
