/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Manrope"', '"Noto Sans Gurmukhi"', 'system-ui', 'sans-serif'],
        gurmukhi: ['"Noto Sans Gurmukhi"', '"Manrope"', 'sans-serif'],
      },
      colors: {
        ink: '#26221e',
        muted: '#5d554d',
        accent: '#a3441d',
        'accent-hover': '#8e3717',
        line: '#e8dfd4',
        paper: '#faf6ef',
        canvas: '#fcf9f4',
      },
      boxShadow: {
        card: '0 3px 16px rgba(48, 34, 19, 0.055)',
        dock: '0 3px 16px rgba(48, 34, 19, 0.08)',
      },
    },
  },
  plugins: [],
};
