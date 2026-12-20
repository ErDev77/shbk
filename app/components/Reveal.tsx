'use client'

import { useEffect, useRef, type ReactNode } from 'react'

/** Fades content in when it scrolls into view. Content above the fold is left alone. */
export default function Reveal({
	children,
	className = '',
}: {
	children: ReactNode
	className?: string
}) {
	const ref = useRef<HTMLDivElement>(null)

	useEffect(() => {
		const el = ref.current
		if (!el) return
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
		if (el.getBoundingClientRect().top < window.innerHeight * 0.9) return
		el.dataset.reveal = 'hidden'
		const io = new IntersectionObserver(
			([entry]) => {
				if (entry.isIntersecting) {
					el.dataset.reveal = 'shown'
					io.disconnect()
				}
			},
			{ threshold: 0.15 },
		)
		io.observe(el)
		return () => io.disconnect()
	}, [])

	return (
		<div ref={ref} className={className}>
			{children}
		</div>
	)
}
