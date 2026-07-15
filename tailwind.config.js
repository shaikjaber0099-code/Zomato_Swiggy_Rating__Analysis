/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          bg: '#080616',        // Deep purple-tinted black for body background
          card: '#110e2c',      // Card background
          cardHover: '#19163f', // Card hover state background
          border: '#241f53',    // Indigo border for cards
          purple: '#8b5cf6',    // Main brand purple (violet-500)
          indigo: '#6366f1',    // Indigo accent (indigo-500)
          pink: '#ec4899',      // Pink highlight for indicators (pink-500)
          teal: '#14b8a6',      // Teal for positive sentiment/scores
          coral: '#f43f5e',     // Coral/Rose for negative sentiment/scores
          gold: '#eab308'       // Gold for ratings
        }
      },
      fontFamily: {
        sans: ['Outfit', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'glow': '0 0 20px rgba(139, 92, 246, 0.15)',
        'glow-indigo': '0 0 20px rgba(99, 102, 241, 0.25)',
        'glow-teal': '0 0 20px rgba(20, 184, 166, 0.2)',
        'glow-coral': '0 0 20px rgba(244, 63, 94, 0.2)',
      }
    },
  },
  plugins: [],
}
