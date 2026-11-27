import plugin from 'tailwindcss/plugin';

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#eef4ff', 100: '#dfe9ff', 200: '#c5d6ff', 300: '#a2bcff',
          400: '#7e99fb', 500: '#5b76f4', 600: '#3f55e6', 700: '#3343ce',
          800: '#2c3aa5', 900: '#2a3682', 950: '#1a2350',
        },
        accent: {
          50: '#e8fff4', 100: '#c8ffe4', 200: '#90fdcb', 300: '#52f5ae',
          400: '#1de592', 500: '#00c979', 600: '#00a262', 700: '#008050',
          800: '#026542', 900: '#025338', 950: '#002e1f',
        },
        comfort: {
          bg: '#f3ecda',
          card: '#faf6ea',
          ink: '#3d3a2f',
          soft: '#6b6553',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Sora', 'Inter', 'system-ui', 'sans-serif'],
      },
      animation: {
        'fade-up': 'fadeUp .6s ease both',
        float: 'float 6s ease-in-out infinite',
      },
      keyframes: {
        fadeUp: { '0%': { opacity: 0, transform: 'translateY(16px)' }, '100%': { opacity: 1, transform: 'translateY(0)' } },
        float: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-10px)' } },
      },
    },
  },
  plugins: [
    // `comfort:` variant -> applies when <html class="comfort"> (eye-comfort / sepia theme)
    plugin(({ addVariant }) => addVariant('comfort', '.comfort &')),
  ],
};
