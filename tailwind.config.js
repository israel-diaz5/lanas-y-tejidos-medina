/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{html,ts}'],
  theme: {
    extend: {
      colors: {
        rosa: {
          DEFAULT: '#d7a6a6',
          50: '#fbf3f3',
          100: '#f5e3e3',
          200: '#eccccc',
          300: '#d7a6a6',
          400: '#c88585',
          500: '#b56a6a',
          600: '#9e5555',
          700: '#824646',
          800: '#6d3d3d',
          900: '#5d3636',
        },
        verde: {
          DEFAULT: '#9fb0a3',
          50: '#f4f6f4',
          100: '#e6ebe7',
          200: '#cdd7cf',
          300: '#9fb0a3',
          400: '#7f9484',
          500: '#647a69',
          600: '#4f6153',
          700: '#414f45',
          800: '#37423a',
          900: '#303832',
        },
        crema: {
          DEFAULT: '#faf7f2',
          100: '#fdfbf8',
          200: '#f5efe6',
        },
        grisTexto: '#6f6f6f',
      },
      fontFamily: {
        sans: ['Poppins', 'Arial', 'sans-serif'],
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
      },
      boxShadow: {
        soft: '0 10px 30px -12px rgba(120, 80, 80, 0.25)',
        card: '0 3px 14px rgba(0,0,0,0.08)',
      },
      keyframes: {
        'slide-in': {
          '0%': { transform: 'translateX(100%)' },
          '100%': { transform: 'translateX(0)' },
        },
        'fade-in': {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-400px 0' },
          '100%': { backgroundPosition: '400px 0' },
        },
      },
      animation: {
        'slide-in': 'slide-in 0.3s ease-out',
        'fade-in': 'fade-in 0.35s ease-out',
        shimmer: 'shimmer 1.4s linear infinite',
      },
    },
  },
  plugins: [],
};
