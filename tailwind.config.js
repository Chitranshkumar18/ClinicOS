/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: {
          primary: '#F7F6F0',
          secondary: '#E5EAE1',
        },
        primary: {
          DEFAULT: '#78927C',
          light: '#8fa893',
          dark: '#5e7561',
        },
        charcoal: {
          DEFAULT: '#343A35',
          dark: '#242925',
          light: '#4b534d',
        },
        champagne: {
          DEFAULT: '#D6B77A',
          light: '#e2ca9c',
          dark: '#c4a05a',
        },
        muted: {
          DEFAULT: '#858A83',
          light: '#9da29b',
          dark: '#6d726b',
        },
        border: '#E8E7DF',
        success: {
          DEFAULT: '#6E9878',
          light: '#e8f2ea',
        },
        warning: {
          DEFAULT: '#D5A75D',
          light: '#fbf4e8',
        },
        error: {
          DEFAULT: '#C87570',
          light: '#faeeee',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      boxShadow: {
        'soft': '0 2px 10px rgba(52, 58, 53, 0.04), 0 1px 3px rgba(52, 58, 53, 0.02)',
        'soft-md': '0 4px 18px rgba(52, 58, 53, 0.06), 0 2px 6px rgba(52, 58, 53, 0.03)',
        'soft-lg': '0 10px 30px rgba(52, 58, 53, 0.08), 0 4px 12px rgba(52, 58, 53, 0.04)',
      },
      borderRadius: {
        'xl': '0.875rem',
        '2xl': '1.25rem',
      },
    },
  },
  plugins: [],
};
