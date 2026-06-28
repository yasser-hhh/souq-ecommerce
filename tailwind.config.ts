import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        ink: '#1C2541',
        'ink-light': '#2C3A5C',
        sand: '#F5F1E8',
        'sand-dim': '#EAE3D3',
        gold: '#D9A441',
        'gold-dark': '#B8852E',
        forest: '#3A7D5C',
        rust: '#B23A48',
        line: '#D8CFB9'
      },
      fontFamily: {
        display: ['var(--font-cairo)', 'sans-serif'],
        body: ['var(--font-cairo)', 'sans-serif'],
        mono: ['var(--font-mono)', 'monospace']
      },
      borderRadius: {
        none: '0px',
        card: '2px'
      },
      backgroundImage: {
        perforation:
          'repeating-linear-gradient(90deg, transparent, transparent 6px, #D8CFB9 6px, #D8CFB9 8px)'
      }
    }
  },
  plugins: []
};

export default config;
