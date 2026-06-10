// tailwind.config.ts
import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: ['class'],
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        mint: {
          50: '#e8fdf5',
          100: '#c8f5e4',
          200: '#a8f0d6',
          400: '#4dd4a0',
          600: '#1a9e70',
          800: '#0f6e56',
          900: '#085041',
        },
        lavender: {
          50: '#f3effe',
          100: '#e5ddfc',
          200: '#d4c5f9',
          400: '#9b7fe8',
          600: '#6d4ed4',
          800: '#4a33a3',
        },
        aqua: {
          50: '#edfafe',
          100: '#d0f5fc',
          200: '#b8eaf4',
          400: '#3cbbd6',
          600: '#1a8fa8',
          800: '#0d6b80',
        },
        beige: {
          50: '#fdf9f4',
          100: '#f5f0e8',
          200: '#ece4d4',
          400: '#d4c4a0',
        },
      },
      borderRadius: {
        '4xl': '28px',
        '3xl': '24px',
        '2xl': '20px',
      },
      boxShadow: {
        soft: '0 2px 12px rgba(0, 80, 60, 0.07)',
        'soft-hover': '0 8px 28px rgba(0, 80, 60, 0.12)',
        'soft-lg': '0 16px 48px rgba(0, 80, 60, 0.14)',
      },
      animation: {
        'fade-in': 'fadeIn 0.3s ease forwards',
        'slide-up': 'slideUp 0.35s ease forwards',
        'slide-in': 'slideIn 0.3s ease forwards',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideIn: {
          '0%': { opacity: '0', transform: 'translateX(-12px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
      },
    },
  },
  plugins: [require('@tailwindcss/typography')],
};

export default config;
