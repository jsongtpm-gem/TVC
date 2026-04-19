import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        burgundy: {
          50:  '#fdf2f4',
          100: '#fbe8ec',
          200: '#f5c7d0',
          300: '#eda0b0',
          400: '#e06680',
          500: '#c94060',
          600: '#a62f4a',
          700: '#6B2737',
          800: '#4e1d28',
          900: '#2C1810',
        },
        gold: {
          300: '#d4b483',
          400: '#c9a86c',
          500: '#9B7D4C',
          600: '#7d6236',
        },
        ivory: {
          50:  '#fdfaf5',
          100: '#F5EFE0',
          200: '#EDE4CC',
          300: '#E8DCC8',
        },
      },
      fontFamily: {
        serif:    ['var(--font-playfair)', 'Playfair Display', 'Georgia', 'serif'],
        body:     ['var(--font-source-serif)', 'Source Serif 4', 'Georgia', 'serif'],
        sans:     ['system-ui', 'sans-serif'],
      },
      typography: (theme: (path: string) => string) => ({
        wine: {
          css: {
            '--tw-prose-body':        theme('colors.burgundy.900'),
            '--tw-prose-headings':    theme('colors.burgundy.800'),
            '--tw-prose-lead':        theme('colors.burgundy.700'),
            '--tw-prose-links':       theme('colors.burgundy.700'),
            '--tw-prose-bold':        theme('colors.burgundy.900'),
            '--tw-prose-counters':    theme('colors.gold.500'),
            '--tw-prose-bullets':     theme('colors.gold.400'),
            '--tw-prose-hr':          theme('colors.gold.300'),
            '--tw-prose-quotes':      theme('colors.burgundy.800'),
            '--tw-prose-quote-borders': theme('colors.gold.400'),
            '--tw-prose-captions':    theme('colors.burgundy.700'),
            '--tw-prose-code':        theme('colors.burgundy.800'),
            '--tw-prose-pre-code':    theme('colors.ivory.100'),
            '--tw-prose-pre-bg':      theme('colors.burgundy.800'),
            '--tw-prose-th-borders':  theme('colors.gold.400'),
            '--tw-prose-td-borders':  theme('colors.ivory.300'),
          },
        },
      }),
    },
  },
  plugins: [],
}

export default config
