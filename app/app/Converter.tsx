'use client'

import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import {
	useEffect,
	useMemo,
	useState,
	type ChangeEvent,
	type DragEvent,
	type CSSProperties,
} from 'react'
import {
	applyRules,
	firstDataRow,
	guessCols,
	parseCsv,
	SAMPLE,
	toCsv,
	type Cols,
	type Rounding,
	type Row,
} from '@/lib/csv'

import ThemeToggle from '../components/ThemeToggle'

type Recipe = {
	name: string
	skip: number
	cols: string[]
	rate: string
	markup: string
	rounding: Rounding
	dropZero: boolean
	dropDup: boolean
}

const STORAGE_KEY = 'sb-recipes'
const FREE_LIMIT = 100
const d = (ms: number) => ({ '--d': `${ms}ms` }) as CSSProperties
const COL_LABELS = ['Variant SKU', 'Title', 'Supplier cost', 'Inventory']

export default function Converter() {
	const [rows, setRows] = useState<Row[]>([])
	const [fileName, setFileName] = useState('')
	const [skip, setSkip] = useState(0)
	const [cols, setCols] = useState<Cols>([0, 1, 2, 3])
	const [rate, setRate] = useState('1')
	const [markup, setMarkup] = useState('35')
	const [rounding, setRounding] = useState<Rounding>('99')
	const [dropZero, setDropZero] = useState(true)
	const [dropDup, setDropDup] = useState(true)
	const [tab, setTab] = useState<'result' | 'original'>('result')
	const [recipes, setRecipes] = useState<Recipe[]>([])
	const [recipeName, setRecipeName] = useState('My supplier to Shopify')
	const [msg, setMsg] = useState<{ text: string; warn?: boolean }>({ text: '' })
	const [showCsv, setShowCsv] = useState(false)
	const [dragging, setDragging] = useState(false)

	const header = rows[skip] ?? []

	const result = useMemo(
		() =>
			applyRules(rows, {
				skip,
				cols,
				rate: Number(rate) || 0,
				markup: Number(markup) || 0,
				rounding,
				dropZero,
				dropDup,
			}),
		[rows, skip, cols, rate, markup, rounding, dropZero, dropDup],
	)
	const csv = useMemo(
		() => (showCsv ? toCsv(result.out) : ''),
		[showCsv, result],
	)

	function loadText(text: string, name: string, newRate?: string) {
		const parsed = parseCsv(text)
		const start = firstDataRow(parsed)
		setRows(parsed)
		setFileName(`${name} · ${parsed.length} lines`)
		setSkip(start)
		setCols(guessCols(parsed[start] ?? []))
		if (newRate) setRate(newRate)
		setShowCsv(false)
		setMsg(
			parsed.length > FREE_LIMIT + 1
				? {
						text: `Large file loaded. The preview is free, export is limited to ${FREE_LIMIT} rows on Free.`,
						warn: true,
					}
				: { text: '' },
		)
	}

	const params = useSearchParams()
	useEffect(() => {
		if (params.get('sample')) {
			loadText(SAMPLE, 'acme_wholesale_q4.csv', '1.08')
		}
		try {
			setRecipes(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]'))
		} catch {
			setRecipes([])
		}
		// run once on mount
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [])

	async function readFile(file?: File) {
		if (file) loadText(await file.text(), file.name)
	}
	const onUpload = (e: ChangeEvent<HTMLInputElement>) =>
		readFile(e.target.files?.[0])
	const onDrop = (e: DragEvent) => {
		e.preventDefault()
		setDragging(false)
		readFile(e.dataTransfer.files[0])
	}

	function changeSkip(v: number) {
		setSkip(v)
		setCols(guessCols(rows[v] ?? []))
		setShowCsv(false)
	}
	function setCol(k: number, v: number) {
		setCols(c => c.map((x, i) => (i === k ? v : x)) as Cols)
	}

	function exportCsv() {
		if (!rows.length) return setMsg({ text: 'Load a file first.', warn: true })
		if (result.out.length > FREE_LIMIT) {
			setShowCsv(false)
			return setMsg({
				text: `Free exports up to ${FREE_LIMIT} rows, this file has ${result.out.length}. Upgrade to Starter ($19/mo) for 2,000 rows.`,
				warn: true,
			})
		}
		setShowCsv(true)
		setMsg({
			text: `Done: ${result.out.length} rows ready. In the real app this downloads a .csv or .xlsx file.`,
		})
	}

	function saveRecipe() {
		if (!rows.length) return setMsg({ text: 'Load a file first.', warn: true })
		const name = recipeName.trim() || 'Untitled recipe'
		const recipe: Recipe = {
			name,
			skip,
			cols: cols.map(i => header[i] ?? ''),
			rate,
			markup,
			rounding,
			dropZero,
			dropDup,
		}
		const next = [...recipes.filter(r => r.name !== name), recipe]
		setRecipes(next)
		try {
			localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
		} catch {}
		setMsg({
			text: `Recipe “${name}” saved. In the real app it syncs to your account.`,
		})
	}

	function applyRecipe(idx: string) {
		const r = recipes[Number(idx)]
		if (!r) return
		const h = rows[r.skip] ?? []
		const missing: string[] = []
		const next = r.cols.map((name, k) => {
			const i = h.indexOf(name)
			if (i < 0) missing.push(name)
			return i >= 0 ? i : cols[k]
		}) as Cols
		setSkip(r.skip)
		setCols(next)
		setRate(r.rate)
		setMarkup(r.markup)
		setRounding(r.rounding)
		setDropZero(r.dropZero)
		setDropDup(r.dropDup)
		setRecipeName(r.name)
		setMsg(
			missing.length
				? {
						text: `Column “${missing[0]}” not found in this file. Check the mapping.`,
						warn: true,
					}
				: { text: 'Recipe applied.' },
		)
	}

	const stat = (n: number, label: string, ok = false) => (
		<div className='rounded-lg border border-bd px-3.5 py-2 text-[13px] text-mut'>
			<b
				className={`block font-mono text-xl font-medium ${ok ? 'text-okt' : 'text-tx'}`}
			>
				{n}
			</b>
			{label}
		</div>
	)

	const tabCls = (on: boolean) =>
		`min-h-11 cursor-pointer border-b-2 px-4 text-[15px] font-semibold ${on ? 'border-tx text-tx' : 'border-transparent text-mut'}`
	const cell = 'whitespace-nowrap border-t border-bd px-3 py-2 sm:px-3.5'

	return (
		<div
			data-theme-scope='app'
			data-theme='light'
			onDragOver={e => {
				e.preventDefault()
				setDragging(true)
			}}
			onDragLeave={e => {
				if (!e.relatedTarget) setDragging(false)
			}}
			onDrop={onDrop}
			className='app-theme min-h-screen bg-bg text-tx'
		>
			<header className='flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-bd px-4 py-3 sm:px-5'>
				<Link
					href='/'
					className='mr-auto flex items-center gap-2.5 text-[17px] font-bold lg:mr-0'
				>
					<span className='inline-flex size-7 items-center justify-center rounded-md bg-tx text-xs text-bg'>
						SB
					</span>
					SheetBake
				</Link>
				<div className='order-last grid w-full grid-cols-2 items-center gap-2 sm:flex sm:flex-wrap lg:order-none lg:ml-auto lg:w-auto lg:flex-nowrap'>
					<span className='col-span-2 truncate rounded-full border border-bd px-3 py-1 text-[13px] text-mut sm:max-w-[220px]'>
						{fileName || 'No file loaded'}
					</span>
					<button
						type='button'
						className='btn btn-ghost px-3 sm:px-[18px]'
						onClick={() => {
							loadText(SAMPLE, 'acme_wholesale_q4.csv', '1.08')
							setMsg({
								text: 'Sample loaded. Change any rule and the result updates instantly.',
							})
						}}
					>
						Use sample file
					</button>
					<label className='btn px-3 sm:px-[18px]'>
						Upload CSV
						<input
							type='file'
							accept='.csv,.tsv,.txt'
							hidden
							onChange={onUpload}
						/>
					</label>
					<span className='col-span-2 rounded-full border border-bd px-3 py-1 text-[13px] text-mut'>
						Free: export up to {FREE_LIMIT} rows
					</span>
				</div>
				<ThemeToggle />
			</header>

			<div className='grid lg:min-h-[calc(100vh-70px)] lg:grid-cols-[340px_minmax(0,1fr)]'>
				<aside
					style={d(100)}
					className='fade-up order-2 flex flex-col gap-4 border-t border-bd bg-bg2 p-4 sm:p-5 md:grid md:grid-cols-2 md:items-start md:gap-x-6 lg:order-1 lg:flex lg:items-stretch lg:border-r lg:border-t-0'
					aria-label='Recipe rules'
				>
					<label className='lbl md:col-span-2 lg:col-span-1'>
						Saved recipes
						<select
							className='field'
							defaultValue=''
							onChange={e => applyRecipe(e.target.value)}
							key={recipes.length}
						>
							<option value=''>Choose a recipe</option>
							{recipes.map((r, i) => (
								<option key={r.name} value={i}>
									{r.name}
								</option>
							))}
						</select>
					</label>

					<fieldset className='flex flex-col gap-2.5'>
						<legend className='mb-2 font-semibold'>1. File</legend>
						<label className='lbl'>
							Header rows to skip
							<input
								className='field'
								type='number'
								min={0}
								max={50}
								value={skip}
								onChange={e =>
									changeSkip(Math.max(0, Number(e.target.value) || 0))
								}
							/>
						</label>
					</fieldset>

					<fieldset className='grid grid-cols-2 gap-2.5'>
						<legend className='mb-2 font-semibold'>
							2. Map columns to Shopify
						</legend>
						{COL_LABELS.map((label, k) => (
							<label key={label} className='lbl'>
								{label}
								<select
									className='field'
									value={cols[k]}
									onChange={e => setCol(k, Number(e.target.value))}
								>
									{header.map((h, i) => (
										<option key={i} value={i}>
											{h || `Column ${i + 1}`}
										</option>
									))}
								</select>
							</label>
						))}
					</fieldset>

					<fieldset className='flex flex-col gap-2.5'>
						<legend className='mb-2 font-semibold'>3. Price</legend>
						<div className='grid grid-cols-2 gap-2.5'>
							<label className='lbl'>
								Currency rate
								<input
									className='field'
									type='number'
									step='0.01'
									min={0}
									value={rate}
									onChange={e => setRate(e.target.value)}
								/>
							</label>
							<label className='lbl'>
								Markup, %
								<input
									className='field'
									type='number'
									step='1'
									min={0}
									value={markup}
									onChange={e => setMarkup(e.target.value)}
								/>
							</label>
						</div>
						<label className='lbl'>
							Rounding
							<select
								className='field'
								value={rounding}
								onChange={e => setRounding(e.target.value as Rounding)}
							>
								<option value='99'>End in .99</option>
								<option value='0'>Whole dollars</option>
								<option value='n'>Two decimals</option>
							</select>
						</label>
					</fieldset>

					<fieldset className='flex flex-col'>
						<legend className='mb-2 font-semibold'>4. Clean up</legend>
						<label className='chk'>
							<input
								className='size-5 accent-btn'
								type='checkbox'
								checked={dropZero}
								onChange={e => setDropZero(e.target.checked)}
							/>
							Remove items with zero stock
						</label>
						<label className='chk'>
							<input
								className='size-5 accent-btn'
								type='checkbox'
								checked={dropDup}
								onChange={e => setDropDup(e.target.checked)}
							/>
							Remove duplicate SKUs
						</label>
					</fieldset>
				</aside>

				<main
					style={d(200)}
					className='fade-up order-1 flex min-w-0 flex-col gap-4 p-4 sm:p-5 lg:order-2'
				>
					<div
						className={`rounded-[10px] border-[1.5px] border-dashed px-4 py-3.5 text-sm ${dragging ? 'border-ac bg-bg2 text-tx' : 'border-mut text-mut'}`}
					>
						Drop a .CSV file anywhere on this page. Files are processed in your
						browser and never uploaded.
					</div>

					{rows.length > 0 && (
						<div className='grid grid-cols-2 gap-2.5 sm:grid-cols-4'>
							{stat(Math.max(0, rows.length - skip - 1), 'rows in')}
							{stat(result.out.length, 'rows ready', true)}
							{stat(result.zero, 'zero stock removed')}
							{stat(result.dup, 'duplicates removed')}
						</div>
					)}

					<div className='flex gap-1 border-b border-bd' role='tablist'>
						<button
							type='button'
							role='tab'
							aria-selected={tab === 'result'}
							className={tabCls(tab === 'result')}
							onClick={() => setTab('result')}
						>
							Result
						</button>
						<button
							type='button'
							role='tab'
							aria-selected={tab === 'original'}
							className={tabCls(tab === 'original')}
							onClick={() => setTab('original')}
						>
							Original
						</button>
					</div>

					<div className='overflow-x-auto rounded-[10px] border border-bd'>
						<table className='w-full border-collapse font-mono text-[13px]'>
							<tbody>
								{!rows.length ? (
									<tr>
										<td className='px-3.5 py-2'>
											Load a file or use the sample to see the preview.
										</td>
									</tr>
								) : tab === 'result' ? (
									<>
										<tr>
											{[
												'Variant SKU',
												'Title',
												'Variant Price',
												'Inventory',
											].map(h => (
												<th
													key={h}
													className='whitespace-nowrap bg-bg2 px-3 py-2 text-left font-medium text-mut sm:px-3.5'
												>
													{h}
												</th>
											))}
										</tr>
										{result.out.slice(0, 20).map((r, i) => (
											<tr key={i}>
												<td className={cell}>{r.sku}</td>
												<td className={cell}>{r.title}</td>
												<td className={`${cell} font-medium text-okt`}>
													${r.price.toFixed(2)}
												</td>
												<td className={cell}>{r.qty}</td>
											</tr>
										))}
										{result.out.length > 20 && (
											<tr>
												<td colSpan={4} className={cell}>
													Showing the first 20 of {result.out.length} rows
												</td>
											</tr>
										)}
										{result.out.length === 0 && (
											<tr>
												<td colSpan={4} className={cell}>
													No rows match. Check the column mapping.
												</td>
											</tr>
										)}
									</>
								) : (
									rows.slice(0, 21).map((r, i) => (
										<tr key={i} className={i < skip ? 'italic text-mut' : ''}>
											{r.map((c, j) =>
												i === skip ? (
													<th
														key={j}
														className='whitespace-nowrap bg-bg2 px-3 py-2 text-left font-medium text-mut sm:px-3.5'
													>
														{c}
													</th>
												) : (
													<td key={j} className={cell}>
														{c}
													</td>
												),
											)}
										</tr>
									))
								)}
							</tbody>
						</table>
					</div>

					<div className='flex flex-wrap items-end gap-2.5 border-t border-bd pt-4'>
						<label className='lbl w-full sm:w-auto sm:min-w-40 sm:flex-1'>
							Recipe name
							<input
								className='field'
								type='text'
								value={recipeName}
								onChange={e => setRecipeName(e.target.value)}
							/>
						</label>
						<button
							type='button'
							className='btn btn-ghost flex-1 sm:flex-none'
							onClick={saveRecipe}
						>
							Save recipe
						</button>
						<button
							type='button'
							className='btn flex-1 sm:flex-none'
							onClick={exportCsv}
						>
							Export CSV
						</button>
					</div>

					<div
						role='status'
						aria-live='polite'
						className={`min-h-[22px] text-sm ${msg.warn ? 'text-warn' : 'text-okt'}`}
					>
						{msg.text}
					</div>

					{showCsv && (
						<label className='lbl'>
							Copy this CSV into a .csv file
							<textarea
								readOnly
								value={csv}
								className='min-h-36 w-full rounded-lg border border-bd bg-bg2 p-3 font-mono text-xs text-tx'
							/>
						</label>
					)}
				</main>
			</div>
		</div>
	)
}
