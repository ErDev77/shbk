import Image from 'next/image'
import Link from 'next/link'

type LegalSection = {
	title: string
	paragraphs: string[]
	bullets?: string[]
}

type LegalPageProps = {
	title: string
	intro: string
	sections: LegalSection[]
}

export default function LegalPage({ title, intro, sections }: LegalPageProps) {
	return (
		<main className='min-h-screen bg-bg text-tx'>
			<header className='mx-auto flex min-h-[72px] max-w-[1120px] items-center justify-between gap-4 border-b border-bd px-4 py-3 sm:px-6 md:px-8'>
				<Link href='/' aria-label='SheetBake home' className='shrink-0'>
					<Image
						src='/sheetbake-logo.jpg'
						alt='SheetBake'
						width={180}
						height={42}
						priority
						className='block h-9 w-auto'
					/>
				</Link>

				<div className='flex items-center gap-3 text-sm text-mut sm:gap-5'>
					<Link href='/' className='hover:text-tx'>
						Back to site
					</Link>
				</div>
			</header>

			<div className='mx-auto max-w-[1120px] px-4 py-10 sm:px-6 sm:py-14 md:px-8'>
				<div className='mb-8 max-w-3xl sm:mb-10'>
					<span className='inline-flex rounded-full border border-bd bg-bg2 px-3 py-1 text-xs font-semibold text-mut'>
						Visual draft
					</span>
					<h1 className='mt-4 text-4xl font-bold tracking-tight sm:text-5xl'>
						{title}
					</h1>
					<p className='mt-4 text-base leading-7 text-mut sm:text-lg'>
						{intro}
					</p>
				</div>

				<div className='grid gap-6 lg:grid-cols-[minmax(0,1fr)_280px] lg:gap-8'>
					<article className='min-w-0 space-y-4'>
						{sections.map(section => (
							<section
								key={section.title}
								className='scroll-mt-6 rounded-xl border border-bd bg-bg p-5 sm:p-7'
							>
								<h2 className='text-xl font-semibold tracking-tight'>
									{section.title}
								</h2>

								<div className='mt-3 space-y-3 text-[15px] leading-7 text-mut'>
									{section.paragraphs.map(paragraph => (
										<p key={paragraph}>{paragraph}</p>
									))}
								</div>

								{section.bullets && (
									<ul className='mt-4 space-y-2 text-[15px] leading-7 text-mut'>
										{section.bullets.map(item => (
											<li key={item} className='flex gap-3'>
												<span className='mt-3 size-1.5 shrink-0 rounded-full bg-ac' />
												<span>{item}</span>
											</li>
										))}
									</ul>
								)}
							</section>
						))}
					</article>

					<aside className='h-fit rounded-xl border border-bd bg-bg2 p-5 sm:p-6'>
						<p className='text-sm font-semibold'>Preview notice</p>
						<p className='mt-2 text-sm leading-6 text-mut'>
							This copy is here to complete the visual design. Confirm the
							business details, data practices, and applicable rules before
							treating it as final.
						</p>

						<div className='mt-5 flex gap-3 border-t border-bd pt-5 text-sm'>
							<Link
								href='/privacy'
								className='font-medium underline underline-offset-4'
							>
								Privacy
							</Link>
							<Link
								href='/terms'
								className='font-medium underline underline-offset-4'
							>
								Terms
							</Link>
						</div>
					</aside>
				</div>
			</div>

			<footer className='mx-auto flex max-w-[1120px] flex-col gap-2 border-t border-bd px-4 py-6 text-sm text-mut sm:flex-row sm:justify-between sm:px-6 md:px-8'>
				<span>SheetBake</span>
				<Link href='/' className='hover:text-tx'>
					Back to home
				</Link>
			</footer>
		</main>
	)
}
