import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './lib/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        canvas: '#EAEAE6',
        surface: '#F4F4F0',
        obsidian: '#141413',
        ink: {
          DEFAULT: '#111110',
          muted: '#55554F',
          subtle: '#76766E',
        },
        vermilion: {
          DEFAULT: '#FF3B1F',
          hover: '#E02E14',
        },
      },
      fontFamily: {
        display: ['"Coolvetica"', '"CreatoDisplay"', 'sans-serif'],
        'display-cond': ['"Coolvetica Cond"', '"Coolvetica"', 'sans-serif'],
        sans: ['"CreatoDisplay"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      screens: {
        xsm: '320px',
        sm: '480px',
        md: '768px',
        lg: '1024px',
        xl: '1280px',
        xxl: '1440px',
      },
      borderRadius: {
        bento: '20px',
        media: '12px',
      },
    },
  },
  plugins: [],
};

export default config;
