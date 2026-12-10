/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        paper: {
          DEFAULT: '#F6F1E7',
          cream: '#FBF8F1',
          linen: '#EDE5D5',
          kraft: '#E3D7C3',
          rule: '#D8CCB8',
          border: '#CBBFA9',
        },
        ink: {
          DEFAULT: '#2B231D',
          soft: '#5E5146',
          muted: '#8A7B6D',
        },
        terracotta: {
          DEFAULT: '#A64B2A',
          dark: '#863A1F',
          light: '#C86D4A',
          wash: '#F4E5DC',
        },
        forest: {
          DEFAULT: '#2F5233',
          dark: '#223D25',
          wash: '#E5EFE6',
        },
        ochre: {
          DEFAULT: '#C28B37',
          wash: '#F7EFE0',
        },
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        editorial: ['"Lora"', 'Georgia', 'serif'],
        sans: ['"Inter"', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        mono: ['"Courier Prime"', 'ui-monospace', 'monospace'],
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        gaming: ['"Inter"', 'sans-serif'],
      },
      spacing: {
        18: '4.5rem',
        22: '5.5rem',
        26: '6.5rem',
        30: '7.5rem',
        68: '17rem',
      },
      boxShadow: {
        'paper': '0 2px 10px rgba(43, 35, 29, 0.06), 0 1px 2px rgba(43, 35, 29, 0.08)',
        'paper-lg': '0 14px 36px rgba(43, 35, 29, 0.10), 0 2px 6px rgba(43, 35, 29, 0.06)',
        'book': '0 20px 50px -12px rgba(43, 35, 29, 0.18), 0 4px 12px rgba(43, 35, 29, 0.08)',
        'card-tactile': '3px 3px 0px 0px rgba(43, 35, 29, 0.12)',
      },
    },
  },
  plugins: [],
}
