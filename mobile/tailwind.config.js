/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        navy: {
          900: '#0a0e27',
          800: '#0f172a',
          700: '#1e293b',
        },
        indigo: {
          400: '#818cf8',
          500: '#6366f1',
          600: '#4f46e5',
        },
      },
      backgroundColor: {
        'glass': 'rgba(15, 23, 42, 0.7)',
        'glass-light': 'rgba(99, 102, 241, 0.1)',
      },
      borderColor: {
        'glass': 'rgba(99, 102, 241, 0.2)',
        'glass-light': 'rgba(99, 102, 241, 0.3)',
      },
    },
  },
  plugins: [],
};
