/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#245B4A',
        'primary-deep': '#183F33',
        secondary: '#A8C5AE',
        canvas: '#F7F6F0',
        surface: '#FFFFFF',
        accent: '#EBA978',
        'accent-soft': '#F7D9C2',
        highlight: '#F3E6B8',
        ink: '#28332F',
        muted: '#78847D',
        line: '#E7E9E2',
        success: '#3E7C65',
        danger: '#B4543F',
        info: '#4C6E8A',
      },
      fontFamily: {
        display: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        body: ['Inter', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        xl: '1.1rem',
        '2xl': '1.6rem',
        '3xl': '2rem',
      },
      boxShadow: {
        soft: '0 16px 40px -26px rgba(40, 51, 47, 0.35)',
        lift: '0 24px 60px -32px rgba(36, 91, 74, 0.4)',
      },
      maxWidth: {
        shell: '1240px',
      },
    },
  },
  plugins: [],
};
