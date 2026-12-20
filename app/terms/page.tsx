import type { Metadata } from 'next'
import LegalPage from '../components/LegalPage'

export const metadata: Metadata = {
	title: 'Terms · SheetBake',
	description: 'Draft terms for the SheetBake product preview.',
}

export default function TermsPage() {
	return (
		<LegalPage
			title='Terms for the preview.'
			intro='This page is visual placeholder copy for the SheetBake site. It is not the final agreement for a paid or account-based service.'
			sections={[
				{
					title: 'Current product preview',
					paragraphs: [
						'The current preview does not provide account sign-in, subscriptions, or online payment. Pricing shown on the site is for display and cannot be purchased here.',
					],
				},
				{
					title: 'Using the converter',
					paragraphs: [
						'Supplier files are processed in your browser in this preview. Keep your own copy of the original file and review exported data before using it in a store.',
					],
				},
				{
					title: 'Product changes',
					paragraphs: [
						'Features and pricing may change while SheetBake is being developed. This preview does not promise availability of a particular feature or plan.',
					],
				},
				{
					title: 'Before launch',
					paragraphs: [
						'These terms are a visual draft. Final terms should identify the service operator and cover the rules for subscriptions, payments, cancellation, support, and applicable law.',
					],
				},
			]}
		/>
	)
}
