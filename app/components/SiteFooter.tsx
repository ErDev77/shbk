import Image from 'next/image'
import Link from 'next/link'

type SocialPlatform = 'x' | 'instagram' | 'linkedin'

type SocialLink = {
	label: string
	href: string
	platform: SocialPlatform
}

type SiteFooterProps = {
	socials: SocialLink[]
}

function SocialIcon({ platform }: { platform: SocialPlatform }) {
	if (platform === 'instagram') {
		return (
			<svg
				aria-hidden='true'
				viewBox='0 0 24 24'
				className='size-[18px]'
				fill='none'
				stroke='currentColor'
				strokeWidth='1.8'
			>
				<rect x='3' y='3' width='18' height='18' rx='5' />
				<circle cx='12' cy='12' r='4' />
				<circle cx='18' cy='6.5' r='0.8' fill='currentColor' stroke='none' />
			</svg>
		)
	}

	if (platform === 'linkedin') {
		return (
			<span aria-hidden='true' className='text-sm font-bold leading-none'>
				in
			</span>
		)
	}

	return (
		<svg
			aria-hidden='true'
			viewBox='0 0 24 24'
			className='size-[17px]'
			fill='currentColor'
		>
			<path d='M18.9 2H22l-7.1 8.1L23.2 22h-6.5l-5.1-7.4L5 22H1.8l7.6-8.7L.8 2h6.7l4.6 6.8L18.9 2Zm-1.1 17.9h1.8L6.3 4h-2l13.5 15.9Z' />
		</svg>
	)
}

export default function SiteFooter({ socials }: SiteFooterProps) {
	return (
		<footer className='border-t border-bd bg-bg'>
			<div className='mx-auto grid max-w-[1120px] gap-10 px-4 py-10 sm:px-6 sm:py-12 md:px-8 lg:grid-cols-[1.5fr_1fr_1fr_1fr] lg:gap-8'>
				<div>
					<Link href='/' aria-label='SheetBake home' className='inline-flex'>
						<Image
							src='/sheetbake-logo.jpg'
							alt='SheetBake'
							width={180}
							height={42}
							className='h-40 w-auto'
						/>
					</Link>

					<p className='mt-4 max-w-xs text-sm leading-6 text-mut'>
						Clean supplier lists, ready for your store.
					</p>

					<nav aria-label='Social networks' className='mt-5 flex gap-2.5'>
						{socials.map(social => (
							<a
								key={social.label}
								href={social.href}
								target='_blank'
								rel='noreferrer'
								aria-label={social.label}
								className='inline-flex size-10 items-center justify-center rounded-full border border-bd text-mut transition-colors hover:border-tx hover:text-tx'
							>
								<SocialIcon platform={social.platform} />
							</a>
						))}
					</nav>
				</div>

				<nav aria-label='Product'>
					<h2 className='text-sm font-semibold'>Product</h2>
					<ul className='mt-4 space-y-3 text-sm text-mut'>
						<li>
							<Link href='/app' className='hover:text-tx'>
								Open app
							</Link>
						</li>
						<li>
							<Link href='/app?sample=1' className='hover:text-tx'>
								Try sample
							</Link>
						</li>
						<li>
							<Link href='/#pricing' className='hover:text-tx'>
								Pricing
							</Link>
						</li>
					</ul>
				</nav>

				<nav aria-label='Company'>
					<h2 className='text-sm font-semibold'>Company</h2>
					<ul className='mt-4 space-y-3 text-sm text-mut'>
						<li>
							<Link href='/' className='hover:text-tx'>
								Home
							</Link>
						</li>
						<li>
							<Link href='/#how' className='hover:text-tx'>
								How it works
							</Link>
						</li>
					</ul>
				</nav>

				<nav aria-label='Legal'>
					<h2 className='text-sm font-semibold'>Legal</h2>
					<ul className='mt-4 space-y-3 text-sm text-mut'>
						<li>
							<Link href='/privacy' className='hover:text-tx'>
								Privacy
							</Link>
						</li>
						<li>
							<Link href='/terms' className='hover:text-tx'>
								Terms
							</Link>
						</li>
					</ul>
				</nav>
			</div>

			<div className='border-t border-bd'>
				<div className='mx-auto flex max-w-[1120px] flex-col gap-2 px-4 py-5 text-xs text-mut sm:flex-row sm:justify-between sm:px-6 md:px-8'>
					<span>© {new Date().getFullYear()} SheetBake</span>
					<span>Made for calmer product updates.</span>
				</div>
			</div>
		</footer>
	)
}
