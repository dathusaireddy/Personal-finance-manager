/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f0fdf4',
          100: '#dcfce7',
          200: '#bbf7d0',
          500: '#10b981', // Emerald-500
          600: '#059669', // Emerald-600
          700: '#047857', // Emerald-700
          800: '#065f46',
          900: '#064e3b',
        },
        darkbg: {
          900: '#121212', // Material-like dark surface
          800: '#1e1e1e', // Card background
          700: '#2d2d2d', // Border / Hover
          600: '#3d3d3d',
        }
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
