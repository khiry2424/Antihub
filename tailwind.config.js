/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Figtree"', '"Segoe UI"', 'system-ui', 'sans-serif'],
        display: ['"Figtree"', '"Segoe UI"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'Consolas', 'ui-monospace', 'monospace'],
      },
      colors: {
        carbon: {
          bg: '#0A0C10',
          surface: '#14171F',
          elevated: '#1B1F28',
          recessed: '#0E1117',
          dock: '#11141B',
          accent: '#32C282',
        },
      },
    },
  },
  plugins: [],
};
