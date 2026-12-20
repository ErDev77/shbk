'use client'

import { useMemo, useState } from 'react'

const currency = new Intl.NumberFormat('en-US', {
	style: 'currency',
	currency: 'USD',
	maximumFractionDigits: 0,
})

export default function RoiCalculator() {
	const [minutesPerRun, setMinutesPerRun] = useState(90)
	const [runsPerMonth, setRunsPerMonth] = useState(4)
	const [hourlyCost, setHourlyCost] = useState(35)
	const estimated = useMemo(() => {
		const hours = (minutesPerRun * runsPerMonth) / 60
		return { hours, money: hours * hourlyCost }
	}, [minutesPerRun, runsPerMonth, hourlyCost])

	return (
		<div className='rounded-2xl border border-bd bg-bg p-5 shadow-sm sm:p-6'>
			<div className='flex items-start justify-between gap-4'>
				<div>
					<p className='text-xs font-semibold uppercase tracking-[0.15em] text-okt'>
						Your estimate
					</p>
					<h3 className='mt-2 text-xl font-bold tracking-tight'>
						What could this workflow save?
					</h3>
				</div>
				<span className='rounded-full bg-bg2 px-2.5 py-1 text-[10px] text-mut'>
					Adjust the inputs
				</span>
			</div>

			<div className='mt-5 grid gap-3 sm:grid-cols-3'>
				<label className='lbl'>
					Minutes per update
					<input
						className='field'
						type='number'
						min='0'
						max='1440'
						value={minutesPerRun}
						onChange={event => setMinutesPerRun(Number(event.target.value) || 0)}
					/>
				</label>
				<label className='lbl'>
					Updates each month
					<input
						className='field'
						type='number'
						min='0'
						max='100'
						value={runsPerMonth}
						onChange={event => setRunsPerMonth(Number(event.target.value) || 0)}
					/>
				</label>
				<label className='lbl'>
					Hourly cost, USD
					<input
						className='field'
						type='number'
						min='0'
						step='1'
						value={hourlyCost}
						onChange={event => setHourlyCost(Number(event.target.value) || 0)}
					/>
				</label>
			</div>

			<div className='mt-5 grid gap-3 rounded-xl bg-bg2 p-4 sm:grid-cols-2'>
				<div>
					<span className='text-xs text-mut'>Time spent on updates</span>
					<b className='mt-1 block text-2xl tracking-tight'>
						{estimated.hours.toFixed(1)} hours / month
					</b>
				</div>
				<div>
					<span className='text-xs text-mut'>Estimated labor cost</span>
					<b className='mt-1 block text-2xl tracking-tight text-okt'>
						{currency.format(estimated.money)} / month
					</b>
				</div>
			</div>

			<p className='mt-3 text-[11px] leading-5 text-mut'>
				This is a calculator based on your inputs, not a guaranteed saving. It
				does not assume SheetBake removes every manual step.
			</p>
		</div>
	)
}
