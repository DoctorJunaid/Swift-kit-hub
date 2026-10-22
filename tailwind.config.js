/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: '#F8FAFC',
        surface: '#FFFFFF',
        subtle: '#F1F5F9',
        border: '#E2E8F0',
        matte: '#1B1B1B',
        charcoal: '#3D3D3D',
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
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'Roboto', 'sans-serif'],
        mono: ['Inter', 'ui-monospace', 'monospace'],
        display: ['Montserrat', 'Inter', 'sans-serif'],
      },
      boxShadow: {
        'subtle': '0 1px 2px rgba(15, 23, 42, 0.04)',
        'card': '0 1px 3px rgba(15, 23, 42, 0.05), 0 1px 2px rgba(15, 23, 42, 0.03)',
      },
      borderRadius: {
        'input': '6px',
        'card': '8px',
      }
    },
  },
  plugins: [],
}
