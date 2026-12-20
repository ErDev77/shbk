import { Suspense } from 'react'
import type { Metadata } from 'next'
import Converter from './Converter'

export const metadata: Metadata = {
	title: 'Workspace · SheetBake',
	description: 'Import and transform supplier files locally in your browser.',
	robots: { index: false, follow: false },
}

export default function AppPage() {
	return (
		<Suspense fallback={<main className='grid min-h-screen place-items-center bg-bg text-sm text-mut'>Opening local workspace…</main>}>
			<Converter />
		</Suspense>
	)
}
