/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: 'var(--bg)',
        surface: 'var(--surface)',
        'surface-2': 'var(--surface-2)',
        ink: 'var(--ink)',
        'ink-2': 'var(--ink-2)',
        'ink-3': 'var(--ink-3)',
        line: 'var(--line)',
        swift: {
          yellow: '#FFC21A',
          hover: '#FFB300',
          ink: '#14120A',
        },
        chrome: {
          DEFAULT: '#111113',
          2: '#1B1B1F',
          ink: '#F3F2EE',
        },
        status: {
          live: '#12B76A',
          warn: '#F79009',
          loss: '#F04438',
          focus: '#3B6BFF',
        },
        subtle: '#F0EEE8',
        border: '#E2E8F0',
        matte: '#111113',
        charcoal: '#2E2E34',
        brand: {
          50: '#EFF6FF',
          100: '#DBEAFE',
          500: '#3B82F6',
          600: '#2563EB',
          700: '#1D4ED8',
          800: '#1E40AF',
          900: '#1E3A8A',
        },
        slate: {
          850: '#151F32',
          900: '#0F172A',
        },
        emerald: {
          50: '#ECFDF5',
          600: '#059669',
          700: '#047857',
        },
        amber: {
          50: '#FFFBEB',
          600: '#D97706',
          700: '#B45309',
        },
        crimson: {
          50: '#FEF2F2',
          600: '#DC2626',
          700: '#B91C1C',
        }
      },
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', '"SF Pro Text"', '"SF Pro Display"', '"SF Pro"', '"Helvetica Neue"', 'Helvetica', 'Arial', 'sans-serif'],
        display: ['-apple-system', 'BlinkMacSystemFont', '"SF Pro Display"', '"SF Pro"', '"Helvetica Neue"', 'Helvetica', 'sans-serif'],
        serif: ['"Instrument Serif"', 'Georgia', 'serif'],
        mono: ['"SF Mono"', 'SFMono-Regular', 'ui-monospace', 'Menlo', 'Monaco', 'Consolas', 'monospace'],
        handwriting: ['Caveat', 'cursive'],
      },
      borderRadius: {
        card: '24px',
        widget: '16px',
        input: '16px',
        pill: '999px',
      },
      boxShadow: {
        subtle: '0 1px 2px rgba(0, 0, 0, 0.04), 0 8px 24px rgba(0, 0, 0, 0.06)',
        card: '0 1px 2px rgba(0, 0, 0, 0.04), 0 8px 24px rgba(0, 0, 0, 0.06)',
        lift: '0 4px 12px rgba(0, 0, 0, 0.06), 0 20px 44px -8px rgba(14, 14, 16, 0.16)',
      }
    },
  },
  plugins: [],
}
