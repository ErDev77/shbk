'use client'

import { useEffect, useState } from 'react'

type Theme = 'light' | 'dark'

export default function ThemeToggle() {
	const [theme, setTheme] = useState<Theme>('light')

	useEffect(() => {
		const appRoot = document.querySelector<HTMLElement>(
			'[data-theme-scope="app"]',
		)

		let savedTheme: Theme = 'light'

		try {
			savedTheme =
				window.localStorage.getItem('sb-app-theme') === 'dark'
					? 'dark'
					: 'light'
		} catch {}

		if (appRoot) appRoot.dataset.theme = savedTheme
		setTheme(savedTheme)
	}, [])

function toggle() {
	const appRoot = document.querySelector<HTMLElement>(
		'[data-theme-scope="app"]',
	)
	if (!appRoot) return

	const next: Theme = theme === 'dark' ? 'light' : 'dark'

	appRoot.classList.add('theme-anim')
	appRoot.dataset.theme = next

	try {
		window.localStorage.setItem('sb-app-theme', next)
	} catch {}

	setTheme(next)
	window.setTimeout(() => appRoot.classList.remove('theme-anim'), 400)
}

	const dark = theme === 'dark'
	return (
		<button
			type='button'
			onClick={toggle}
			aria-label={
				dark ? 'Switch to light appearance' : 'Switch to dark appearance'
			}
			className='inline-flex size-11 cursor-pointer items-center justify-center rounded-lg border border-bd text-tx transition-colors hover:bg-bg2'
		>
			{dark ? (
				<svg
					width='18'
					height='18'
					viewBox='0 0 24 24'
					fill='none'
					stroke='currentColor'
					strokeWidth='2'
					strokeLinecap='round'
					aria-hidden='true'
				>
					<circle cx='12' cy='12' r='4' />
					<path d='M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4' />
				</svg>
			) : (
				<svg
					width='18'
					height='18'
					viewBox='0 0 24 24'
					fill='none'
					stroke='currentColor'
					strokeWidth='2'
					strokeLinecap='round'
					strokeLinejoin='round'
					aria-hidden='true'
				>
					<path d='M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z' />
				</svg>
			)}
		</button>
	)
}
