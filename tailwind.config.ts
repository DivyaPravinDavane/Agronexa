import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './lib/**/*.{js,ts,jsx,tsx,mdx}',
    './hooks/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    screens: {
      xs: '360px',
      sm: '640px',
      md: '768px',
      lg: '1024px',
      xl: '1280px',
      '2xl': '1440px',
    },
    extend: {
      colors: {
        primary: {
          50: '#F0F9F1',
          100: '#DDF1E0',
          200: '#BCE3C3',
          300: '#8FCE9C',
          400: '#55B36A',
          500: '#2E9E4F',
          600: '#1F8A3E',
          700: '#1B7A38',
          800: '#166330',
          900: '#0F4A24',
        },
        accent: {
          orange: '#F59E0B',
          'amber-50': '#FFF7E6',
        },
        ink: {
          900: '#111827',
          600: '#4B5563',
          400: '#9CA3AF',
        },
        surface: '#FFFFFF',
        canvas: '#F6FAF6',
        border: '#E5EFE6',
        danger: '#DC2626',
        info: '#2563EB',
        success: '#16A34A',
      },
      fontFamily: {
        sans: ['var(--font-plus-jakarta)', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        'fluid-h1': ['clamp(2.25rem, 8vw, 4.5rem)', { lineHeight: '1.05', letterSpacing: '-0.025em' }],
        'fluid-h2': ['clamp(1.5rem, 5vw, 2.5rem)', { lineHeight: '1.15', letterSpacing: '-0.02em' }],
      },
      boxShadow: {
        soft: '0 4px 20px rgba(31, 138, 62, 0.08)',
        'soft-lg': '0 10px 30px rgba(31, 138, 62, 0.12)',
        card: '0 2px 12px rgba(17, 24, 39, 0.04), 0 4px 20px rgba(31, 138, 62, 0.06)',
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.25rem',
      },
      keyframes: {
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        wave: {
          '0%, 100%': { transform: 'rotate(0deg)' },
          '20%': { transform: 'rotate(16deg)' },
          '40%': { transform: 'rotate(-8deg)' },
          '60%': { transform: 'rotate(14deg)' },
          '80%': { transform: 'rotate(-4deg)' },
        },
      },
      animation: {
        shimmer: 'shimmer 1.6s linear infinite',
        wave: 'wave 1.8s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};

export default config;
