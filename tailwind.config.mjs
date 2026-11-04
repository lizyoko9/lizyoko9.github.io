/** @type {import('tailwindcss').Config} */
export default {
	content: ['./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}'],
	darkMode: 'class',
	theme: {
		extend: {
			fontFamily: {
				// 中英文统一用阿里妈妈方圆体（含完整拉丁字形）；生僻字回退系统字体
				sans: ['Alimama FangYuanTi', 'system-ui', 'sans-serif'],
				mono: ['Sometype Mono', 'Menlo', 'Monaco', 'Consolas', "Liberation Mono", "Courier New", 'monospace'],
				// 展示字体：得意黑（标题/站点名）
				display: ['Smiley Sans', 'system-ui', 'sans-serif'],
				// 宋体：随笔正文与页脚铭文（Noto Serif SC 仅在随笔页加载，其余场合回退系统宋体）
				serif: ['Noto Serif SC', 'Songti SC', 'STSong', 'Source Han Serif SC', 'SimSun', 'serif'],
			},
			colors: {
				// 航天蓝色阶 — 主色 600，浅色阶用于深色模式
				primary: {
					50: '#f0f3f7',
					100: '#e2e9f1',
					200: '#cbd7e7',
					300: '#b6c8e1',
					400: '#8fa9c9',
					500: '#4b6d98',
					600: '#2b4d7d',
					700: '#243f67',
					800: '#203754',
					900: '#192d45',
					950: '#111c2b',
				},
				// 黄铜色阶 — 浅色用于装饰，深色阶用于浅底文字
				accent: {
					50: '#faf7f0',
					100: '#f4ecd9',
					200: '#ead6ae',
					300: '#dec086',
					400: '#d4ac63',
					500: '#a47a32',
					600: '#856026',
					700: '#6f4f20',
					800: '#5c421f',
					900: '#4e381d',
					950: '#2c1e0e',
				},
			},
			typography: (theme) => ({
				DEFAULT: {
					css: {
						fontSize: '1.125rem',
						lineHeight: '1.8',
						'code::before': { content: '""' },
						'code::after': { content: '""' },
						code: {
							color: theme('colors.primary.600'),
							backgroundColor: theme('colors.slate.100'),
							padding: '0.2rem 0.4rem',
							borderRadius: '0.3rem',
							fontWeight: '500',
							fontSize: '0.875em',
							border: `1px solid ${theme('colors.slate.200')}`,
						},
						pre: {
							lineHeight: '1.6',
							borderRadius: '0.75rem',
							boxShadow: theme('boxShadow.lg'),
						},
						'pre code': {
							fontSize: '1rem',
							border: 'none',
							backgroundColor: 'transparent',
							padding: '0',
						},
						// 引用块美化
						blockquote: {
							fontStyle: 'normal',
							borderLeftColor: theme('colors.primary.400'),
							borderLeftWidth: '4px',
							backgroundColor: theme('colors.slate.50'),
							padding: '1rem 1.25rem',
							borderRadius: '0 0.5rem 0.5rem 0',
							color: theme('colors.slate.700'),
						},
						// 链接样式
						a: {
							color: theme('colors.primary.600'),
							textDecoration: 'none',
							borderBottom: `1px solid ${theme('colors.primary.300')}`,
							transition: 'border-color 0.2s, color 0.2s',
							'&:hover': {
								color: theme('colors.primary.700'),
								borderBottomColor: theme('colors.primary.600'),
							},
						},
						// 图片
						img: {
							borderRadius: '0.75rem',
						},
						// 表格
						table: {
							borderRadius: '0.5rem',
							overflow: 'hidden',
						},
						thead: {
							borderBottomColor: theme('colors.slate.300'),
						},
						'thead th': {
							backgroundColor: theme('colors.slate.50'),
							fontWeight: '600',
						},
					},
				},
				invert: {
					css: {
						code: {
							color: theme('colors.primary.300'),
							backgroundColor: theme('colors.slate.800'),
							border: `1px solid ${theme('colors.slate.700')}`,
						},
						pre: {
							backgroundColor: '#1e293b !important',
							borderColor: theme('colors.slate.700'),
							boxShadow: 'none',
						},
						'pre code': {
							backgroundColor: 'transparent',
							border: 'none',
						},
						blockquote: {
							backgroundColor: theme('colors.slate.900'),
							color: theme('colors.slate.300'),
							borderLeftColor: theme('colors.primary.500'),
						},
						a: {
							color: theme('colors.primary.300'),
							borderBottomColor: theme('colors.primary.700'),
							'&:hover': {
								color: theme('colors.primary.300'),
								borderBottomColor: theme('colors.primary.500'),
							},
						},
						'thead th': {
							backgroundColor: theme('colors.slate.800'),
						},
						'thead': {
							borderBottomColor: theme('colors.slate.700'),
						},
					},
				},
			}),
			// 自定义动画
			animation: {
				'fade-in': 'fadeIn 0.6s ease-out forwards',
				'fade-in-up': 'fadeInUp 0.6s ease-out forwards',
				'float': 'float 6s ease-in-out infinite',
				'bounce-arrow': 'bounceArrow 2s ease-in-out infinite',
				'spin-slow': 'spin 8s linear infinite',
			},
			keyframes: {
				fadeIn: {
					'0%': { opacity: '0' },
					'100%': { opacity: '1' },
				},
				fadeInUp: {
					'0%': { opacity: '0', transform: 'translateY(20px)' },
					'100%': { opacity: '1', transform: 'translateY(0)' },
				},
				float: {
					'0%, 100%': { transform: 'translateY(0px)' },
					'50%': { transform: 'translateY(-10px)' },
				},
				bounceArrow: {
					'0%, 100%': { transform: 'translateY(0)' },
					'50%': { transform: 'translateY(6px)' },
				},
			},
		},
	},
	plugins: [
		require('@tailwindcss/typography'),
	],
}

