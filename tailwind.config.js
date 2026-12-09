/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        walnut: {
          50: '#f8f3ee', 100: '#efe3d6', 200: '#dcc3a8', 300: '#c49e78',
          400: '#a97b52', 500: '#8b5e3c', 600: '#6f4a2f', 700: '#5a3a25',
          800: '#452c1c', 900: '#2f1e13',
        },
        cream: { DEFAULT: '#f5ecdd', 50: '#fdfaf4', 100: '#f9f2e6', 200: '#f5ecdd', 300: '#ecdcc2' },
        offwhite: '#faf8f4',
        beige: { DEFAULT: '#d9bf98', light: '#e8d6ba', dark: '#c4a57a' },
        charcoal: { DEFAULT: '#2b2724', light: '#4a4540', muted: '#7a726a' },
      },
      fontFamily: {
        display: ['Martel', 'Georgia', 'serif'],
        sans: ['Mukta', 'system-ui', 'sans-serif'],
      },
      // Mukta has a small x-height, so small sizes are nudged up for readability.
      fontSize: {
        xs: ['0.8125rem', { lineHeight: '1.15rem' }],
        sm: ['0.9375rem', { lineHeight: '1.4rem' }],
        base: ['1.0625rem', { lineHeight: '1.65rem' }],
      },
      boxShadow: {
        soft: '0 2px 20px -6px rgba(47,30,19,0.12)',
        lift: '0 18px 40px -16px rgba(47,30,19,0.28)',
      },
      keyframes: {
        fadeUp: { '0%': { opacity: 0, transform: 'translateY(14px)' }, '100%': { opacity: 1, transform: 'none' } },
        fadeIn: { '0%': { opacity: 0 }, '100%': { opacity: 1 } },
        slideIn: { '0%': { opacity: 0, transform: 'translateX(24px)' }, '100%': { opacity: 1, transform: 'none' } },
      },
      animation: {
        'fade-up': 'fadeUp .6s cubic-bezier(.2,.7,.2,1) both',
        'fade-in': 'fadeIn .3s ease both',
        'slide-in': 'slideIn .3s ease both',
      },
    },
  },
  plugins: [],
};
