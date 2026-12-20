import type { CSSProperties } from 'react'
import Link from 'next/link'
import Reveal from './components/Reveal'
import SplitText from './components/SplitText'
import BrandLogo from './components/BrandLogo'
import SiteFooter from './components/SiteFooter'
import HeroBeforeAfter from './components/HeroBeforeAfter'


const before = [
	['BR-2041', 'Brake pad set front', '18.40', '120', ''],
	['BR-2042', 'Brake pad set rear', '16.10', '0', 'off'],
	['FL-1100', 'Oil filter', '4.25', '340', ''],
	['FL-1100', 'Oil filter', '4.25', '340', 'off'],
	['SP-3307', 'Spark plug, 4 pcs', '9.80', '85', ''],
	['WP-0912', 'Wiper blade 22in', '6.90', '210', ''],
]
const after = [
	['BR-2041', 'Brake pad set front', '$26.99', '120'],
	['FL-1100', 'Oil filter', '$6.99', '340'],
	['SP-3307', 'Spark plug, 4 pcs', '$14.99', '85'],
	['WP-0912', 'Wiper blade 22in', '$10.99', '210'],
]
const chips = [
	'Skip 1 header row',
	'EUR to USD at 1.08',
	'Markup +35%',
	'Round to .99',
	'Drop zero stock',
	'Remove duplicates',
	'Rename columns for Shopify',
]
const steps = [
	[
		'Drop the file',
		'Drag in the supplier .CSV or .XLSX and check the live preview.',
	],
	[
		'Set the rules once',
		'Header, markup, rounding, currency, filters. Save them as a recipe.',
	],
	[
		'Apply and export',
		'Next week, drop the new file, apply the recipe, download the CSV.',
	],
]
const plans = [
	{
		name: 'Free',
		price: '$0',
		items: ['Up to 100 rows per file', '1 basic export', 'No card, no signup'],
	},
	{
		name: 'Starter',
		price: '$19',
		items: [
			'Up to 2,000 rows',
			'3 saved recipes',
			'Markup % or fixed',
			'Rounding and column mapping',
		],
	},
	{
		name: 'Pro',
		price: '$39',
		pro: true,
		items: [
			'Up to 15,000 rows',
			'Unlimited recipes',
			'Currency conversion',
			'Merge price lists',
			'Duplicate removal',
		],
	},
	{
		name: 'Scale',
		price: '$79',
		items: [
			'Up to 50,000 rows',
			'Multiple stores and profiles',
			'Priority support',
		],
	},
]

const d = (ms: number) => ({ '--d': `${ms}ms` }) as CSSProperties
const i = (n: number) => ({ '--i': n }) as CSSProperties

const th =
	'whitespace-nowrap bg-bg2 px-3 py-2 text-left font-medium text-mut sm:px-4'
const td = 'whitespace-nowrap border-t border-bd px-3 py-2 sm:px-4'

export default function Home() {
	return (
		<>
			<header className='mx-auto flex h-18 max-w-[1120px] items-center justify-between border-b border-bd px-4 sm:px-6 md:px-8'>
				<BrandLogo className='fade-up' />
				<nav
					className='fade-up flex items-center gap-3 text-[15px] text-mut sm:gap-4 md:gap-6'
					style={d(100)}
				>
					<a href='#how' className='hidden hover:text-tx sm:block'>
						Tools
					</a>
					<a href='#pricing' className='hidden hover:text-tx min-[420px]:block'>
						Pricing
					</a>
					<a href='#' className='hidden hover:text-tx sm:block'>
						Login
					</a>
					<Link href='/app' className='btn'>
						Open App
					</Link>
				</nav>
			</header>

			<section className='hero-showcase relative isolate overflow-hidden'>
				<div
					aria-hidden='true'
					className='hero-showcase-grid pointer-events-none absolute inset-0'
				/>
				<div
					aria-hidden='true'
					className='hero-showcase-glow pointer-events-none absolute -right-20 -top-12 h-[420px] w-[420px] sm:h-[560px] sm:w-[560px]'
				/>

				<div className='relative z-10 mx-auto max-w-[1120px] px-4 pb-12 pt-10 sm:px-6 sm:pb-16 sm:pt-14 md:px-8 md:pt-16'>
					<div className='grid items-center gap-10 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:gap-12'>
						<div>
							<h1 className='max-w-[720px] text-[2rem] font-bold leading-[1.08] tracking-tight sm:text-5xl lg:text-[3.25rem]'>
								<SplitText text='Turn messy supplier price lists into store-ready CSVs in 10 seconds.' />
							</h1>

							<p className='fade-up mt-5 max-w-[640px] text-lg text-mut md:text-xl'>
								Save your cleanup and markup rules as a recipe. Next week, drop
								in the new file and apply it. Processed 100% locally in your
								browser.
							</p>

							<div className='fade-up mt-8 flex flex-col gap-3 min-[480px]:flex-row'>
								<Link href='/app' className='btn'>
									Try free, no signup needed
								</Link>
								<Link href='/app?sample=1' className='btn btn-ghost'>
									Try with a sample file
								</Link>
							</div>
						</div>

						<div className='fade-up'>
							<HeroBeforeAfter />
						</div>
					</div>

					<Link
						href='/app'
						className='fade-up mt-8 flex items-center gap-3.5 rounded-[10px] border-[1.5px] border-dashed border-mut bg-bg/90 px-4 py-4 text-mut backdrop-blur-sm transition-colors hover:border-ac sm:px-6 sm:py-5'
					>
						<svg
							width='20'
							height='20'
							viewBox='0 0 24 24'
							fill='none'
							stroke='currentColor'
							strokeWidth='2'
							aria-hidden='true'
						>
							<path d='M12 16V4M6 10l6-6 6 6M4 20h16' />
						</svg>
						<span>
							<b className='font-semibold text-tx'>Drag and drop</b> your
							supplier .CSV or .XLSX file here. Preview the first 20 rows
							instantly.
						</span>
					</Link>
				</div>
			</section>

			<section id='how' className='border-y border-bd bg-bg2 py-12 sm:py-16'>
				<Reveal className='mx-auto max-w-[1120px] px-4 sm:px-6 md:px-8'>
					<h2 className='text-2xl font-bold tracking-tight sm:text-3xl'>
						One recipe turns the left file into the right one.
					</h2>
					<div className='mt-5 flex flex-wrap gap-2'>
						{chips.map((c, n) => (
							<span
								key={c}
								style={i(n)}
								className='rise rounded-full border border-bd bg-bg px-3.5 py-1.5 text-sm'
							>
								<i className='mr-2 inline-block size-2 rounded-full bg-ac' />
								{c}
							</span>
						))}
					</div>
					<div className='mt-8 grid gap-6 lg:grid-cols-2'>
						<div className='overflow-hidden rounded-[10px] border border-bd bg-bg'>
							<div className='flex justify-between bg-bg2 px-4 py-3 text-sm font-semibold'>
								acme_wholesale_q4.xlsx{' '}
								<span className='font-normal text-mut'>8 rows</span>
							</div>
							<div className='overflow-x-auto'>
								<table className='w-full border-collapse font-mono text-[13px]'>
									<tbody>
										<tr>
											<td colSpan={4} className={`${td} italic text-mut`}>
												ACME WHOLESALE price list Q4
											</td>
										</tr>
										<tr>
											{['Item#', 'Description', 'Cost EUR', 'Qty'].map(h => (
												<th key={h} className={th}>
													{h}
												</th>
											))}
										</tr>
										{before.map(r => (
											<tr
												key={r[0] + r[3] + r[4]}
												className={r[4] ? 'text-mut line-through' : ''}
											>
												{r.slice(0, 4).map((c, j) => (
													<td key={j} className={td}>
														{c}
													</td>
												))}
											</tr>
										))}
									</tbody>
								</table>
							</div>
						</div>
						<div className='overflow-hidden rounded-[10px] border border-bd bg-bg'>
							<div className='flex justify-between bg-bg2 px-4 py-3 text-sm font-semibold'>
								shopify_import.csv{' '}
								<span className='font-medium text-okt'>4 products ready</span>
							</div>
							<div className='overflow-x-auto'>
								<table className='w-full border-collapse font-mono text-[13px]'>
									<tbody>
										<tr>
											{['Variant SKU', 'Title', 'Price', 'Inventory'].map(h => (
												<th key={h} className={th}>
													{h}
												</th>
											))}
										</tr>
										{after.map((r, n) => (
											<tr key={r[0]} style={i(n + 4)} className='rise-o'>
												<td className={td}>{r[0]}</td>
												<td className={td}>{r[1]}</td>
												<td className={`${td} font-medium text-okt`}>{r[2]}</td>
												<td className={td}>{r[3]}</td>
											</tr>
										))}
									</tbody>
								</table>
							</div>
							<div className='flex items-center justify-between border-t border-bd p-4 text-sm text-mut'>
								<span>Recipe: Acme to Shopify</span>
								<Link href='/app?sample=1' className='btn'>
									Export CSV
								</Link>
							</div>
						</div>
					</div>
				</Reveal>
			</section>

			<section className='mx-auto max-w-[1120px] px-4 py-12 sm:px-6 sm:py-16 md:px-8'>
				<Reveal>
					<h2 className='text-2xl font-bold tracking-tight sm:text-3xl'>
						Three steps, then it is a weekly habit.
					</h2>
					<div className='mt-8 grid border-t border-tx md:grid-cols-3'>
						{steps.map(([t, desc], n) => (
							<div key={t} style={i(n * 2)} className='rise pr-7 pt-6'>
								<span className='mb-2.5 block font-mono text-sm font-medium text-okt'>
									{n + 1}
								</span>
								<b className='mb-1.5 block text-lg'>{t}</b>
								<p className='text-mut'>{desc}</p>
							</div>
						))}
					</div>
				</Reveal>
			</section>

			<section className='bg-tx py-12 text-bg sm:py-16'>
				<Reveal className='mx-auto max-w-[1120px] px-4 sm:px-6 md:px-8'>
					<h2 className='max-w-[640px] text-2xl font-bold tracking-tight sm:text-3xl'>
						Your supplier prices never leave your browser.
					</h2>
					<p className='mt-4 max-w-[600px] text-lg text-bg/70'>
						Files are read and converted on your device. Only your recipe rules
						are saved to your account, never the rows of your price list.
					</p>
				</Reveal>
			</section>

			<section
				id='pricing'
				className='mx-auto max-w-[1120px] px-4 py-12 sm:px-6 sm:py-16 md:px-8'
			>
				<Reveal>
					<h2 className='text-2xl font-bold tracking-tight sm:text-3xl'>
						Pricing that pays for itself in one update.
					</h2>
					<div className='mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4'>
						{plans.map((p, n) => (
							<div
								key={p.name}
								style={i(n)}
								className={`rise flex flex-col gap-1.5 rounded-[10px] bg-bg p-6 ${p.pro ? 'border-2 border-tx' : 'border border-bd'}`}
							>
								<div className='flex items-center justify-between text-lg font-semibold'>
									{p.name}
									{p.pro && (
										<span className='rounded-full bg-btn px-2.5 py-0.5 text-xs font-semibold text-white'>
											Most popular
										</span>
									)}
								</div>
								<div className='text-4xl font-bold tracking-tight'>
									{p.price}
									{p.price !== '$0' && (
										<span className='text-[15px] font-normal tracking-normal text-mut'>
											{' '}
											/mo
										</span>
									)}
								</div>
								<ul className='mt-3 flex flex-col gap-2 text-[15px]'>
									{p.items.map(it => (
										<li key={it}>
											<span className='mr-2.5 inline-block size-1.5 rounded-full bg-ac align-middle' />
											{it}
										</li>
									))}
								</ul>
							</div>
						))}
					</div>
				</Reveal>
			</section>

			<SiteFooter
				socials={[
					{
						label: 'X',
						platform: 'x',
						href: 'https://x.com/your-handle',
					},
					{
						label: 'Instagram',
						platform: 'instagram',
						href: 'https://www.instagram.com/your-handle/',
					},
					{
						label: 'LinkedIn',
						platform: 'linkedin',
						href: 'https://www.linkedin.com/company/your-company/',
					},
				]}
			/>
		</>
	)
}
