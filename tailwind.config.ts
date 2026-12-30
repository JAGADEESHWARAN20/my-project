import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './lib/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        canvas: '#06070A',
        surface: 'rgba(255, 255, 255, 0.035)',
        ink: {
          DEFAULT: '#F4F4F5',
          muted: '#A1A1AA',
          subtle: '#71717A',
        },
        cobalt: {
          DEFAULT: '#3B82F6',
          hover: '#60A5FA',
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
