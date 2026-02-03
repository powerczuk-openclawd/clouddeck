/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './src/renderer/**/*.{js,ts,jsx,tsx,html}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Cloudflare brand colors
        cf: {
          orange: '#F6821F',
          'orange-dark': '#E05F00',
        },
        // macOS-style colors
        macos: {
          'light-bg': 'rgba(246, 246, 246, 0.95)',
          'dark-bg': 'rgba(30, 30, 30, 0.95)',
          'light-surface': 'rgba(255, 255, 255, 0.8)',
          'dark-surface': 'rgba(45, 45, 45, 0.8)',
          'light-border': 'rgba(0, 0, 0, 0.1)',
          'dark-border': 'rgba(255, 255, 255, 0.1)',
        },
        // Status colors
        status: {
          success: '#34C759',
          warning: '#FF9500',
          error: '#FF3B30',
          info: '#007AFF',
        }
      },
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', 'SF Pro Text', 'Helvetica Neue', 'sans-serif'],
        mono: ['SF Mono', 'Menlo', 'Monaco', 'monospace'],
      },
      fontSize: {
        '2xs': '0.625rem', // 10px
      },
      spacing: {
        '4.5': '1.125rem',
        '18': '4.5rem',
      },
      borderRadius: {
        'macos': '10px',
      },
      backdropBlur: {
        'macos': '20px',
      },
      animation: {
        'spin-slow': 'spin 2s linear infinite',
        'pulse-soft': 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      }
    },
  },
  plugins: [],
}
