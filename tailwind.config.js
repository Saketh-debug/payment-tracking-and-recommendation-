/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        background: '#0F0F0F',
        surface: '#1A1A1A',
        surfaceElevated: '#222222',
        border: '#2A2A2A',
        textPrimary: '#F5F5F5',
        textSecondary: '#9A9A9A',
        textMuted: '#555555',
        accent: '#4ADE80',
        warning: '#FACC15',
        danger: '#F87171',
        info: '#60A5FA',
      }
    },
  },
  plugins: [],
}
