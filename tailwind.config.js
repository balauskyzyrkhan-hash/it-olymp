/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: { DEFAULT: '#7558DB', dark: '#5B3FC4', light: '#EEE9FF' },
        sun: '#FFB84D',
        mint: '#48C9B0',
        coral: '#FF8295',
        sky: '#62B9F4',
        page: '#F7F7FF',
        ink: { DEFAULT: '#292640', soft: '#77758C' },
      },
      fontFamily: { sans: ['Nunito', 'system-ui', 'Segoe UI', 'Roboto', 'sans-serif'] },
      boxShadow: { soft: '0 8px 30px -12px rgba(41,38,64,0.18)' },
      borderRadius: { '4xl': '2rem' },
    },
  },
  plugins: [],
};
