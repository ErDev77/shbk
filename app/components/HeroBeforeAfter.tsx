'use client'

import { useState, type CSSProperties } from 'react'

type Row = {
	sku: string
	item: string
	value: string
	stock: string
	removed?: boolean
}

const beforeRows: Row[] = [
	{ sku: 'BR-2041', item: 'Brake pads', value: '€18.40', stock: '120' },
	{
		sku: 'BR-2042',
		item: 'Rear brake pads',
		value: '€16.10',
		stock: '0',
		removed: true,
	},
	{ sku: 'FL-1100', item: 'Oil filter', value: '€4.25', stock: '340' },
	{
		sku: 'FL-1100',
		item: 'Oil filter',
		value: '€4.25',
		stock: '340',
		removed: true,
	},
]

const afterRows: Row[] = [
	{ sku: 'BR-2041', item: 'Brake pads', value: '$26.99', stock: '120' },
	{ sku: 'FL-1100', item: 'Oil filter', value: '$6.99', stock: '340' },
	{ sku: 'SP-3307', item: 'Spark plug set', value: '$14.99', stock: '85' },
	{ sku: 'WP-0912', item: 'Wiper blade', value: '$10.99', stock: '210' },
]

function Sheet({
	side,
	position,
}: {
	side: 'before' | 'after'
	position: number
}) {
	const isBefore = side === 'before'
	const rows = isBefore ? beforeRows : afterRows

	return (
		<div
			aria-hidden={isBefore}
			className={isBefore ? 'absolute inset-0 z-10 bg-bg' : 'relative bg-bg'}
			style={
				isBefore
					? { clipPath: `inset(0 ${100 - position}% 0 0 round 14px)` }
					: undefined
			}
		>
			<div className='flex items-center justify-between gap-3 border-b border-bd bg-bg2 px-3 py-3 sm:px-4'>
				<div className='min-w-0'>
					<p className='text-[10px] font-semibold uppercase tracking-[0.14em] text-mut'>
						{isBefore ? 'Original supplier file' : 'Ready for your store'}
					</p>
					<p className='mt-1 truncate text-xs font-semibold sm:text-sm'>
						{isBefore ? 'acme_wholesale_q4.xlsx' : 'shopify_import.csv'}
					</p>
				</div>

				<span
					className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-semibold sm:text-xs ${
						isBefore ? 'border border-bd text-mut' : 'bg-okt/10 text-okt'
					}`}
				>
					{isBefore ? '8 rows' : '4 ready'}
				</span>
			</div>

			<table className='w-full table-fixed border-collapse text-left text-[10px] sm:text-xs'>
				<thead>
					<tr className='bg-bg2 text-mut'>
						<th className='w-[23%] px-2 py-2 font-medium sm:px-3'>SKU</th>
						<th className='w-[39%] px-1 py-2 font-medium sm:px-2'>Item</th>
						<th className='w-[22%] px-1 py-2 font-medium sm:px-2'>
							{isBefore ? 'Cost' : 'Price'}
						</th>
						<th className='w-[16%] px-1 py-2 font-medium sm:px-2'>Qty</th>
					</tr>
				</thead>

				<tbody>
					{rows.map((row, index) => (
						<tr
							key={`${row.sku}-${index}`}
							style={{ '--cell-index': index } as CSSProperties}
							className={`hero-cell border-t border-bd ${
								row.removed ? 'text-mut line-through' : ''
							}`}
						>
							<td className='truncate px-2 py-3 font-mono sm:px-3'>
								{row.sku}
							</td>
							<td className='truncate px-1 py-3 sm:px-2'>{row.item}</td>
							<td
								className={`truncate px-1 py-3 font-mono ${
									!isBefore ? 'font-semibold text-okt' : ''
								}`}
							>
								{row.value}
							</td>
							<td className='truncate px-1 py-3 font-mono'>{row.stock}</td>
						</tr>
					))}
				</tbody>
			</table>

			<div className='border-t border-bd px-3 py-3 text-[10px] text-mut sm:px-4 sm:text-xs'>
				{isBefore
					? 'Duplicates and zero-stock rows still included'
					: 'Currency converted · duplicates removed · prices rounded'}
			</div>
		</div>
	)
}

export default function HeroBeforeAfter() {
	const [position, setPosition] = useState(52)

	return (
		<div className='rounded-[22px] border border-bd bg-bg/90 p-3 shadow-[0_24px_70px_-38px_rgba(10,10,10,0.35)] backdrop-blur-md sm:p-4'>
			<div className='mb-3 flex items-center justify-between gap-3 px-1'>
				<span className='inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-mut sm:text-xs'>
					<span className='size-2 rounded-full bg-okt' />
					Live preview
				</span>
				<span className='text-[10px] font-medium text-mut sm:text-xs'>
					Drag to compare
				</span>
			</div>

			<div className='relative aspect-[1.08/1] overflow-hidden rounded-[14px] border border-bd bg-bg sm:aspect-[1.2/1] lg:aspect-[1.08/1] xl:aspect-[1.18/1]'>
				<Sheet side='after' position={position} />
				<Sheet side='before' position={position} />

				<div
					aria-hidden='true'
					className='pointer-events-none absolute inset-y-0 z-20 w-0.5 bg-btn shadow-[0_0_16px_rgba(21,128,61,0.5)]'
					style={{ left: `${position}%` }}
				>
					<span className='absolute left-1/2 top-1/2 flex size-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white bg-btn text-lg font-semibold text-white shadow-lg'>
						↔
					</span>
				</div>

				<input
					aria-label='Drag to compare the original supplier file with the cleaned store file'
					aria-valuetext={`Showing ${position}% of the original file`}
					type='range'
					min={20}
					max={80}
					value={position}
					onChange={event => setPosition(Number(event.target.value))}
					className='absolute inset-0 z-30 h-full w-full cursor-ew-resize opacity-0'
				/>
			</div>

			<div className='mt-3 flex items-center justify-between gap-3 px-1 text-[10px] sm:text-xs'>
				<span className='font-semibold text-mut'>Before</span>
				<span className='truncate text-center text-mut'>
					One recipe does the cleanup for you
				</span>
				<span className='font-semibold text-okt'>After</span>
			</div>
		</div>
	)
}
