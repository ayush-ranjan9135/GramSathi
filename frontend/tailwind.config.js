/** @type {import('tailwindcss').Config} */

/*
 * GramSathi design tokens
 * neel   indigo dye      brand, actions, links
 * sarson mustard field   highlight, "waiting" states
 * dhaan  paddy green     progress, resolved states
 * laal   brick red       urgent, destructive
 * ink    cool neutrals   text, borders, surfaces
 */
const neel = {
  50: '#F1F4FC', 100: '#E1E8F8', 200: '#C5D2F1', 300: '#9BB0E5', 400: '#6B86D4',
  500: '#4563C0', 600: '#2E4AA6', 700: '#243B87', 800: '#1D2F6B', 900: '#16234F', 950: '#0E1734',
};

module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ["'Anek Latin'", "'Anek Devanagari'", 'system-ui', 'sans-serif'],
        sans: ['Manrope', "'Anek Devanagari'", 'system-ui', 'sans-serif'],
        hand: ['Kalam', 'cursive'],
      },
      colors: {
        neel,
        primary: neel[600],
        sarson: {
          50: '#FFF9E6', 100: '#FEF0BF', 200: '#FDE28A', 300: '#FBD04F', 400: '#F5BC1E',
          500: '#DFA10B', 600: '#B57C07', 700: '#875B0A', 800: '#6A470D',
        },
        dhaan: {
          50: '#EEF8F1', 100: '#D5EEDC', 200: '#AEDDBC', 300: '#7CC593', 400: '#4BA76B',
          500: '#2F8C52', 600: '#217141', 700: '#1B5A35', 800: '#17472C',
        },
        laal: {
          50: '#FDF1EF', 100: '#FBDDD8', 200: '#F5B9B0', 500: '#D2432F', 600: '#B23322', 700: '#8E291B',
        },
        ink: {
          50: '#F6F7FA', 100: '#ECEEF3', 200: '#DDE1EA', 300: '#C3C9D6', 400: '#949DB0',
          500: '#646E86', 600: '#4C556B', 700: '#384055', 800: '#242B3D', 900: '#151B2B',
        },
      },
      boxShadow: {
        card: '0 1px 2px rgba(22,35,79,.05)',
        lift: '0 2px 4px rgba(22,35,79,.05), 0 12px 28px -8px rgba(22,35,79,.16)',
        float: '0 4px 10px rgba(22,35,79,.08), 0 28px 56px -16px rgba(22,35,79,.30)',
      },
      borderRadius: { card: '14px' },
      keyframes: {
        'fade-in': { from: { opacity: 0 }, to: { opacity: 1 } },
        'rise-in': { from: { opacity: 0, transform: 'translateY(14px)' }, to: { opacity: 1, transform: 'none' } },
        'pin-drop': {
          '0%': { opacity: 0, transform: 'translate(-50%, calc(-100% - 28px))' },
          '100%': { opacity: 1, transform: 'translate(-50%, -100%)' },
        },
        ping2: { '0%': { transform: 'scale(.6)', opacity: .7 }, '100%': { transform: 'scale(2.4)', opacity: 0 } },
        shimmer: { '100%': { transform: 'translateX(100%)' } },
      },
      animation: {
        'fade-in': 'fade-in .25s ease-out both',
        'rise-in': 'rise-in .45s cubic-bezier(.2,.8,.2,1) both',
        'pin-drop': 'pin-drop .6s cubic-bezier(.2,1.1,.3,1) both',
        ping2: 'ping2 1.8s ease-out infinite',
        shimmer: 'shimmer 1.4s infinite',
      },
    },
  },
  plugins: [],
};
