import Image from 'next/image'
import Link from 'next/link'

export const metadata = {
	title: 'Page not found · SheetBake',
}

export default function NotFound() {
	return (
		<main className='flex min-h-screen flex-col bg-bg text-tx'>
			<header className='flex min-h-[72px] w-full items-center justify-center border-b border-bd px-4 py-3 sm:px-6 md:px-8'>
				<Link href='/' aria-label='SheetBake home' className='shrink-0'>
					<Image
						src='/sheetbake-logo.jpg'
						alt='SheetBake'
						width={180}
						height={42}
						priority
						className='block h-30 w-auto'
					/>
				</Link>
			</header>

			<section className='flex flex-1 items-center justify-center px-4 py-16 text-center sm:px-6 md:px-8'>
				<div className='mx-auto max-w-2xl'>
					<p className='font-mono text-md font-medium text-okt'>
						Page not found
					</p>

					<h1 className='mt-4 text-4xl font-bold tracking-tight sm:text-5xl'>
						We couldn't find that page
					</h1>

					<p className='mx-auto mt-5 max-w-xl text-base leading-7 text-mut sm:text-lg'>
						The page may have moved, or the link may be outdated. Let's get you
						back on track.
					</p>

					<div className='mt-8 flex flex-col justify-center gap-3 sm:flex-row'>
						<Link href='/' className='btn'>
							Back to home
						</Link>
						<Link href='/app' className='btn btn-ghost'>
							Open the converter
						</Link>
					</div>
				</div>
			</section>
		</main>
	)
}
