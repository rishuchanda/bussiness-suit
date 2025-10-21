/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/client/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Theme colors for different invoice types
        wedding: {
          primary: '#8B0000', // Maroon
          secondary: '#FFD700', // Gold
          accent: '#FFC0CB', // Pastel Pink
        },
        music: {
          primary: '#000000', // Black
          secondary: '#00FFFF', // Electric Blue
          accent: '#C0C0C0', // Metallic Silver
        },
        corporate: {
          primary: '#4A5568', // Neutral Gray
          secondary: '#E2E8F0', // Light Gray
          accent: '#3182CE', // Blue
        },
      },
    },
  },
  plugins: [],
};
