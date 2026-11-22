/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        glass: {
          border: 'rgba(255, 255, 255, 0.18)',
          'border-bright': 'rgba(255, 255, 255, 0.35)',
          surface: 'rgba(255, 255, 255, 0.08)',
          plate: 'rgba(15, 23, 42, 0.65)',
        }
      },
      backdropBlur: {
        xs: '2px',
        glass: '16px',
        heavy: '24px',
      }
    },
  },
  plugins: [],
}
