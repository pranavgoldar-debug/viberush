import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        void: '#07060B',
        onyx: '#0E0C16',
        slate2: '#171327',
        line: 'rgba(168,131,255,0.14)',
        neon: {
          DEFAULT: '#A855F7',
          deep: '#7C3AED',
          glow: '#C084FC',
        },
        volt: {
          DEFAULT: '#38BDF8',
          deep: '#0EA5E9',
          glow: '#7DD3FC',
        },
        pulse: '#F471B5',
        ink: '#F4F1FB',
        mute: '#9A93B5',
      },
      fontFamily: {
        display: ['var(--font-display)', 'system-ui', 'sans-serif'],
        body: ['var(--font-body)', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        '4xl': '2rem',
      },
      boxShadow: {
        'neon-sm': '0 0 20px -6px rgba(168,85,247,0.55)',
        neon: '0 0 40px -8px rgba(168,85,247,0.6), 0 0 80px -20px rgba(56,189,248,0.35)',
        glass: '0 8px 32px rgba(3,2,8,0.55), inset 0 1px 0 rgba(255,255,255,0.06)',
      },
      backgroundImage: {
        'rush-gradient': 'linear-gradient(120deg,#A855F7 0%,#7C3AED 45%,#38BDF8 100%)',
        'rush-radial': 'radial-gradient(60% 80% at 50% 0%, rgba(124,58,237,0.35), transparent 70%)',
      },
      keyframes: {
        floaty: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-12px)' } },
        pulseGlow: {
          '0%,100%': { opacity: '0.55', transform: 'scale(1)' },
          '50%': { opacity: '1', transform: 'scale(1.06)' },
        },
        marquee: { '0%': { transform: 'translateX(0)' }, '100%': { transform: 'translateX(-50%)' } },
        equalizer: { '0%,100%': { height: '30%' }, '50%': { height: '100%' } },
      },
      animation: {
        floaty: 'floaty 7s ease-in-out infinite',
        pulseGlow: 'pulseGlow 4s ease-in-out infinite',
        marquee: 'marquee 28s linear infinite',
        equalizer: 'equalizer 1.1s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
export default config;
