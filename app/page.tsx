import type { CSSProperties } from 'react'
import type { Metadata } from 'next'
import Link from 'next/link'
import BrandLogo from './components/BrandLogo'
import Reveal from './components/Reveal'
import RoiCalculator from './components/RoiCalculator'

export const metadata: Metadata = {
	metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'),
	title: 'SheetBake — supplier price lists, ready for your store',
	description:
		'Clean supplier CSVs and spreadsheets, apply pricing rules, review changes and export from your browser.',
	icons: { icon: '/favicon.svg' },
	openGraph: {
		type: 'website',
		title: 'SheetBake — supplier price lists, ready for your store',
		description: 'Clean, price and review catalog files locally in your browser.',
		images: ['/opengraph-image'],
	},
	twitter: {
		card: 'summary_large_image',
		title: 'SheetBake — supplier price lists, ready for your store',
		description: 'Clean, price and review catalog files locally in your browser.',
		images: ['/opengraph-image'],
	},
}

type IconName = 'table' | 'wand' | 'shield' | 'clock' | 'check' | 'arrow' | 'upload' | 'sliders'

const paths: Record<IconName, string> = {
	table: 'M4 5h16v14H4z M4 10h16 M4 14h16 M9 5v14 M15 5v14',
	wand: 'M15 4l5 5 M3 21l12-12 M7 5l1 2 2 1-2 1-1 2-1-2-2-1 2-1 1-2z',
	shield: 'M12 3l8 3v5c0 5-3.4 8.5-8 10-4.6-1.5-8-5-8-10V6l8-3z M8.5 12l2.2 2.2 4.8-4.8',
	clock: 'M12 8v5l3 2 M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z',
	check: 'M5 12l4 4L19 6',
	arrow: 'M5 12h14 M13 6l6 6-6 6',
	upload: 'M12 16V4 M7 9l5-5 5 5 M4 20h16',
	sliders: 'M4 6h16 M4 12h16 M4 18h16 M8 4v4 M15 10v4 M10 16v4',
}

function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
	return (
		<svg
			width={size}
			height={size}
			viewBox='0 0 24 24'
			fill='none'
			stroke='currentColor'
			strokeWidth='1.8'
			strokeLinecap='round'
			strokeLinejoin='round'
			aria-hidden='true'
		>
			<path d={paths[name]} />
		</svg>
	)
}

const rowsBefore = [
	['BR-2041', 'Brake pad set front', '18.40', '120'],
	['BR-2042', 'Brake pad set rear', '16.10', '0'],
	['FL-1100', 'Oil filter', '4.25', '340'],
	['FL-1100', 'Oil filter', '4.25', '340'],
	['SP-3307', 'Spark plug, 4 pcs', '9.80', '85'],
	['WP-0912', 'Wiper blade 22in', '6.90', '210'],
	['AF-5521', 'Air filter', '11.20', '64'],
	['CB-7710', 'Brake cleaner 500ml', '5.60', '0'],
	['BT-0033', 'Car battery 60Ah', '71.50', '18'],
	['LB-2201', 'Headlight bulb H7', '3.90', '400'],
]

const rowsAfter = [
	['BR-2041', 'Brake pad set front', '18.40', '$26.99', '120'],
	['FL-1100', 'Oil filter', '4.25', '$6.99', '340'],
	['SP-3307', 'Spark plug, 4 pcs', '9.80', '$14.99', '85'],
	['WP-0912', 'Wiper blade 22in', '6.90', '$10.99', '210'],
	['AF-5521', 'Air filter', '11.20', '$16.99', '64'],
	['BT-0033', 'Car battery 60Ah', '71.50', '$104.99', '18'],
	['LB-2201', 'Headlight bulb H7', '3.90', '$5.99', '400'],
]

const features: { icon: IconName; title: string; copy: string }[] = [
	{
		icon: 'table',
		title: 'Review before export',
		copy: 'Compare supplier costs with calculated prices and inspect changed rows.',
	},
	{
		icon: 'wand',
		title: 'Reuse your rules',
		copy: 'Save local recipes for supplier cleanup, markup and column mapping.',
	},
	{
		icon: 'sliders',
		title: 'Work with real files',
		copy: 'Import CSV, TSV and spreadsheet files, then choose the worksheet.',
	},
	{
		icon: 'clock',
		title: 'Compare catalogs',
		copy: 'See added, removed and repriced SKUs against a previous file.',
	},
	{
		icon: 'shield',
		title: 'Keep work on device',
		copy: 'Rows, recipes and history stay in local browser storage in this version.',
	},
	{
		icon: 'check',
		title: 'Quarantine problems',
		copy: 'Find empty identifiers, invalid prices, zero stock and duplicate SKUs.',
	},
]

const faq = [
	{
		question: 'Does SheetBake upload my supplier file?',
		answer:
			'No. The current version parses and transforms the selected file in your browser. Rows are not sent to a SheetBake server.',
	},
	{
		question: 'Where are recipes and run history stored?',
		answer:
			'In local browser storage on the device you are using. This version has no account or cloud sync, so the data does not follow you to another browser.',
	},
	{
		question: 'Which file types are supported?',
		answer:
			'The local importer supports CSV and TSV text files, plus XLSX, XLS and ODS workbooks. You can select a worksheet from a workbook.',
	},
	{
		question: 'Can SheetBake send files to my store automatically?',
		answer:
			'No. You download a CSV and upload it to your store yourself. Scheduled jobs and store API connections are not part of this frontend-only version.',
	},
]

const delay = (ms: number) => ({ '--d': `${ms}ms` }) as CSSProperties
const th = 'whitespace-nowrap bg-bg2 px-3 py-2 text-left text-[11px] font-medium text-mut sm:px-4'
const td = 'whitespace-nowrap border-t border-bd px-3 py-2 text-[11px] sm:px-4'

export default function Home() {
	return (
		<>
			<header className='relative z-20 mx-auto flex h-[72px] max-w-[1240px] items-center justify-between border-b border-bd px-4 sm:px-6 lg:px-8'>
				<BrandLogo />
				<nav className='flex items-center gap-3 text-sm text-mut sm:gap-6'>
					<a className='hidden hover:text-tx sm:block' href='#product'>Product</a>
					<a className='hidden hover:text-tx sm:block' href='#privacy'>Privacy</a>
					<a className='hidden hover:text-tx min-[430px]:block' href='#pricing'>Pricing</a>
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

					<div className='relative z-10 mx-auto grid max-w-[1240px] items-center gap-12 px-4 pb-14 pt-12 sm:px-6 sm:pb-20 md:pt-16 lg:grid-cols-[0.88fr_1.12fr] lg:px-8 lg:pb-24 lg:pt-20'>
						<div className='max-w-[610px]'>
							<div className='fade-up inline-flex items-center gap-2 rounded-full border border-green-200 bg-white/85 px-3 py-1.5 text-xs font-semibold text-green-800 shadow-sm backdrop-blur'>
								<span className='size-2 rounded-full bg-ac shadow-[0_0_12px_rgba(22,163,74,.65)]' />
								Local-first catalog workflow
							</div>
							<h1 className='fade-up mt-6 text-[2.7rem] font-bold leading-[1.04] tracking-[-0.055em] sm:text-6xl lg:text-[4.2rem]' style={delay(100)}>
								Supplier files,
								<br />
								<span className='text-okt'>ready for your store.</span>
							</h1>
							<p className='fade-up mt-6 max-w-[540px] text-base leading-7 text-mut sm:text-lg sm:leading-8' style={delay(180)}>
								Clean a supplier price list, apply pricing rules and check every
								change before downloading. The current app works locally in your
								browser.
							</p>
							<div className='fade-up mt-8 flex flex-col gap-3 min-[430px]:flex-row' style={delay(260)}>
								<Link href='/app' className='btn gap-2 px-5'>
									Try the local app <Icon name='arrow' size={16} />
								</Link>
								<Link href='/app?sample=1' className='btn btn-ghost gap-2 px-5'>
									<Icon name='table' size={16} /> Try sample file
								</Link>
							</div>
							<div className='fade-up mt-7 flex flex-wrap gap-x-5 gap-y-2 text-xs text-mut' style={delay(340)}>
								<span className='inline-flex items-center gap-1.5'><Icon name='check' size={14} /> No signup in this preview</span>
								<span className='inline-flex items-center gap-1.5'><Icon name='check' size={14} /> No file upload</span>
							</div>
						</div>

						<div className='landing-visual relative mx-auto w-full max-w-[650px]'>
							<div className='landing-float-chip landing-chip-top'>
								<span className='flex size-7 items-center justify-center rounded-full bg-green-100 text-okt'><Icon name='check' size={14} /></span>
								<div><b className='block text-[11px]'>7 rows ready</b><span className='text-[10px] text-mut'>Sample preview</span></div>
							</div>
							<div className='landing-dashboard rounded-[22px] border border-white/80 bg-white/95 p-3 shadow-[0_30px_100px_rgba(15,23,42,.16)] backdrop-blur-xl sm:p-5'>
								<div className='flex items-center justify-between border-b border-bd px-1 pb-4'>
									<div className='flex items-center gap-3'>
										<span className='flex size-9 items-center justify-center rounded-xl bg-green-100 text-okt'><Icon name='table' size={18} /></span>
										<div><b className='block text-sm'>Live price preview</b><span className='text-[11px] text-mut'>acme_wholesale_q4.csv · sample</span></div>
									</div>
									<span className='rounded-full bg-green-50 px-2.5 py-1 text-[10px] font-semibold text-green-700'>7 ready · 3 review</span>
								</div>
								<div className='mt-4 grid grid-cols-3 gap-2'>
									{[['10', 'Input rows'], ['7', 'Ready'], ['3', 'Quarantined']].map(([value, label]) => (
										<div key={label} className='rounded-xl bg-bg2 p-3'><span className='block text-[10px] text-mut'>{label}</span><b className='mt-1 block font-mono text-lg'>{value}</b></div>
									))}
								</div>
								<div className='relative mt-4 overflow-hidden rounded-xl border border-bd'>
									<div className='landing-scanline' aria-hidden='true' />
									<div className='flex items-center justify-between bg-bg2 px-3 py-2 text-[10px] font-semibold text-mut sm:px-4'>
										<span>SUPPLIER COST</span><span>RATE 1.08 · MARKUP 35% · ROUND .99</span><span className='text-okt'>STORE PRICE</span>
									</div>
									<div className='overflow-x-auto'>
										<table className='w-full min-w-[480px] border-collapse'>
											<thead><tr>{['SKU', 'Product', 'Cost', 'After rules'].map(item => <th key={item} className={th}>{item}</th>)}</tr></thead>
											<tbody>{rowsAfter.slice(0, 4).map((row, index) => (
												<tr key={row[0]} className='landing-preview-row' style={delay(index * 100)}>
													<td className={`${td} font-mono`}>{row[0]}</td><td className={td}>{row[1]}</td><td className={`${td} text-mut`}>{row[2]}</td><td className={`${td} font-semibold text-okt`}>{row[3]}</td>
												</tr>
											))}</tbody>
										</table>
									</div>
									<div className='flex items-center justify-between border-t border-bd px-3 py-3 text-[10px] text-mut sm:px-4'><span>2 zero-stock rows · 1 duplicate SKU</span><span className='font-semibold text-tx'>Review quarantine →</span></div>
								</div>
								<div className='mt-4 flex items-center justify-between px-1 text-[11px] text-mut'><span className='inline-flex items-center gap-2'><Icon name='shield' size={14} /> Processed in this browser</span><span>Download CSV</span></div>
							</div>
							<div className='landing-float-chip landing-chip-bottom'><span className='flex size-7 items-center justify-center rounded-full bg-blue-50 text-blue-700'><Icon name='clock' size={14} /></span><div><b className='block text-[11px]'>Recipe stays on device</b><span className='text-[10px] text-mut'>No cloud sync in this version</span></div></div>
							<div className='landing-visual-caption'><span className='size-1.5 rounded-full bg-ac' /> Illustrative preview using the sample file</div>
						</div>
					</div>
				</section>

				<section className='border-y border-bd bg-bg2 py-16 sm:py-20'>
					<Reveal className='mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8'>
						<div className='grid gap-8 lg:grid-cols-[.8fr_1.2fr] lg:items-end'>
							<div><p className='text-xs font-semibold uppercase tracking-[.16em] text-okt'>See the actual workflow</p><h2 className='mt-3 max-w-[500px] text-3xl font-bold leading-tight tracking-tight sm:text-4xl'>Messy input. Clear decisions. Store-ready rows.</h2></div>
							<p className='max-w-[620px] text-base leading-7 text-mut'>This example uses the bundled sample CSV and its current pricing rules. The figures below follow the same calculation used by the local converter.</p>
						</div>
						<div className='mt-9 grid gap-4 lg:grid-cols-2'>
							<div className='overflow-hidden rounded-2xl border border-bd bg-bg shadow-sm'>
								<div className='flex items-center justify-between border-b border-bd px-4 py-3'><div><b className='block text-sm'>acme_wholesale_q4.csv</b><span className='text-[11px] text-mut'>10 products before cleanup</span></div><span className='rounded-full bg-amber-50 px-2.5 py-1 text-[10px] text-amber-800'>Supplier input</span></div>
								<div className='max-h-[360px] overflow-auto'><table className='w-full min-w-[500px] border-collapse'>{<thead><tr>{['Item#', 'Description', 'Cost EUR', 'Qty'].map(item => <th key={item} className={th}>{item}</th>)}</tr></thead>}<tbody>{rowsBefore.map((row, index) => <tr key={`${row[0]}-${index}`} className={index === 1 || index === 3 || index === 7 ? 'text-mut' : ''}>{row.map((cell, cellIndex) => <td key={cellIndex} className={`${td} ${index === 1 || index === 3 || index === 7 ? 'line-through' : ''}`}>{cell}</td>)}</tr>)}</tbody></table></div>
								<div className='flex flex-wrap gap-2 border-t border-bd p-4'><span className='rounded-full bg-amber-50 px-3 py-1.5 text-xs text-amber-800'>2 zero-stock rows</span><span className='rounded-full bg-amber-50 px-3 py-1.5 text-xs text-amber-800'>1 duplicate SKU</span><span className='rounded-full bg-bg2 px-3 py-1.5 text-xs text-mut'>EUR costs</span></div>
							</div>
							<div className='overflow-hidden rounded-2xl border border-green-200 bg-bg shadow-sm'>
								<div className='flex items-center justify-between border-b border-bd px-4 py-3'><div><b className='block text-sm'>Shopify-style CSV preview</b><span className='text-[11px] text-mut'>Rate 1.08 · markup 35% · round up to .99</span></div><span className='rounded-full bg-green-50 px-2.5 py-1 text-[10px] font-semibold text-green-700'>7 rows ready</span></div>
								<div className='max-h-[360px] overflow-auto'><table className='w-full min-w-[550px] border-collapse'><thead><tr>{['Variant SKU', 'Title', 'Cost EUR', 'Store price', 'Qty'].map(item => <th key={item} className={th}>{item}</th>)}</tr></thead><tbody>{rowsAfter.map(row => <tr key={row[0]}>{row.map((cell, cellIndex) => <td key={cellIndex} className={`${td} ${cellIndex === 3 ? 'font-semibold text-okt' : ''}`}>{cell}</td>)}</tr>)}</tbody></table></div>
								<div className='flex items-center justify-between border-t border-bd p-4'><span className='text-xs text-mut'>Rows stay in the browser</span><Link href='/app?sample=1' className='btn min-h-9 px-3 text-xs'>Open this sample</Link></div>
							</div>
						</div>
					</Reveal>
				</section>

				<section id='product' className='mx-auto max-w-[1240px] px-4 py-16 sm:px-6 sm:py-20 lg:px-8'>
					<Reveal>
						<div className='flex flex-wrap items-end justify-between gap-5'><div><p className='text-xs font-semibold uppercase tracking-[.16em] text-okt'>Made for repeat catalog work</p><h2 className='mt-3 max-w-[680px] text-3xl font-bold tracking-tight sm:text-4xl'>A careful workflow between the supplier and your store.</h2></div><p className='max-w-[390px] text-sm leading-6 text-mut'>Every step has a preview. You decide what leaves the browser.</p></div>
						<div className='mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3'>{features.map((feature, index) => <article key={feature.title} style={delay(index * 65)} className='landing-feature rise rounded-2xl border border-bd bg-bg p-5 sm:p-6'><span className='flex size-10 items-center justify-center rounded-xl bg-green-50 text-okt'><Icon name={feature.icon} size={19} /></span><h3 className='mt-5 text-lg font-semibold tracking-tight'>{feature.title}</h3><p className='mt-2 text-sm leading-6 text-mut'>{feature.copy}</p></article>)}</div>
					</Reveal>
				</section>

				<section className='border-y border-bd bg-bg2 py-16 sm:py-20'>
					<Reveal className='mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8'>
						<div className='grid gap-8 lg:grid-cols-[.8fr_1.2fr] lg:items-center'><div><p className='text-xs font-semibold uppercase tracking-[.16em] text-okt'>Privacy, explained</p><h2 id='privacy' className='mt-3 text-3xl font-bold tracking-tight sm:text-4xl'>No hidden upload step.</h2><p className='mt-4 max-w-[480px] text-sm leading-6 text-mut'>This preview has no account or cloud database. Files, saved recipes, profiles and history stay in local browser storage on this device.</p></div>
							<div className='privacy-panel relative overflow-hidden rounded-2xl border border-white/10 p-5 text-bg sm:p-7'><div className='privacy-panel-grid' aria-hidden='true' /><div className='relative z-10 grid gap-3 sm:grid-cols-[1fr_auto_1fr] sm:items-center'><div className='rounded-xl border border-white/10 bg-black/20 p-4'><span className='flex items-center gap-2 text-xs font-semibold'><Icon name='table' size={16} /> Browser · current version</span><ul className='mt-3 space-y-2 text-[11px] text-bg/70'><li>Source file rows</li><li>Recipes and store profiles</li><li>Run summaries and draft</li></ul></div><span className='mx-auto flex size-10 items-center justify-center rounded-full bg-green-400 text-green-950'><Icon name='shield' size={19} /></span><div className='rounded-xl border border-white/10 bg-black/20 p-4'><span className='flex items-center gap-2 text-xs font-semibold'><Icon name='clock' size={16} /> Cloud · not connected</span><ul className='mt-3 space-y-2 text-[11px] text-bg/55'><li>No cloud recipe sync</li><li>No account or analytics</li><li>No online billing</li></ul></div></div></div>
						</div>
					</Reveal>
				</section>

				<section className='mx-auto max-w-[1240px] px-4 py-16 sm:px-6 sm:py-20 lg:px-8'>
					<Reveal className='grid gap-8 lg:grid-cols-[.9fr_1.1fr] lg:items-start'><div><p className='text-xs font-semibold uppercase tracking-[.16em] text-okt'>Estimate your current effort</p><h2 className='mt-3 text-3xl font-bold tracking-tight sm:text-4xl'>Make the time cost visible.</h2><p className='mt-4 max-w-[450px] text-sm leading-6 text-mut'>Enter your own minutes, update frequency and labor cost. The result is an estimate from your numbers, not a product savings claim.</p></div><RoiCalculator /></Reveal>
				</section>

				<section className='border-y border-bd bg-bg2 py-16 sm:py-20'>
					<Reveal className='mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8'><div className='max-w-[680px]'><p className='text-xs font-semibold uppercase tracking-[.16em] text-okt'>Feature status</p><h2 className='mt-3 text-3xl font-bold tracking-tight sm:text-4xl'>What works here today.</h2><p className='mt-3 text-sm leading-6 text-mut'>No customer logos or testimonials until there are real customers and permission to quote them.</p></div>
						<div className='mt-7 overflow-x-auto rounded-2xl border border-bd bg-bg'><table className='w-full min-w-[720px] border-collapse text-left text-sm'><thead><tr><th className={th}>Capability</th><th className={th}>Current local version</th><th className={th}>Not connected</th></tr></thead><tbody>{[['Import and preview', 'CSV, TSV, XLS, XLSX and ODS', 'Cloud file storage'], ['Rules and export', 'Local mapping, pricing, filters and CSV download', 'Scheduled store sync'], ['Recipes and history', 'Saved in this browser', 'Team and cross-device sync'], ['Account and plans', 'No account needed to try', 'Login, billing, roles and Paddle checkout'], ['Support operations', 'Product preview', 'Status page and live support contact']].map(([feature, current, planned]) => <tr key={feature}><td className={`${td} font-semibold`}>{feature}</td><td className={td}><span className='inline-flex items-center gap-2'><span className='size-1.5 rounded-full bg-ac' />{current}</span></td><td className={`${td} text-mut`}>{planned}</td></tr>)}</tbody></table></div>
					</Reveal>
				</section>

				<section id='pricing' className='mx-auto max-w-[1240px] px-4 py-16 sm:px-6 sm:py-20 lg:px-8'>
					<Reveal><div className='flex flex-wrap items-end justify-between gap-5'><div><p className='text-xs font-semibold uppercase tracking-[.16em] text-okt'>Pricing direction</p><h2 className='mt-3 text-3xl font-bold tracking-tight sm:text-4xl'>Plans are a preview, not checkout.</h2></div><span className='rounded-full border border-bd bg-bg2 px-3 py-1.5 text-xs text-mut'>Billing is not connected</span></div>
						<div className='mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4'>{[
							['Free', '$0', 'Try the local workflow', 'Up to 100 rows', 'Basic rules'],
							['Starter', '$19', 'For recurring updates', 'Up to 2,000 rows', 'Saved recipes'],
							['Pro', '$39', 'For larger catalogs', 'Up to 15,000 rows', 'More rule options'],
							['Scale', '$79', 'For high-volume work', 'Up to 50,000 rows', 'Multiple profiles'],
						].map(([name, price, description, limit, feature], index) => <article key={name} style={delay(index * 60)} className={`rise rounded-2xl border bg-bg p-5 ${name === 'Pro' ? 'border-tx shadow-lg' : 'border-bd'}`}><div className='flex items-center justify-between'><h3 className='font-semibold'>{name}</h3>{name === 'Pro' && <span className='rounded-full bg-green-100 px-2 py-1 text-[10px] font-semibold text-green-800'>Planned</span>}</div><p className='mt-2 min-h-10 text-xs text-mut'>{description}</p><b className='mt-3 block text-3xl tracking-tight'>{price}<span className='text-sm font-normal text-mut'> / month</span></b><div className='mt-5 space-y-3 border-t border-bd pt-4 text-xs'><p className='flex gap-2'><Icon name='check' size={14} />{limit}</p><p className='flex gap-2'><Icon name='check' size={14} />{feature}</p></div><Link href='/app' className={`mt-5 flex min-h-10 items-center justify-center rounded-lg px-3 text-sm font-semibold ${name === 'Free' ? 'btn' : 'border border-bd text-tx hover:bg-bg2'}`}>{name === 'Free' ? 'Try the app' : 'Preview plan'}</Link></article>)}</div>
						<p className='mt-4 text-xs leading-5 text-mut'>Paid plan prices and limits are illustrative. The current version has no subscription enforcement, annual billing or online checkout.</p>
					</Reveal>
				</section>

				<section className='border-y border-bd bg-bg2 py-16 sm:py-20'><Reveal className='mx-auto grid max-w-[1240px] gap-8 px-4 sm:px-6 lg:grid-cols-[.8fr_1.2fr] lg:px-8'><div><p className='text-xs font-semibold uppercase tracking-[.16em] text-okt'>A useful fit?</p><h2 className='mt-3 text-3xl font-bold tracking-tight sm:text-4xl'>Know what the preview is for.</h2></div><div className='grid gap-4 sm:grid-cols-2'><div className='rounded-2xl border border-green-200 bg-bg p-5'><h3 className='font-semibold'>A good fit if you…</h3><ul className='mt-4 space-y-3 text-sm text-mut'><li>• Reformat supplier price lists regularly</li><li>• Want a review step before store upload</li><li>• Prefer to process files on your device</li></ul></div><div className='rounded-2xl border border-bd bg-bg p-5'><h3 className='font-semibold'>Not a fit yet if you need…</h3><ul className='mt-4 space-y-3 text-sm text-mut'><li>• Automated email, FTP or store API sync</li><li>• Shared team recipes and permissions</li><li>• Billing, account management or audit logs</li></ul></div></div></Reveal></section>

				<section className='mx-auto max-w-[1240px] px-4 py-16 sm:px-6 sm:py-20 lg:px-8'><Reveal className='grid gap-8 lg:grid-cols-[.7fr_1.3fr]'><div><p className='text-xs font-semibold uppercase tracking-[.16em] text-okt'>FAQ</p><h2 className='mt-3 text-3xl font-bold tracking-tight sm:text-4xl'>Clear answers.</h2></div><div className='divide-y divide-bd border-y border-bd'>{faq.map(item => <details key={item.question} className='group py-4'><summary className='flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold'>{item.question}<span className='flex size-7 shrink-0 items-center justify-center rounded-full border border-bd text-mut transition group-open:rotate-45'>+</span></summary><p className='max-w-[700px] pt-3 text-sm leading-6 text-mut'>{item.answer}</p></details>)}</div></Reveal></section>

				<section className='px-4 pb-16 sm:px-6 lg:px-8'><Reveal className='landing-final-cta relative mx-auto max-w-[1240px] overflow-hidden rounded-[28px] border border-green-200 px-6 py-10 sm:px-10 sm:py-14'><div className='landing-cta-glow' aria-hidden='true' /><div className='relative z-10 flex flex-col items-start justify-between gap-7 md:flex-row md:items-end'><div className='max-w-[680px]'><p className='text-xs font-semibold uppercase tracking-[.16em] text-okt'>Try the current version</p><h2 className='mt-3 text-3xl font-bold leading-tight tracking-tight sm:text-5xl'>Bring a file. Keep control.</h2><p className='mt-4 max-w-[520px] text-sm leading-6 text-mut'>Start with the sample CSV or choose a local spreadsheet from your device.</p></div><div className='flex w-full flex-col gap-3 sm:w-auto sm:flex-row'><Link href='/app' className='btn gap-2 px-5'>Open local app <Icon name='arrow' size={16} /></Link><Link href='/app?sample=1' className='btn btn-ghost px-5'>Load sample</Link></div></div></Reveal></section>
				<footer className='border-t border-bd bg-bg2 px-4 py-10 sm:px-6'>
					<div className='mx-auto flex max-w-[1240px] flex-col items-center gap-5 text-center'>
						<BrandLogo />
						<p className='max-w-xl text-xs leading-5 text-mut'>A local-first preview for cleaning supplier files. Your rows stay in this browser; recipes and run summaries are saved on this device.</p>
						<nav aria-label='Footer' className='flex flex-wrap justify-center gap-x-5 gap-y-2 text-xs text-mut'>
							<Link href='/privacy' className='hover:text-tx'>Privacy</Link>
							<Link href='/terms' className='hover:text-tx'>Terms</Link>
							<Link href='/changelog' className='hover:text-tx'>Preview notes</Link>
							<Link href='/app' className='hover:text-tx'>Open app</Link>
						</nav>
						<span className='text-[10px] text-mut'>© {new Date().getFullYear()} SheetBake · Frontend preview</span>
					</div>
				</footer>
				</main>
			</>
	)
}
