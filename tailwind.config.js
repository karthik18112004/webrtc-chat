/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        'display': ['var(--font-display)', 'sans-serif'],
        'mono': ['var(--font-mono)', 'monospace'],
      },
      colors: {
        void: '#080a0f',
        signal: '#00ff88',
        pulse: '#0095ff',
        warn: '#ff4455',
        muted: '#1a1f2e',
        border: '#252b3b',
        text: {
          primary: '#e8eaf0',
          secondary: '#6b7394',
          accent: '#00ff88',
        }
      },
      animation: {
        'pulse-slow': 'pulse 3s ease-in-out infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
        'slide-up': 'slideUp 0.4s ease-out forwards',
        'fade-in': 'fadeIn 0.3s ease-out forwards',
      },
      keyframes: {
        glow: {
          '0%': { boxShadow: '0 0 5px #00ff8840, 0 0 20px #00ff8820' },
          '100%': { boxShadow: '0 0 10px #00ff8880, 0 0 40px #00ff8840' },
        },
        slideUp: {
          '0%': { transform: 'translateY(20px)', opacity: 0 },
          '100%': { transform: 'translateY(0)', opacity: 1 },
        },
        fadeIn: {
          '0%': { opacity: 0 },
          '100%': { opacity: 1 },
        },
      },
    },
  },
  plugins: [],
}
