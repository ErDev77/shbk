import { Fragment, type CSSProperties } from 'react'

/** Splits text into words that rise out of a mask, one after another. */
export default function SplitText({
	text,
	start = 0,
}: {
	text: string
	start?: number
}) {
	return (
		<>
			{text.split(' ').map((word, i) => (
				<Fragment key={i}>
					<span className='word'>
						<span style={{ '--i': i + start } as CSSProperties}>{word}</span>
					</span>{' '}
				</Fragment>
			))}
		</>
	)
}
