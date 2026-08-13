/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        espresso: '#2A1B14',
        roast: '#5C3A28',
        brass: '#C08A3E',
        cream: '#F6EFE3',
        creamDim: '#EFE5D4',
        sage: '#4A6B4F',
        rust: '#A23E2D',
      },
      fontFamily: {
        display: ['Fraunces', 'serif'],
        body: ['Inter', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'monospace'],
      },
      borderRadius: {
        xl2: '20px',
      },
    },
  },
  plugins: [],
};
