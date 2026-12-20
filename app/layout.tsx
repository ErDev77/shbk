import type { Metadata } from "next";
import type { ReactNode } from "react";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import CookieBanner from './components/CookieBanner'
// @ts-ignore - Next.js provides CSS side-effect import handling.
import './globals.css';

export const metadata: Metadata = {
	title: 'SheetBake: turn messy supplier price lists into store-ready CSVs',
	description:
		'Save your cleanup and markup rules as a recipe. Processed 100% locally in your browser.',
	manifest: '/site.webmanifest',
	icons: {
		icon: [
			{ url: '/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
			{ url: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
		],
		shortcut: '/favicon.ico',
		apple: '/apple-touch-icon.png', // 180×180 px
	},
}
// Runs before first paint: light by default, dark only if the visitor chose it.
const themeScript = `try{var t=localStorage.getItem("sb-theme");document.documentElement.dataset.theme=t==="dark"?"dark":"light"}catch(e){}`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
		<html
			lang='en'
			data-theme='light'
			suppressHydrationWarning
			className={`${GeistSans.variable} ${GeistMono.variable}`}
		>
			<head>
				<script dangerouslySetInnerHTML={{ __html: themeScript }} />
			</head>
			<body className='bg-bg font-sans text-base leading-normal text-tx antialiased'>
				{children}
				<CookieBanner />
			</body>
		</html>
	)
}
