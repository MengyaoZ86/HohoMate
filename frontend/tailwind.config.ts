import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#172026',
        mist: '#eef3f0',
        moss: '#607466',
        coral: '#d96f5f',
        gold: '#d9a441'
      }
    }
  },
  plugins: []
} satisfies Config;
