import Image from 'next/image'
import Link from 'next/link'

type BrandLogoProps = {
	className?: string
}

export default function BrandLogo({ className = '' }: BrandLogoProps) {
	return (
		<Link
			href='/'
			aria-label='SheetBake'
			className={`inline-flex shrink-0 items-center ${className}`}
		>
			<Image
				src='/sheetbake-logo.jpg'
				alt='SheetBake'
				width={180}
				height={42}
				priority
				className='block h-26 w-auto'
			/>
		</Link>
	)
}
