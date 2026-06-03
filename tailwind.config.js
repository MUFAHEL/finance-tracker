/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        income: '#1D9E75',
        expense: '#A32D2D',
      },
    },
  },
  plugins: [],
}
