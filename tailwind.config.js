/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        gold: {
          50: '#fdf8e7',
          100: '#faefc8',
          200: '#f5df90',
          300: '#efc850',
          400: '#eab308',
          500: '#ca9604',
          600: '#a17403',
          700: '#7a5604',
          800: '#64460a',
          900: '#563b0f',
        },
        art: {
          primary: '#8B4513',
          secondary: '#D4AF37',
          accent: '#2C1810',
          dark: '#1a0f0a',
          cream: '#FDF5E6',
        }
      },
      fontFamily: {
        serif: ['Playfair Display', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'shimmer': 'shimmer 2s linear infinite',
      },
      keyframes: {
        shimmer: {
          '0%': { backgroundPosition: '-1000px 0' },
          '100%': { backgroundPosition: '1000px 0' },
        }
      }
    },
  },
  plugins: [],
}
