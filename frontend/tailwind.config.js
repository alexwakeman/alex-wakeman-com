/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Dancing Script"', 'cursive'],
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      colors: {
        bark: { DEFAULT: '#4A3728', light: '#6B4F3A' },
        canopy: {
          deep: '#2F5D3A',
          mid: '#4C8B5B',
          light: '#8FBF7F',
          pale: '#C9E4B8',
        },
        parchment: { DEFAULT: '#F5F1E6', dark: '#EAE3D2' },
        bloom: '#D9A441',
        ink: '#1F2A24',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        bob: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(6px)' },
        },
      },
      animation: {
        bob: 'bob 2.2s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
