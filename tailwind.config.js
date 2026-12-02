/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          950: '#070b12',
          900: '#0b111b',
          850: '#0f1622',
          800: '#131c2a',
          750: '#182233',
          700: '#1e2a3d',
          600: '#2a3a52',
        },
        accent: {
          DEFAULT: '#4cc4ff',
          soft: '#8ad8ff',
          dim: '#1b6f94',
        },
        warn: '#ffb547',
        danger: '#ff5c5c',
        ok: '#5ee0a0',
      },
      fontFamily: {
        sans: ['Inter', 'Segoe UI', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Consolas', 'monospace'],
      },
      boxShadow: {
        panel: '0 1px 0 rgba(255,255,255,0.04) inset, 0 18px 40px -24px rgba(0,0,0,0.9)',
      },
    },
  },
  plugins: [],
}
