export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#1a202c', // Dark theme primary background
        accent: '#38b2ac',  // Accent color for highlights
        secondary: '#2d3748', // Secondary background
        textPrimary: '#e2e8f0', // Primary text color
        textAccent: '#81e6d9',  // Accent text color
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
      boxShadow: {
        custom: '0 4px 6px rgba(0, 0, 0, 0.1)',
      },
      transitionProperty: {
        width: 'width',
        spacing: 'margin, padding',
      },
    },
  },
  plugins: [],
}