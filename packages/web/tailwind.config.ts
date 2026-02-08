import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './src/**/*.{ts,tsx}'
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f4f7ff',
          100: '#e5ebff',
          200: '#c6d2ff',
          300: '#9db1ff',
          400: '#6b86ff',
          500: '#4663f7',
          600: '#334bda',
          700: '#293bb0',
          800: '#23348c',
          900: '#1f2d71'
        }
      }
    }
  },
  plugins: []
};

export default config;

