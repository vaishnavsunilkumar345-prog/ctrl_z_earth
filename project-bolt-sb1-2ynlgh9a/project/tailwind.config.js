/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      keyframes: {
        'pulse-glow': {
          '0%, 100%': { boxShadow: '0 0 16px rgba(16, 185, 129, 0.35)' },
          '50%': { boxShadow: '0 0 28px rgba(34, 211, 238, 0.6)' },
        },
        'panel-in-left': {
          '0%': { opacity: '0', transform: 'translate3d(-20px, 8px, 0) scale(0.97)' },
          '100%': { opacity: '1', transform: 'translate3d(0, 0, 0) scale(1)' },
        },
        'panel-out-left': {
          '0%': { opacity: '1', transform: 'translate3d(0, 0, 0) scale(1)' },
          '100%': { opacity: '0', transform: 'translate3d(-16px, 6px, 0) scale(0.97)' },
        },
        'modal-in': {
          '0%': { opacity: '0', transform: 'translate3d(0, 14px, 0) scale(0.96)' },
          '100%': { opacity: '1', transform: 'translate3d(0, 0, 0) scale(1)' },
        },
        'modal-out': {
          '0%': { opacity: '1', transform: 'translate3d(0, 0, 0) scale(1)' },
          '100%': { opacity: '0', transform: 'translate3d(0, 10px, 0) scale(0.97)' },
        },
        'backdrop-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'backdrop-out': {
          '0%': { opacity: '1' },
          '100%': { opacity: '0' },
        },
        'popover-in': {
          '0%': { opacity: '0', transform: 'translate3d(0, -6px, 0) scale(0.98)' },
          '100%': { opacity: '1', transform: 'translate3d(0, 0, 0) scale(1)' },
        },
        'fade-up': {
          '0%': { opacity: '0', transform: 'translate3d(0, 10px, 0)' },
          '100%': { opacity: '1', transform: 'translate3d(0, 0, 0)' },
        },
      },
      animation: {
        'pulse-glow': 'pulse-glow 2.4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'panel-in-left': 'panel-in-left 320ms cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'panel-out-left': 'panel-out-left 220ms cubic-bezier(0.4, 0, 1, 1) forwards',
        'modal-in': 'modal-in 320ms cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'modal-out': 'modal-out 200ms cubic-bezier(0.4, 0, 1, 1) forwards',
        'backdrop-in': 'backdrop-in 260ms ease-out forwards',
        'backdrop-out': 'backdrop-out 200ms ease-in forwards',
        'popover-in': 'popover-in 200ms cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'fade-up': 'fade-up 380ms cubic-bezier(0.16, 1, 0.3, 1) backwards',
      },
    },
  },
  plugins: [],
};
