import type { Metadata } from 'next'
import LegalPage from '../components/LegalPage'

export const metadata: Metadata = {
	title: 'Privacy · SheetBake',
	description: 'Privacy information for the SheetBake product preview.',
}

export default function PrivacyPage() {
	return (
		<LegalPage
			title='Privacy, in plain language.'
			intro='This visual draft describes the current browser-based product preview. Update it if the product starts collecting information, using analytics, or syncing data to an account.'
			sections={[
				{
					title: 'Supplier files',
					paragraphs: [
						'In the current preview, supplier files are read and processed in your browser. The file contents are not sent to a SheetBake backend.',
					],
				},
				{
					title: 'Recipes and preferences',
					paragraphs: [
						'Saved recipes and your appearance preference are stored in local browser storage on the device you are using. They are not synced to a SheetBake account in this preview.',
					],
				},
				{
					title: 'Hosting and services',
					paragraphs: [
						'The website is hosted by Vercel. The hosting provider may process technical request information to deliver the site.',
						'Before launch, add the final operator and contact details, and list any analytics, payment, email, or other providers that are connected.',
					],
				},
				{
					title: 'Before public launch',
					paragraphs: [
						'This page is a design draft, not a finalized privacy notice.',
					],
					bullets: [
						'Add the business name and a contact address.',
						'Describe any personal information collected and how long it is kept.',
						'Review the rules that apply in the countries where the service is offered.',
					],
				},
			]}
		/>
	)
}
