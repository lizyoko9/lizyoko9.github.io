/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-sans)'],
        mono: ['var(--font-mono)'],
        serif: ['var(--font-serif)'],
      },
      typography: {
        DEFAULT: {
          css: {
            '--tw-prose-body': 'var(--e-ink)',
            '--tw-prose-headings': 'var(--e-ink)',
            '--tw-prose-bold': 'var(--e-ink)',
            '--tw-prose-links': 'var(--e-accent)',
            '--tw-prose-bullets': 'var(--e-muted)',
            '--tw-prose-counters': 'var(--e-muted)',
            '--tw-prose-hr': 'var(--e-line)',
            '--tw-prose-th-borders': 'var(--e-muted)',
            '--tw-prose-td-borders': 'var(--e-line)',
            '--tw-prose-quotes': 'var(--e-ink)',
            '--tw-prose-quote-borders': 'var(--e-accent)',
            '--tw-prose-captions': 'var(--e-muted)',
            '--tw-prose-code': 'var(--e-ink)',
            '--tw-prose-pre-code': 'var(--e-ink)',
            '--tw-prose-pre-bg': 'var(--e-soft)',
            fontSize: '1.125rem',
            lineHeight: '1.88',
            'code::before': { content: 'none' },
            'code::after': { content: 'none' },
            code: {
              backgroundColor: 'var(--e-soft)',
              padding: '.15em .3em',
              fontWeight: '500',
              fontSize: '.89em',
            },
            pre: { lineHeight: '1.68', borderRadius: '0' },
            'pre code': { backgroundColor: 'transparent', padding: '0' },
            blockquote: { fontStyle: 'normal' },
            a: { textUnderlineOffset: '.22em', textDecorationThickness: '1px' },
            'thead th': { paddingBlock: '.65em' },
          },
        },
      },
    },
  },
  plugins: [require('@tailwindcss/typography')],
}
