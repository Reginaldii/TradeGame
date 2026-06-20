/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
        display: ['Bebas Neue', 'Impact', 'sans-serif'],
      },
      colors: {
        arcade: {
          bg: '#09090f',
          panel: '#10101a',
          card: '#14141f',
          border: '#1e1e3a',
          text: '#e2e8f0',
          muted: '#6b7280',
          buy: '#00ff88',
          sell: '#ff3355',
          wait: '#fbbf24',
          xp: '#38bdf8',
          gold: '#ffd700',
          purple: '#a855f7',
        },
      },
      boxShadow: {
        buy: '0 0 20px rgba(0, 255, 136, 0.4)',
        sell: '0 0 20px rgba(255, 51, 85, 0.4)',
        wait: '0 0 20px rgba(251, 191, 36, 0.4)',
        xp: '0 0 20px rgba(56, 189, 248, 0.4)',
        gold: '0 0 20px rgba(255, 215, 0, 0.5)',
      },
      animation: {
        ticker: 'ticker 60s linear infinite',
        fadeIn: 'fadeIn 0.25s ease-out',
        slideUp: 'slideUp 0.3s ease-out',
        popIn: 'popIn 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)',
        scorePop: 'scorePop 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)',
        glowPulse: 'glowPulse 2s ease-in-out infinite',
        shake: 'shake 0.4s ease-out',
        float: 'float 3s ease-in-out infinite',
      },
      keyframes: {
        ticker: {
          '0%': { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(16px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        popIn: {
          '0%': { transform: 'scale(0.6)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        scorePop: {
          '0%': { transform: 'scale(0.5) translateY(10px)', opacity: '0' },
          '60%': { transform: 'scale(1.2) translateY(-5px)', opacity: '1' },
          '100%': { transform: 'scale(1) translateY(0)', opacity: '1' },
        },
        glowPulse: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.6' },
        },
        shake: {
          '0%, 100%': { transform: 'translateX(0)' },
          '20%': { transform: 'translateX(-6px)' },
          '40%': { transform: 'translateX(6px)' },
          '60%': { transform: 'translateX(-4px)' },
          '80%': { transform: 'translateX(4px)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-6px)' },
        },
      },
    },
  },
  plugins: [],
};
