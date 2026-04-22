/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        background: '#07111F',
        surface: '#0F1B2E',
        surfaceElevated: '#15233A',
        border: '#263652',
        textPrimary: '#F3F7FB',
        textSecondary: '#A8B5C7',
        textMuted: '#6C7C93',
        accent: '#3DDC97',
        warning: '#F6C453',
        danger: '#FF7B7B',
        info: '#74A8FF',
      },
    },
  },
  plugins: [],
}
