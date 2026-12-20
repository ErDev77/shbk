import type { Metadata } from 'next'
import Link from 'next/link'
import BrandLogo from '../components/BrandLogo'

export const metadata: Metadata = {
	title: 'Preview notes · SheetBake',
	description: 'Current capabilities and limits of the SheetBake frontend preview.',
}

const current = [
	'CSV, TSV, XLS, XLSX and ODS import with local worksheet selection.',
	'Column mapping, text cleanup, pricing rules, stock filtering and duplicate handling.',
	'Local recipe versions, export profiles, run summaries and catalog comparison.',
	'CSV exports for clean rows, changed rows, quarantine and price reports.',
]

const unavailable = [
	'Accounts, cloud sync, team roles and shared recipe storage.',
	'Subscriptions, payment checkout, plan limits and billing management.',
	'Scheduled imports, email/FTP intake and direct store API connections.',
]

export default function ChangelogPage() {
	return (
		<main className='min-h-screen bg-bg text-tx'>
			<header className='mx-auto flex h-[72px] max-w-[1000px] items-center justify-between border-b border-bd px-4 sm:px-6'>
				<BrandLogo />
				<Link href='/' className='text-sm text-mut hover:text-tx'>Back to home</Link>
			</header>
			<section className='mx-auto max-w-[760px] px-4 py-16 sm:px-6 sm:py-24'>
				<p className='text-xs font-semibold uppercase tracking-[.15em] text-okt'>Current preview</p>
				<h1 className='mt-3 text-4xl font-bold tracking-tight sm:text-5xl'>What is available today</h1>
				<p className='mt-5 text-base leading-7 text-mut'>This page describes the current frontend scope. It is not a release history or a promise that cloud services are running.</p>
				<div className='mt-10 grid gap-5 sm:grid-cols-2'>
					<section className='rounded-2xl border border-green-200 bg-bg p-5'>
						<h2 className='font-semibold'>Available in this browser</h2>
						<ul className='mt-4 space-y-3 text-sm leading-6 text-mut'>{current.map(item => <li key={item}>• {item}</li>)}</ul>
					</section>
					<section className='rounded-2xl border border-bd bg-bg p-5'>
						<h2 className='font-semibold'>Not connected</h2>
						<ul className='mt-4 space-y-3 text-sm leading-6 text-mut'>{unavailable.map(item => <li key={item}>• {item}</li>)}</ul>
					</section>
				</div>
				<Link href='/app' className='btn mt-8 inline-flex px-5'>Open the local app</Link>
			</section>
		</main>
	)
}
