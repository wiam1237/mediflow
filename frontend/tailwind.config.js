/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'mf-blue': '#1A73E8',
        'mf-green': '#34A853',
        'mf-gray': '#F5F7FA',
        'mf-white': '#FFFFFF',
        'mf-ink': '#1E293B',
        'mf-text-muted': '#64748B',
        'mf-border': '#E2E8F0',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        display: ['Inter', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
