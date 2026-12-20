import type { CSSProperties } from 'react'
import Link from 'next/link'
import BrandLogo from './components/BrandLogo'
import Reveal from './components/Reveal'
import SiteFooter from './components/SiteFooter'

export const metadata = {
	title: 'SheetBake — supplier price lists to store-ready CSV',
	description:
		'Clean supplier price lists, apply pricing rules and prepare store-ready CSV files in your browser.',
}

type IconName =
	| 'spark'
	| 'table'
	| 'wand'
	| 'shield'
	| 'clock'
	| 'store'
	| 'arrow'
	| 'check'
	| 'upload'
	| 'sliders'

const iconPaths: Record<IconName, string> = {
	spark:
		'M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3z M19 14l.8 2.2L22 17l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 14z',
	table: 'M4 5h16v14H4z M4 10h16 M4 14h16 M9 5v14 M15 5v14',
	wand: 'M15 4l5 5 M3 21l12-12 M7 5l1 2 2 1-2 1-1 2-1-2-2-1 2-1 1-2z M17 14l.8 1.7L20 16.5l-2.2.8L17 19l-.8-1.7-2.2-.8 2.2-.8L17 14z',
	shield:
		'M12 3l8 3v5c0 5-3.4 8.5-8 10-4.6-1.5-8-5-8-10V6l8-3z M8.5 12l2.2 2.2 4.8-4.8',
	clock: 'M12 8v5l3 2 M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z',
	store:
		'M4 10h16l-1-6H5l-1 6z M5 10v10h14V10 M9 20v-6h6v6 M3 10h18 M6 7h.01 M10 7h.01 M14 7h.01 M18 7h.01',
	arrow: 'M5 12h14 M13 6l6 6-6 6',
	check: 'M5 12l4 4L19 6',
	upload: 'M12 16V4 M7 9l5-5 5 5 M4 20h16',
	sliders: 'M4 6h16 M4 12h16 M4 18h16 M8 4v4 M15 10v4 M10 16v4',
}

function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
	return (
		<svg
			width={size}
			height={size}
			viewBox='0 0 24 24'
			fill='none'
			stroke='currentColor'
			strokeWidth='1.7'
			strokeLinecap='round'
			strokeLinejoin='round'
			aria-hidden='true'
		>
			<path d={iconPaths[name]} />
		</svg>
	)
}

const beforeRows = [
	['BR-2041', 'Brake pad set front', '18.40', '120'],
	['BR-2042', 'Brake pad set rear', '16.10', '0'],
	['FL-1100', 'Oil filter', '4.25', '340'],
	['FL-1100', 'Oil filter', '4.25', '340'],
	['SP-3307', 'Spark plug, 4 pcs', '9.80', '85'],
	['WP-0912', 'Wiper blade 22in', '6.90', '210'],
]

const afterRows = [
	['BR-2041', 'Brake pad set front', '$26.99', '120'],
	['FL-1100', 'Oil filter', '$6.99', '340'],
	['SP-3307', 'Spark plug, 4 pcs', '$14.99', '85'],
	['WP-0912', 'Wiper blade 22in', '$10.99', '210'],
]

const features: {
	icon: IconName
	title: string
	description: string
	className?: string
}[] = [
	{
		icon: 'table',
		title: 'See every change',
		description:
			'Compare supplier prices with the final prices before exporting.',
		className: 'lg:col-span-2',
	},
	{
		icon: 'wand',
		title: 'Build a reusable recipe',
		description:
			'Set markup, currency, rounding and cleanup rules once. Reuse them next week.',
	},
	{
		icon: 'shield',
		title: 'Keep files local',
		description:
			'Your price list is processed in your browser and stays on your device.',
	},
	{
		icon: 'sliders',
		title: 'Shape the export',
		description:
			'Map columns and prepare CSV files for Shopify, WooCommerce or a custom store.',
	},
	{
		icon: 'clock',
		title: 'Catch issues early',
		description:
			'Find empty SKUs, zero stock and duplicate rows before they reach your store.',
		className: 'lg:col-span-2',
	},
]

const steps = [
	{
		number: '01',
		title: 'Drop in a supplier file',
		description: 'Upload a CSV and see the rows in a clear, readable preview.',
	},
	{
		number: '02',
		title: 'Set your rules',
		description:
			'Map columns, convert currency, add markup and remove unwanted rows.',
	},
	{
		number: '03',
		title: 'Review and export',
		description:
			'Check the result, inspect quarantined rows and download your CSV.',
	},
]

const plans = [
	{
		name: 'Free',
		price: '$0',
		description: 'For trying the workflow.',
		items: ['Up to 100 rows', 'Basic CSV export', 'No signup needed'],
	},
	{
		name: 'Starter',
		price: '$19',
		description: 'For regular supplier updates.',
		items: ['Up to 2,000 rows', '3 saved recipes', 'Markup and rounding'],
	},
	{
		name: 'Pro',
		price: '$39',
		description: 'For teams with repeat workflows.',
		items: ['Up to 15,000 rows', 'Unlimited recipes', 'Currency conversion'],
		featured: true,
	},
	{
		name: 'Scale',
		price: '$79',
		description: 'For larger product catalogs.',
		items: ['Up to 50,000 rows', 'Multiple store profiles', 'Priority support'],
	},
]

const faqs = [
	{
		question: 'Does my supplier file get uploaded?',
		answer:
			'No. SheetBake processes the CSV in your browser. The file contents stay on your device.',
	},
	{
		question: 'Can I reuse the same rules next week?',
		answer:
			'Yes. Save the cleanup, mapping and pricing settings as a recipe, then apply it to the next file.',
	},
	{
		question: 'Which file formats can I use?',
		answer:
			'The current browser converter accepts CSV and TSV text files. XLSX support can be added when the project includes a spreadsheet parser.',
	},
	{
		question: 'Do I need a store connection?',
		answer:
			'No. You can export a CSV and upload it to your store yourself. Automated store connections need a backend.',
	},
]

const tableHead =
	'whitespace-nowrap bg-bg2 px-3 py-2.5 text-left text-xs font-medium text-mut sm:px-4'
const tableCell =
	'whitespace-nowrap border-t border-bd px-3 py-2.5 text-xs sm:px-4'

const delay = (ms: number) => ({ '--d': `${ms}ms` }) as CSSProperties

export default function Home() {
	return (
		<>
			<header className='relative z-20 mx-auto flex h-[72px] max-w-[1240px] items-center justify-between border-b border-bd px-4 sm:px-6 lg:px-8'>
				<BrandLogo />

				<nav className='flex items-center gap-3 text-sm text-mut sm:gap-6'>
					<a
						className='hidden transition hover:text-tx sm:block'
						href='#features'
					>
						Features
					</a>
					<a className='hidden transition hover:text-tx sm:block' href='#how'>
						How it works
					</a>
					<a
						className='hidden transition hover:text-tx min-[430px]:block'
						href='#pricing'
					>
						Pricing
					</a>
					<Link
						href='/login'
						className='hidden transition hover:text-tx sm:block'
					>
						Log in
					</Link>
					<Link href='/app' className='btn min-h-10 px-4 text-sm'>
						Open app
					</Link>
				</nav>
			</header>

			<main>
				<section className='landing-hero relative isolate overflow-hidden'>
					<div className='landing-grid' aria-hidden='true' />
					<div className='landing-orb landing-orb-one' aria-hidden='true' />
					<div className='landing-orb landing-orb-two' aria-hidden='true' />

					<div className='relative z-10 mx-auto grid max-w-[1240px] items-center gap-12 px-4 pb-16 pt-12 sm:px-6 sm:pb-20 md:pt-16 lg:grid-cols-[0.9fr_1.1fr] lg:px-8 lg:pb-24 lg:pt-20'>
						<div className='max-w-[600px]'>
							<div className='fade-up inline-flex items-center gap-2 rounded-full border border-green-200 bg-white/80 px-3 py-1.5 text-xs font-semibold text-green-800 shadow-sm backdrop-blur'>
								<span className='size-2 rounded-full bg-ac shadow-[0_0_12px_rgba(22,163,74,0.65)]' />
								A calmer way to update your catalog
							</div>

							<h1
								className='fade-up mt-6 max-w-[680px] text-[2.6rem] font-bold leading-[1.04] tracking-[-0.055em] sm:text-6xl lg:text-[4.35rem]'
								style={delay(100)}
							>
								Supplier price lists,
								<br />
								<span className='text-okt'>ready for your store.</span>
							</h1>

							<p
								className='fade-up mt-6 max-w-[540px] text-base leading-7 text-mut sm:text-lg sm:leading-8'
								style={delay(180)}
							>
								Clean messy CSVs, apply your pricing rules and review every
								change before export. Your files are processed locally in your
								browser.
							</p>

							<div
								className='fade-up mt-8 flex flex-col gap-3 min-[430px]:flex-row'
								style={delay(260)}
							>
								<Link href='/app' className='btn gap-2 px-5'>
									Try free, no signup needed
									<Icon name='arrow' size={17} />
								</Link>
								<Link href='/app?sample=1' className='btn btn-ghost gap-2 px-5'>
									<Icon name='table' size={17} />
									Explore sample
								</Link>
							</div>

							<div
								className='fade-up mt-7 flex flex-wrap gap-x-5 gap-y-2 text-xs text-mut'
								style={delay(340)}
							>
								<span className='inline-flex items-center gap-1.5'>
									<Icon name='check' size={15} />
									No card required
								</span>
								<span className='inline-flex items-center gap-1.5'>
									<Icon name='check' size={15} />
									Files stay on your device
								</span>
							</div>

							<div
								className='fade-up mt-10 grid max-w-[520px] grid-cols-3 gap-3 border-t border-bd pt-5'
								style={delay(420)}
							>
								<div>
									<b className='block text-xl font-bold tracking-tight'>
										3 steps
									</b>
									<span className='mt-1 block text-xs text-mut'>
										to a clean export
									</span>
								</div>
								<div>
									<b className='block text-xl font-bold tracking-tight'>
										Local
									</b>
									<span className='mt-1 block text-xs text-mut'>
										file processing
									</span>
								</div>
								<div>
									<b className='block text-xl font-bold tracking-tight'>
										Reusable
									</b>
									<span className='mt-1 block text-xs text-mut'>
										pricing recipes
									</span>
								</div>
							</div>
						</div>

						<div className='landing-visual relative mx-auto w-full max-w-[630px]'>
							<div className='landing-float-chip landing-chip-top'>
								<span className='flex size-7 items-center justify-center rounded-full bg-green-100 text-okt'>
									<Icon name='spark' size={15} />
								</span>
								<div>
									<b className='block text-[11px]'>Recipe applied</b>
									<span className='text-[10px] text-mut'>Acme → Shopify</span>
								</div>
							</div>

							<div className='landing-dashboard rounded-[22px] border border-white/80 bg-white/90 p-3 shadow-[0_30px_100px_rgba(15,23,42,0.16)] backdrop-blur-xl sm:p-5'>
								<div className='flex items-center justify-between border-b border-bd px-1 pb-4'>
									<div className='flex items-center gap-3'>
										<div className='flex size-9 items-center justify-center rounded-xl bg-green-100 text-okt'>
											<Icon name='table' size={19} />
										</div>
										<div>
											<b className='block text-sm'>Live price preview</b>
											<span className='text-[11px] text-mut'>
												acme_wholesale_q4.csv
											</span>
										</div>
									</div>
									<span className='rounded-full bg-green-50 px-2.5 py-1 text-[10px] font-semibold text-green-700'>
										4 ready
									</span>
								</div>

								<div className='mt-4 grid grid-cols-3 gap-2'>
									<div className='rounded-xl bg-bg2 p-3'>
										<span className='block text-[10px] text-mut'>
											Rows found
										</span>
										<b className='mt-1 block font-mono text-lg'>8</b>
									</div>
									<div className='rounded-xl bg-green-50 p-3'>
										<span className='block text-[10px] text-green-700'>
											Ready
										</span>
										<b className='mt-1 block font-mono text-lg text-green-800'>
											4
										</b>
									</div>
									<div className='rounded-xl bg-amber-50 p-3'>
										<span className='block text-[10px] text-amber-700'>
											Filtered
										</span>
										<b className='mt-1 block font-mono text-lg text-amber-800'>
											4
										</b>
									</div>
								</div>

								<div className='relative mt-4 overflow-hidden rounded-xl border border-bd'>
									<div className='landing-scanline' aria-hidden='true' />
									<div className='flex items-center justify-between bg-bg2 px-3 py-2.5 text-[10px] font-semibold text-mut sm:px-4'>
										<span>BEFORE</span>
										<span>PRICE RULE · +35%</span>
										<span className='text-okt'>AFTER</span>
									</div>

									<div className='overflow-x-auto'>
										<table className='w-full min-w-[470px] border-collapse text-left'>
											<thead>
												<tr>
													<th className={tableHead}>SKU</th>
													<th className={tableHead}>Product</th>
													<th className={tableHead}>Cost</th>
													<th className={tableHead}>Store price</th>
												</tr>
											</thead>
											<tbody>
												{afterRows.slice(0, 4).map((row, index) => (
													<tr
														key={row[0]}
														className='landing-preview-row'
														style={delay(index * 120)}
													>
														<td className={`${tableCell} font-mono`}>
															{row[0]}
														</td>
														<td className={tableCell}>{row[1]}</td>
														<td className={`${tableCell} text-mut`}>
															{beforeRows[index][2]}
														</td>
														<td
															className={`${tableCell} font-semibold text-okt`}
														>
															{row[2]}
														</td>
													</tr>
												))}
											</tbody>
										</table>
									</div>
								</div>

								<div className='mt-4 flex flex-wrap items-center justify-between gap-2 px-1'>
									<div className='flex items-center gap-2 text-[11px] text-mut'>
										<span className='flex size-6 items-center justify-center rounded-full bg-green-100 text-okt'>
											<Icon name='shield' size={13} />
										</span>
										Processed in your browser
									</div>
									<span className='rounded-lg bg-tx px-3 py-2 text-[11px] font-semibold text-bg'>
										CSV ready to export
									</span>
								</div>
							</div>

							<div className='landing-float-chip landing-chip-bottom'>
								<span className='flex size-7 items-center justify-center rounded-full bg-blue-50 text-blue-700'>
									<Icon name='clock' size={15} />
								</span>
								<div>
									<b className='block text-[11px]'>Saved as a recipe</b>
									<span className='text-[10px] text-mut'>
										Use again next week
									</span>
								</div>
							</div>

							<div className='landing-visual-caption'>
								<span className='size-1.5 rounded-full bg-ac' />
								Your supplier file stays private
							</div>
						</div>
					</div>

					<div className='relative z-10 mx-auto max-w-[1240px] px-4 pb-8 sm:px-6 lg:px-8'>
						<div className='landing-marquee rounded-2xl border border-white/70 bg-white/70 px-4 py-3 backdrop-blur'>
							<div className='landing-marquee-track'>
								{[
									'Supplier CSV',
									'Currency conversion',
									'Markup rules',
									'Duplicate cleanup',
									'Shopify export',
									'WooCommerce export',
									'Local processing',
									'Reusable recipes',
								].map((item, index) => (
									<span
										key={`${item}-${index}`}
										className='landing-marquee-item'
									>
										<span className='size-1.5 rounded-full bg-ac' />
										{item}
									</span>
								))}
							</div>
						</div>
					</div>
				</section>

				<section className='border-y border-bd bg-bg2 py-16 sm:py-20'>
					<Reveal className='mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8'>
						<div className='grid gap-8 lg:grid-cols-[0.75fr_1.25fr] lg:items-end'>
							<div>
								<p className='text-xs font-semibold uppercase tracking-[0.16em] text-okt'>
									From supplier format to store format
								</p>
								<h2 className='mt-3 max-w-[480px] text-3xl font-bold leading-tight tracking-tight sm:text-4xl'>
									Make the messy middle disappear.
								</h2>
							</div>
							<p className='max-w-[620px] text-base leading-7 text-mut'>
								No more repeating the same edits in a spreadsheet. See what
								changed, keep the rows you need and export a clean file for your
								store.
							</p>
						</div>

						<div className='mt-9 grid gap-4 lg:grid-cols-2'>
							<div className='overflow-hidden rounded-2xl border border-bd bg-bg shadow-sm'>
								<div className='flex items-center justify-between border-b border-bd px-4 py-3'>
									<div className='flex items-center gap-2'>
										<span className='flex size-7 items-center justify-center rounded-lg bg-amber-50 text-amber-700'>
											<Icon name='table' size={15} />
										</span>
										<div>
											<b className='block text-sm'>Supplier file</b>
											<span className='text-[11px] text-mut'>
												Original format
											</span>
										</div>
									</div>
									<span className='font-mono text-[11px] text-mut'>.xlsx</span>
								</div>
								<div className='overflow-x-auto'>
									<table className='w-full min-w-[480px] border-collapse font-mono'>
										<thead>
											<tr>
												{['Item#', 'Description', 'Cost EUR', 'Qty'].map(
													item => (
														<th key={item} className={tableHead}>
															{item}
														</th>
													),
												)}
											</tr>
										</thead>
										<tbody>
											{beforeRows.map((row, index) => (
												<tr
													key={`${row[0]}-${index}`}
													className={
														index === 1 || index === 3 ? 'text-mut' : ''
													}
												>
													{row.map((cell, cellIndex) => (
														<td
															key={cellIndex}
															className={`${tableCell} ${
																index === 1 || index === 3 ? 'line-through' : ''
															}`}
														>
															{cell}
														</td>
													))}
												</tr>
											))}
										</tbody>
									</table>
								</div>
								<div className='flex flex-wrap gap-2 border-t border-bd p-4'>
									<span className='rounded-full bg-amber-50 px-3 py-1.5 text-xs text-amber-800'>
										Zero stock
									</span>
									<span className='rounded-full bg-amber-50 px-3 py-1.5 text-xs text-amber-800'>
										Duplicate SKU
									</span>
									<span className='rounded-full bg-bg2 px-3 py-1.5 text-xs text-mut'>
										Cost in EUR
									</span>
								</div>
							</div>

							<div className='overflow-hidden rounded-2xl border border-green-200 bg-bg shadow-sm'>
								<div className='flex items-center justify-between border-b border-bd px-4 py-3'>
									<div className='flex items-center gap-2'>
										<span className='flex size-7 items-center justify-center rounded-lg bg-green-100 text-okt'>
											<Icon name='check' size={15} />
										</span>
										<div>
											<b className='block text-sm'>Store-ready export</b>
											<span className='text-[11px] text-mut'>
												Cleaned and repriced
											</span>
										</div>
									</div>
									<span className='rounded-full bg-green-50 px-2.5 py-1 text-[10px] font-semibold text-green-700'>
										4 products
									</span>
								</div>
								<div className='overflow-x-auto'>
									<table className='w-full min-w-[480px] border-collapse font-mono'>
										<thead>
											<tr>
												{['Variant SKU', 'Title', 'Price', 'Inventory'].map(
													item => (
														<th key={item} className={tableHead}>
															{item}
														</th>
													),
												)}
											</tr>
										</thead>
										<tbody>
											{afterRows.map(row => (
												<tr key={row[0]}>
													{row.map((cell, cellIndex) => (
														<td
															key={cellIndex}
															className={`${tableCell} ${
																cellIndex === 2 ? 'font-semibold text-okt' : ''
															}`}
														>
															{cell}
														</td>
													))}
												</tr>
											))}
										</tbody>
									</table>
								</div>
								<div className='flex items-center justify-between border-t border-bd p-4'>
									<span className='text-xs text-mut'>
										Acme to Shopify recipe
									</span>
									<Link
										href='/app?sample=1'
										className='btn min-h-9 px-3 text-xs'
									>
										Try this workflow
									</Link>
								</div>
							</div>
						</div>
					</Reveal>
				</section>

				<section
					id='features'
					className='mx-auto max-w-[1240px] px-4 py-16 sm:px-6 sm:py-20 lg:px-8'
				>
					<Reveal>
						<div className='flex flex-wrap items-end justify-between gap-5'>
							<div>
								<p className='text-xs font-semibold uppercase tracking-[0.16em] text-okt'>
									Built for repeat work
								</p>
								<h2 className='mt-3 max-w-[650px] text-3xl font-bold tracking-tight sm:text-4xl'>
									Everything you need between the file and the upload.
								</h2>
							</div>
							<p className='max-w-[400px] text-sm leading-6 text-mut'>
								A focused workspace for the tasks you do every time a new
								supplier price list arrives.
							</p>
						</div>

						<div className='mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3'>
							{features.map((feature, index) => (
								<article
									key={feature.title}
									style={delay(index * 70)}
									className={`landing-feature rise rounded-2xl border border-bd bg-bg p-5 sm:p-6 ${feature.className ?? ''}`}
								>
									<span className='flex size-10 items-center justify-center rounded-xl bg-green-50 text-okt'>
										<Icon name={feature.icon} size={19} />
									</span>
									<h3 className='mt-5 text-lg font-semibold tracking-tight'>
										{feature.title}
									</h3>
									<p className='mt-2 max-w-[360px] text-sm leading-6 text-mut'>
										{feature.description}
									</p>
									<div className='mt-5 flex items-center gap-1 text-xs font-semibold text-okt'>
										Explore workflow <Icon name='arrow' size={14} />
									</div>
								</article>
							))}
						</div>
					</Reveal>
				</section>

				<section
					id='how'
					className='relative overflow-hidden border-y border-bd bg-bg2 py-16 sm:py-20'
				>
					<div className='section-dot-field' aria-hidden='true' />
					<Reveal className='relative z-10 mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8'>
						<div className='max-w-[650px]'>
							<p className='text-xs font-semibold uppercase tracking-[0.16em] text-okt'>
								A simple weekly routine
							</p>
							<h2 className='mt-3 text-3xl font-bold tracking-tight sm:text-4xl'>
								Three clear steps. No spreadsheet gymnastics.
							</h2>
						</div>

						<div className='mt-10 grid gap-6 border-t border-tx md:grid-cols-3'>
							{steps.map((step, index) => (
								<article
									key={step.number}
									style={delay(index * 90)}
									className='rise border-b border-bd pb-5 pt-5 md:border-b-0 md:pr-7'
								>
									<div className='flex items-center justify-between'>
										<span className='font-mono text-sm font-semibold text-okt'>
											{step.number}
										</span>
										<span className='flex size-9 items-center justify-center rounded-full border border-bd bg-bg text-mut'>
											<Icon
												name={
													index === 0
														? 'upload'
														: index === 1
															? 'sliders'
															: 'check'
												}
												size={17}
											/>
										</span>
									</div>
									<h3 className='mt-5 text-lg font-semibold'>{step.title}</h3>
									<p className='mt-2 text-sm leading-6 text-mut'>
										{step.description}
									</p>
								</article>
							))}
						</div>
					</Reveal>
				</section>

				<section className='mx-auto max-w-[1240px] px-4 py-16 sm:px-6 sm:py-20 lg:px-8'>
					<Reveal className='grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-center'>
						<div>
							<p className='text-xs font-semibold uppercase tracking-[0.16em] text-okt'>
								Your rules, ready when you are
							</p>
							<h2 className='mt-3 max-w-[520px] text-3xl font-bold leading-tight tracking-tight sm:text-4xl'>
								Save the recipe. Skip the repeat edits.
							</h2>
							<p className='mt-4 max-w-[500px] text-base leading-7 text-mut'>
								Keep your supplier cleanup and store mapping in one reusable
								recipe. When the next price list arrives, apply the same setup
								and check the new results.
							</p>
							<ul className='mt-6 space-y-3 text-sm'>
								{[
									'Save currency and markup rules',
									'Keep column mappings for each store',
									'Review the result before every export',
								].map(item => (
									<li key={item} className='flex items-center gap-2.5'>
										<span className='flex size-5 items-center justify-center rounded-full bg-green-100 text-okt'>
											<Icon name='check' size={12} />
										</span>
										{item}
									</li>
								))}
							</ul>
							<Link href='/app' className='btn mt-7 gap-2'>
								Open the workspace <Icon name='arrow' size={16} />
							</Link>
						</div>

						<div className='recipe-scene relative overflow-hidden rounded-[24px] border border-bd bg-bg2 p-4 sm:p-6'>
							<div className='recipe-scene-glow' aria-hidden='true' />
							<div className='relative z-10 rounded-2xl border border-bd bg-bg p-4 shadow-xl sm:p-5'>
								<div className='flex items-center justify-between border-b border-bd pb-4'>
									<div className='flex items-center gap-3'>
										<span className='flex size-10 items-center justify-center rounded-xl bg-green-100 text-okt'>
											<Icon name='wand' size={19} />
										</span>
										<div>
											<b className='block text-sm'>Acme to Shopify</b>
											<span className='text-xs text-mut'>Saved recipe</span>
										</div>
									</div>
									<span className='rounded-full bg-green-50 px-2.5 py-1 text-[10px] font-semibold text-green-700'>
										Ready to reuse
									</span>
								</div>

								<div className='mt-4 space-y-2.5'>
									{[
										['01', 'Map supplier columns', 'SKU · Title · Cost · Qty'],
										['02', 'Convert and markup', 'EUR → USD · +35%'],
										[
											'03',
											'Clean the export',
											'Remove zero stock · duplicates',
										],
									].map(([number, title, subtitle], index) => (
										<div
											key={number}
											className='recipe-step-card flex items-center gap-3 rounded-xl border border-bd bg-bg p-3'
											style={delay(index * 100)}
										>
											<span className='flex size-7 items-center justify-center rounded-lg bg-bg2 font-mono text-[10px] text-mut'>
												{number}
											</span>
											<div className='min-w-0 flex-1'>
												<b className='block text-xs'>{title}</b>
												<span className='mt-1 block truncate text-[10px] text-mut'>
													{subtitle}
												</span>
											</div>
											<span className='flex size-5 items-center justify-center rounded-full bg-green-100 text-okt'>
												<Icon name='check' size={11} />
											</span>
										</div>
									))}
								</div>

								<div className='mt-4 rounded-xl bg-tx p-4 text-bg'>
									<div className='flex items-center justify-between text-xs'>
										<span className='text-bg/65'>Last preview</span>
										<span>Just now</span>
									</div>
									<div className='mt-3 flex items-end justify-between'>
										<div>
											<b className='block text-2xl'>4 products</b>
											<span className='mt-1 block text-xs text-bg/65'>
												ready for your store
											</span>
										</div>
										<span className='flex size-9 items-center justify-center rounded-full bg-green-400 text-green-950'>
											<Icon name='arrow' size={18} />
										</span>
									</div>
								</div>
							</div>
						</div>
					</Reveal>
				</section>

				<section className='border-y border-bd bg-tx py-16 text-bg sm:py-20'>
					<Reveal className='mx-auto grid max-w-[1240px] gap-10 px-4 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:items-center lg:px-8'>
						<div>
							<p className='text-xs font-semibold uppercase tracking-[0.16em] text-green-300'>
								Private by design
							</p>
							<h2 className='mt-3 max-w-[480px] text-3xl font-bold leading-tight tracking-tight sm:text-4xl'>
								Your supplier prices stay yours.
							</h2>
							<p className='mt-4 max-w-[480px] text-sm leading-6 text-bg/65'>
								SheetBake reads and transforms your file in the browser. You can
								review the export before downloading it.
							</p>
						</div>

						<div className='privacy-panel relative overflow-hidden rounded-2xl border border-white/15 bg-white/[0.06] p-5 sm:p-7'>
							<div className='privacy-panel-grid' aria-hidden='true' />
							<div className='relative z-10 flex flex-col items-center gap-4 sm:flex-row sm:justify-between'>
								<div className='flex items-center gap-3 rounded-xl border border-white/10 bg-black/20 px-4 py-3'>
									<Icon name='table' size={19} />
									<div>
										<b className='block text-xs'>Supplier CSV</b>
										<span className='text-[10px] text-bg/55'>Your device</span>
									</div>
								</div>
								<div className='privacy-flow-line hidden flex-1 sm:block' />
								<div className='flex size-12 items-center justify-center rounded-2xl bg-green-400 text-green-950 shadow-[0_0_35px_rgba(74,222,128,.35)]'>
									<Icon name='shield' size={22} />
								</div>
								<div className='privacy-flow-line hidden flex-1 sm:block' />
								<div className='flex items-center gap-3 rounded-xl border border-green-300/20 bg-green-300/10 px-4 py-3'>
									<Icon name='check' size={19} />
									<div>
										<b className='block text-xs'>Clean CSV</b>
										<span className='text-[10px] text-bg/55'>
											Ready to save
										</span>
									</div>
								</div>
							</div>
							<div className='relative z-10 mt-5 border-t border-white/10 pt-4 text-center text-[11px] text-bg/55'>
								No file upload · No server processing · No account required to
								try
							</div>
						</div>
					</Reveal>
				</section>

				<section className='mx-auto max-w-[1240px] px-4 py-16 sm:px-6 sm:py-20 lg:px-8'>
					<Reveal>
						<div className='flex flex-wrap items-end justify-between gap-5'>
							<div>
								<p className='text-xs font-semibold uppercase tracking-[0.16em] text-okt'>
									Simple plans
								</p>
								<h2
									id='pricing'
									className='mt-3 text-3xl font-bold tracking-tight sm:text-4xl'
								>
									Pick the room you need to grow.
								</h2>
							</div>
							<p className='max-w-[380px] text-sm leading-6 text-mut'>
								Start with a local CSV workflow. Upgrade when your catalog and
								routine grow.
							</p>
						</div>

						<div className='mt-9 grid gap-4 sm:grid-cols-2 xl:grid-cols-4'>
							{plans.map((plan, index) => (
								<article
									key={plan.name}
									style={delay(index * 70)}
									className={`rise flex flex-col rounded-2xl border bg-bg p-5 ${
										plan.featured
											? 'border-tx shadow-[0_12px_40px_rgba(10,10,10,.09)]'
											: 'border-bd'
									}`}
								>
									<div className='flex items-center justify-between gap-2'>
										<h3 className='font-semibold'>{plan.name}</h3>
										{plan.featured && (
											<span className='rounded-full bg-green-100 px-2 py-1 text-[10px] font-semibold text-green-800'>
												Popular
											</span>
										)}
									</div>
									<p className='mt-2 min-h-10 text-xs leading-5 text-mut'>
										{plan.description}
									</p>
									<div className='mt-3 text-3xl font-bold tracking-tight'>
										{plan.price}
										{plan.price !== '$0' && (
											<span className='text-sm font-normal text-mut'>
												{' '}
												/ mo
											</span>
										)}
									</div>
									<ul className='mt-5 flex-1 space-y-3 border-t border-bd pt-4 text-xs'>
										{plan.items.map(item => (
											<li key={item} className='flex items-start gap-2'>
												<span className='mt-0.5 text-okt'>
													<Icon name='check' size={14} />
												</span>
												{item}
											</li>
										))}
									</ul>
									<Link
										href='/app'
										className={`mt-5 min-h-10 ${
											plan.featured ? 'btn' : 'btn btn-ghost'
										}`}
									>
										{plan.price === '$0' ? 'Get started' : 'Choose plan'}
									</Link>
								</article>
							))}
						</div>
					</Reveal>
				</section>

				<section className='border-y border-bd bg-bg2 py-16 sm:py-20'>
					<Reveal className='mx-auto grid max-w-[1240px] gap-8 px-4 sm:px-6 lg:grid-cols-[0.72fr_1.28fr] lg:px-8'>
						<div>
							<p className='text-xs font-semibold uppercase tracking-[0.16em] text-okt'>
								Questions
							</p>
							<h2 className='mt-3 text-3xl font-bold tracking-tight sm:text-4xl'>
								Good to know.
							</h2>
							<p className='mt-4 max-w-[360px] text-sm leading-6 text-mut'>
								A few quick answers about the way SheetBake works today.
							</p>
						</div>

						<div id='faq' className='divide-y divide-bd border-y border-bd'>
							{faqs.map(item => (
								<details key={item.question} className='group py-4'>
									<summary className='flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold'>
										{item.question}
										<span className='flex size-7 shrink-0 items-center justify-center rounded-full border border-bd text-mut transition group-open:rotate-45'>
											+
										</span>
									</summary>
									<p className='max-w-[650px] pt-3 text-sm leading-6 text-mut'>
										{item.answer}
									</p>
								</details>
							))}
						</div>
					</Reveal>
				</section>

				<section className='px-4 py-16 sm:px-6 sm:py-20 lg:px-8'>
					<Reveal className='landing-final-cta relative mx-auto max-w-[1240px] overflow-hidden rounded-[28px] border border-green-200 px-6 py-10 sm:px-10 sm:py-14 lg:px-14'>
						<div className='landing-cta-glow' aria-hidden='true' />
						<div className='relative z-10 flex flex-col items-start justify-between gap-8 md:flex-row md:items-end'>
							<div className='max-w-[680px]'>
								<p className='text-xs font-semibold uppercase tracking-[0.16em] text-okt'>
									Ready for the next supplier file?
								</p>
								<h2 className='mt-3 text-3xl font-bold leading-tight tracking-tight sm:text-5xl'>
									Make your next update the easy one.
								</h2>
								<p className='mt-4 max-w-[520px] text-sm leading-6 text-mut sm:text-base'>
									Try the workspace with a sample, then bring in your own CSV
									when you are ready.
								</p>
							</div>
							<div className='flex w-full flex-col gap-3 sm:w-auto sm:flex-row'>
								<Link href='/app' className='btn gap-2 px-5'>
									Open SheetBake <Icon name='arrow' size={16} />
								</Link>
								<Link href='/app?sample=1' className='btn btn-ghost px-5'>
									Load sample
								</Link>
							</div>
						</div>
					</Reveal>
				</section>
			</main>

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
