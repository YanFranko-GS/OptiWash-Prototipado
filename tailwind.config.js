/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: { DEFAULT: '#0EA5E9', dark: '#0284C7', light: '#E0F2FE' },
        orange: { brand: '#F97316', hover: '#EA6C0A' },
        primary: { DEFAULT: '#2563EB', hover: '#1D4ED8' },
      },
      fontFamily: { sans: ['Inter', 'sans-serif'] },
    },
  },
  plugins: [],
}
