/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{html,js,jsx,ts,tsx,vue}'],
  theme: {
    extend: {
      colors: {
        'dino': {
          'primary': '#1a3a1a',
          'secondary': '#245a24',
          'accent': '#4ade80',
          'dark-bg': '#2e4d3d',
          'card-bg': '#3c6652',
          'text-light': '#f0ead2',
          'text-accent': '#a7d8a8',
        },
      },
      fontFamily: {
        'raleway': ['Raleway', 'sans-serif'],
      },
      backgroundImage: {
        'dino-gradient': 'linear-gradient(135deg, #1a3a1a 0%, #245a24 100%)',
        'card-gradient': 'linear-gradient(135deg, #4a7a5b, #5c8a70)',
      },
      keyframes: {
        'pulse-timer': {
          '0%, 100%': { transform: 'scale(1)' },
          '50%': { transform: 'scale(1.1)' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'slide-up': {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
      animation: {
        'pulse-timer': 'pulse-timer 0.6s infinite',
        'fade-in': 'fade-in 0.3s ease',
        'slide-up': 'slide-up 0.4s ease',
      },
    },
  },
  plugins: [],
};
