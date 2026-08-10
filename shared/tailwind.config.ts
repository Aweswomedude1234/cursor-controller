import type { Config } from 'tailwindcss'

export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Open Sans"', 'sans-serif'],
      },
      colors: {
        primary: '#5b8cff',
        'primary-hover': '#7aa0ff',
        accent2: '#38e8d0',
        accent3: '#a879ff',
        success: '#34d399',
        danger: '#ff5c73',
        warning: '#ffcf6b',
        text: {
          primary: '#f4f6fb',
          secondary: '#a7b0c2',
          muted: '#6b7488',
        },
        glass: {
          DEFAULT: 'rgba(255,255,255,0.06)',
          strong: 'rgba(255,255,255,0.10)',
          border: 'rgba(255,255,255,0.14)',
        },
      },
      borderRadius: {
        DEFAULT: '20px',
        glass: '20px',
      },
      backdropBlur: {
        glass: '24px',
      },
      boxShadow: {
        glass: '0 8px 40px rgba(0,0,0,0.45)',
      },
    },
  },
  plugins: [],
} satisfies Config
