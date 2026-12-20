'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'

const STORAGE_KEY = 'sb-cookie-choice'

export default function CookieBanner() {
	const [visible, setVisible] = useState(false)

	useEffect(() => {
		try {
			setVisible(!window.localStorage.getItem(STORAGE_KEY))
		} catch {
			setVisible(true)
		}
	}, [])

	function choose(value: 'essential' | 'all') {
		try {
			window.localStorage.setItem(STORAGE_KEY, value)
		} catch {
			// Баннер всё равно закроется, если хранилище недоступно.
		}

		setVisible(false)
	}

	if (!visible) return null

	return (
		<aside
			aria-label='Cookie preferences'
			className='fixed inset-x-3 bottom-3 z-50 mx-auto max-w-[1120px]'
		>
			<div className='grid gap-5 rounded-2xl border border-bd bg-bg p-5 shadow-xl sm:p-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center'>
				<div>
					<p className='font-semibold'>Your privacy, your choice</p>
					<p className='mt-1 max-w-3xl text-sm leading-6 text-mut'>
						This is a visual preview. No analytics or advertising cookies are
						connected. Your choice is remembered only in this browser.
					</p>
					<Link
						href='/privacy'
						className='mt-2 inline-block text-sm font-semibold text-tx underline decoration-bd underline-offset-4 hover:decoration-tx'
					>
						Read the privacy draft
					</Link>
				</div>

				<div className='flex flex-col gap-2 sm:flex-row'>
					<button
						type='button'
						className='btn btn-ghost w-full sm:w-auto'
						onClick={() => choose('essential')}
					>
						Essential only
					</button>
					<button
						type='button'
						className='btn w-full sm:w-auto'
						onClick={() => choose('all')}
					>
						Accept all
					</button>
				</div>
			</div>
		</aside>
	)
}
