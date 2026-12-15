/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#eef6ff',
          100: '#d9ecff',
          200: '#bcdcff',
          300: '#8ec4ff',
          400: '#59a4ff',
          500: '#3182f6',
          600: '#1e63e0',
          700: '#1a4fb8',
          800: '#1a4293',
          900: '#1e3a5f',
          950: '#152645',
        },
        accent: {
          400: '#4a90d9',
          500: '#2f6fb8',
        },
      },
      fontFamily: {
        display: ['"Playfair Display"', 'serif'],
        sans: ['"DM Sans"', 'ui-sans-serif', 'system-ui'],
      },
      boxShadow: {
        card: '0 4px 20px -4px rgba(30,58,95,0.15)',
        soft: '0 2px 10px rgba(0,0,0,0.06)',
      },
      animation: {
        'fade-in': 'fadeIn .4s ease-in-out',
        'slide-up': 'slideUp .4s ease-out',
      },
      keyframes: {
        fadeIn: { '0%': { opacity: 0 }, '100%': { opacity: 1 } },
        slideUp: { '0%': { opacity: 0, transform: 'translateY(12px)' }, '100%': { opacity: 1, transform: 'translateY(0)' } },
      },
    },
  },
  plugins: [],
}
