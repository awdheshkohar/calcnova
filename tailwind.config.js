/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter var', 'Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace'],
      },
      colors: {
        brand: {
          50: '#eef4ff', 100: '#dbe6ff', 200: '#bdd1ff', 300: '#90b1ff', 400: '#5c88fb',
          500: '#3862f5', 600: '#2447e0', 700: '#1e39b5', 800: '#1d3290', 900: '#1d2e72', 950: '#151d45',
        },
        accent: {
          400: '#38d6c4', 500: '#14b8a6', 600: '#0d9488',
        },
        ink: {
          50: '#f6f7fb', 100: '#eceef5', 200: '#d9dcea', 300: '#b8bdd3', 400: '#8f97b5',
          500: '#6b7394', 600: '#4d5573', 700: '#353c56', 800: '#1f2438', 900: '#12162a', 950: '#0b0e1c',
        },
      },
      boxShadow: {
        soft: '0 1px 2px rgba(16,24,40,.04), 0 8px 24px -12px rgba(16,24,40,.12)',
        lift: '0 2px 4px rgba(16,24,40,.04), 0 18px 40px -16px rgba(36,71,224,.25)',
        glow: '0 0 0 1px rgba(56,98,245,.15), 0 20px 60px -20px rgba(56,98,245,.45)',
      },
      borderRadius: { '2xl': '1rem', '3xl': '1.5rem' },
      keyframes: {
        'fade-up': { '0%': { opacity: '0', transform: 'translateY(6px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
        'pop': { '0%': { transform: 'scale(.96)', opacity: '0' }, '100%': { transform: 'scale(1)', opacity: '1' } },
      },
      animation: { 'fade-up': 'fade-up .35s cubic-bezier(.2,.7,.3,1) both', pop: 'pop .18s ease-out both' },
    },
  },
  plugins: [],
}
