'use client'

import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import {
	useCallback,
	useEffect,
	useMemo,
	useRef,
	useState,
	type ChangeEvent,
	type DragEvent,
	type ReactNode,
} from 'react'
import {
	firstDataRow,
	guessCols,
	num,
	parseCsv,
	roundPrice,
	SAMPLE,
	type Cols,
	type Rounding,
	type Row,
} from '@/lib/csv'
import ThemeToggle from '../components/ThemeToggle'

type Screen =
	| 'workspace'
	| 'recipes'
	| 'stores'
	| 'history'
	| 'connections'
	| 'settings'

type RuleState = {
	rate: string
	markup: string
	rounding: Rounding
	shipping: string
	ifUnder: string
	ifMarkup: string
	findText: string
	replaceText: string
	titlePattern: string
}

type StepId = 'clean' | 'price' | 'stock' | 'duplicates'
type PipelineStep = { id: StepId; enabled: boolean }

type Item = {
	sku: string
	title: string
	cost: number
	price: number
	qty: number
	status: 'ready' | 'error' | 'excluded' | 'duplicate'
	reason: string
	changed: boolean
	index: number
}

type Recipe = {
	id: string
	name: string
	tags: string[]
	cols: string[]
	skip: number
	rules: RuleState
	steps: PipelineStep[]
	lastRun: string
}

type RunRecord = {
	id: string
	file: string
	date: string
	input: number
	ready: number
	issues: number
	profile: string
}

type Draft = {
	rules: RuleState
	steps: PipelineStep[]
	skip: number
	cols: Cols
}

const KEYS = {
	recipes: 'sb-recipes-v2',
	history: 'sb-history-v1',
	draft: 'sb-workspace-draft-v1',
	profile: 'sb-export-profile-v1',
	settings: 'sb-local-settings-v1',
}

const DEFAULT_RULES: RuleState = {
	rate: '1.08',
	markup: '35',
	rounding: '99',
	shipping: '0',
	ifUnder: '10',
	ifMarkup: '100',
	findText: '',
	replaceText: '',
	titlePattern: '{title}',
}

const DEFAULT_STEPS: PipelineStep[] = [
	{ id: 'clean', enabled: true },
	{ id: 'price', enabled: true },
	{ id: 'stock', enabled: true },
	{ id: 'duplicates', enabled: true },
]

const STEP_COPY: Record<StepId, { title: string; hint: string }> = {
	clean: {
		title: 'Clean text',
		hint: 'Trim extra spaces from SKU and product names',
	},
	price: {
		title: 'Calculate price',
		hint: 'Cost × rate + markup + shipping, then round',
	},
	stock: {
		title: 'Filter zero stock',
		hint: 'Move products with no stock to excluded rows',
	},
	duplicates: {
		title: 'Remove duplicates',
		hint: 'Keep the first row for each SKU',
	},
}

const NAV: { id: Screen; label: string; icon: string; section: string }[] = [
	{ id: 'workspace', label: 'Workspace', icon: '▦', section: 'WORKSPACE' },
	{ id: 'recipes', label: 'Recipes', icon: '↻', section: 'LIBRARY' },
	{ id: 'stores', label: 'Stores & templates', icon: '▤', section: 'LIBRARY' },
	{ id: 'history', label: 'History & diff', icon: '◷', section: 'LIBRARY' },
	{ id: 'connections', label: 'Connections', icon: '⌁', section: 'WORKSPACE' },
	{ id: 'settings', label: 'Settings & plan', icon: '⚙', section: 'ACCOUNT' },
]

const SCREEN_TITLE: Record<Screen, { title: string; subtitle: string }> = {
	workspace: {
		title: 'Workspace',
		subtitle: 'Turn a supplier file into a clean store-ready export.',
	},
	recipes: {
		title: 'Recipes',
		subtitle: 'Save the rules you reuse for each supplier or store.',
	},
	stores: {
		title: 'Stores & templates',
		subtitle: 'Choose the columns and CSV format for each destination.',
	},
	history: {
		title: 'History & diff',
		subtitle: 'Review local run summaries and compare a new supplier file.',
	},
	connections: {
		title: 'Connections',
		subtitle: 'Manage file sources. External connections need a backend.',
	},
	settings: {
		title: 'Settings & plan',
		subtitle: 'Manage your local workspace preferences.',
	},
}

function downloadFile(
	name: string,
	value: string,
	type = 'text/csv;charset=utf-8',
) {
	const blob = new Blob(['\ufeff', value], { type })
	const url = URL.createObjectURL(blob)
	const anchor = document.createElement('a')

	anchor.href = url
	anchor.download = name
	anchor.click()

	window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

function csvCell(value: string | number, delimiter: string) {
	const text = String(value ?? '')

	return text.includes(delimiter) || /["\r\n]/.test(text)
		? `"${text.replace(/"/g, '""')}"`
		: text
}

function makeCsv(
	headers: string[],
	rows: (string | number)[][],
	delimiter: string,
) {
	return [headers, ...rows]
		.map(row => row.map(cell => csvCell(cell, delimiter)).join(delimiter))
		.join('\r\n')
}

function fmtMoney(value: number) {
	return new Intl.NumberFormat('en-US', {
		style: 'currency',
		currency: 'USD',
	}).format(value)
}

function dateLabel(value: string) {
	try {
		return new Date(value).toLocaleString()
	} catch {
		return value
	}
}

function IconButton({
	label,
	children,
	onClick,
	disabled = false,
}: {
	label: string
	children: ReactNode
	onClick: () => void
	disabled?: boolean
}) {
	return (
		<button
			type='button'
			title={label}
			aria-label={label}
			disabled={disabled}
			onClick={onClick}
			className='inline-flex size-9 items-center justify-center rounded-lg border border-bd text-sm text-mut transition hover:bg-bg2 hover:text-tx disabled:cursor-not-allowed disabled:opacity-40'
		>
			{children}
		</button>
	)
}

function ConverterApp() {
	const params = useSearchParams()

	const [screen, setScreen] = useState<Screen>('workspace')
	const [rawRows, setRawRows] = useState<Row[]>([])
	const [fileName, setFileName] = useState('')
	const [skip, setSkip] = useState(0)
	const [cols, setCols] = useState<Cols>([0, 1, 2, 3])
	const [rules, setRules] = useState<RuleState>(DEFAULT_RULES)
	const [pipeline, setPipeline] = useState<PipelineStep[]>(DEFAULT_STEPS)
	const [recipes, setRecipes] = useState<Recipe[]>([])
	const [history, setHistory] = useState<RunRecord[]>([])
	const [profile, setProfile] = useState('Shopify')
	const [delimiter, setDelimiter] = useState(',')
	const [encoding, setEncoding] = useState('UTF-8')
	const [recipeName, setRecipeName] = useState('Supplier to Shopify')
	const [notice, setNotice] = useState('')
	const [warn, setWarn] = useState(false)
	const [dragging, setDragging] = useState(false)
	const [filter, setFilter] = useState<
		'all' | 'changed' | 'error' | 'excluded' | 'duplicate'
	>('all')
	const [scrollTop, setScrollTop] = useState(0)
	const [exportMenu, setExportMenu] = useState(false)
	const [hydrated, setHydrated] = useState(false)
	const [localOnly, setLocalOnly] = useState(true)
	const [diffSummary, setDiffSummary] = useState<{
		added: number
		removed: number
		raised: number
		oldFile: string
	} | null>(null)
	const [storeName, setStoreName] = useState('Main store')
	const [storeType, setStoreType] = useState('Shopify')
	const [settingsMsg, setSettingsMsg] = useState('')
	const [historyReady, setHistoryReady] = useState(false)
	const [undoCount, setUndoCount] = useState(0)
	const [redoCount, setRedoCount] = useState(0)
	const [customHeaders, setCustomHeaders] = useState([
		'SKU',
		'Title',
		'Price',
		'Quantity',
	])

	const undoStack = useRef<Draft[]>([])
	const redoStack = useRef<Draft[]>([])
	const suppressHistory = useRef(false)
	const lastDraft = useRef('')

	const currentDraft: Draft = { rules, steps: pipeline, skip, cols }
	const currentDraftRef = useRef(currentDraft)
	currentDraftRef.current = currentDraft

	const header = rawRows[skip] ?? []
	const enabled = (id: StepId) =>
		pipeline.find(step => step.id === id)?.enabled ?? false

	useEffect(() => {
		try {
			setRecipes(JSON.parse(localStorage.getItem(KEYS.recipes) ?? '[]'))
			setHistory(JSON.parse(localStorage.getItem(KEYS.history) ?? '[]'))
			setProfile(localStorage.getItem(KEYS.profile) ?? 'Shopify')

			const savedSettings = JSON.parse(
				localStorage.getItem(KEYS.settings) ?? '{}',
			) as {
				localOnly?: boolean
				delimiter?: string
				encoding?: string
				customHeaders?: string[]
			}

			setLocalOnly(savedSettings.localOnly ?? true)
			setDelimiter(savedSettings.delimiter ?? ',')
			setEncoding(savedSettings.encoding ?? 'UTF-8')
			setCustomHeaders(
				savedSettings.customHeaders ?? ['SKU', 'Title', 'Price', 'Quantity'],
			)

			const savedDraft = JSON.parse(
				localStorage.getItem(KEYS.draft) ?? 'null',
			) as Draft | null

			if (savedDraft) {
				setRules(savedDraft.rules ?? DEFAULT_RULES)
				setPipeline(savedDraft.steps ?? DEFAULT_STEPS)
				setSkip(savedDraft.skip ?? 0)
				setCols(savedDraft.cols ?? ([0, 1, 2, 3] as Cols))
			}
		} catch {}

		setHydrated(true)
	}, [])

	useEffect(() => {
		if (!hydrated) return

		try {
			localStorage.setItem(KEYS.recipes, JSON.stringify(recipes))
			localStorage.setItem(KEYS.history, JSON.stringify(history))
			localStorage.setItem(KEYS.profile, profile)
			localStorage.setItem(
				KEYS.settings,
				JSON.stringify({ localOnly, delimiter, encoding, customHeaders }),
			)
			localStorage.setItem(KEYS.draft, JSON.stringify(currentDraft))
		} catch {}
	}, [
		hydrated,
		recipes,
		history,
		profile,
		localOnly,
		delimiter,
		encoding,
		customHeaders,
		rules,
		pipeline,
		skip,
		cols,
	])

	const loadText = useCallback((text: string, name: string) => {
		const parsed = parseCsv(text)
		const start = firstDataRow(parsed)

		setRawRows(parsed)
		setFileName(name)
		setSkip(start)
		setCols(guessCols(parsed[start] ?? []))
		setScreen('workspace')
		setFilter('all')
		setNotice(
			parsed.length
				? `Loaded ${name}. Your file stays in this browser.`
				: 'This file did not contain any rows.',
		)
		setWarn(!parsed.length)
	}, [])

	useEffect(() => {
		if (params.get('sample') === '1') {
			loadText(SAMPLE, 'acme_wholesale_q4.csv')
		}
	}, [params, loadText])

	const upload = (event: ChangeEvent<HTMLInputElement>) => {
		const file = event.target.files?.[0]
		if (!file) return

		void file.text().then(text => loadText(text, file.name))
		event.target.value = ''
	}

	const onDrop = (event: DragEvent) => {
		event.preventDefault()
		setDragging(false)

		const file = event.dataTransfer.files?.[0]
		if (file) void file.text().then(text => loadText(text, file.name))
	}

	const processed = useMemo(() => {
		const seen = new Set<string>()
		const output: Item[] = []
		const rate = Number(rules.rate) || 1
		const markup = Number(rules.markup) || 0
		const shipping = Number(rules.shipping) || 0
		const threshold = Number(rules.ifUnder) || 0
		const extraMarkup = Number(rules.ifMarkup) || 0

		for (const [index, row] of rawRows.slice(skip + 1).entries()) {
			let sku = row[cols[0]] ?? ''
			let title = row[cols[1]] ?? ''
			const cost = num(row[cols[2]])
			const qty = Math.round(num(row[cols[3]]))
			let price = cost
			let status: Item['status'] = 'ready'
			let reason = ''

			if (enabled('clean')) {
				sku = sku.trim()
				title = title.trim()

				if (rules.findText) {
					title = title.split(rules.findText).join(rules.replaceText)
				}

				title = (rules.titlePattern || '{title}')
					.replaceAll('{title}', title)
					.replaceAll('{sku}', sku)
					.trim()
			}

			if (!sku) {
				status = 'error'
				reason = 'Empty SKU'
			} else if (cost <= 0) {
				status = 'error'
				reason = 'Missing or invalid price'
			}

			for (const step of pipeline) {
				if (!step.enabled || status !== 'ready') continue

				if (step.id === 'price') {
					const converted = cost * rate
					const conditional =
						threshold > 0 && converted < threshold ? extraMarkup : 0

					price = roundPrice(
						converted * (1 + (markup + conditional) / 100) + shipping,
						rules.rounding,
					)
				}

				if (step.id === 'stock' && qty <= 0) {
					status = 'excluded'
					reason = 'Zero stock'
				}

				if (step.id === 'duplicates') {
					if (seen.has(sku.toLowerCase())) {
						status = 'duplicate'
						reason = 'Duplicate SKU'
					} else {
						seen.add(sku.toLowerCase())
					}
				}
			}

			output.push({
				sku,
				title,
				cost,
				price,
				qty,
				status,
				reason,
				changed: status === 'ready' && Math.abs(price - cost) > 0.005,
				index,
			})
		}

		return output
	}, [rawRows, skip, cols, rules, pipeline])

	const counts = useMemo(
		() => ({
			ready: processed.filter(row => row.status === 'ready').length,
			changed: processed.filter(row => row.status === 'ready' && row.changed)
				.length,
			error: processed.filter(row => row.status === 'error').length,
			excluded: processed.filter(row => row.status === 'excluded').length,
			duplicate: processed.filter(row => row.status === 'duplicate').length,
		}),
		[processed],
	)

	const filteredRows = useMemo(() => {
		if (filter === 'changed') {
			return processed.filter(row => row.status === 'ready' && row.changed)
		}
		if (filter === 'error') {
			return processed.filter(row => row.status === 'error')
		}
		if (filter === 'excluded') {
			return processed.filter(row => row.status === 'excluded')
		}
		if (filter === 'duplicate') {
			return processed.filter(row => row.status === 'duplicate')
		}
		return processed
	}, [processed, filter])

	const rowHeight = 45
	const windowStart = Math.max(0, Math.floor(scrollTop / rowHeight) - 3)
	const windowEnd = Math.min(filteredRows.length, windowStart + 18)
	const visibleRows = filteredRows.slice(windowStart, windowEnd)

	const setRule = (key: keyof RuleState, value: string) =>
		setRules(prev => ({ ...prev, [key]: value }))

	const changeColumn = (key: number, value: number) =>
		setCols(
			prev => prev.map((item, index) => (index === key ? value : item)) as Cols,
		)

	const snapshotKey = JSON.stringify(currentDraft)

	useEffect(() => {
		if (!historyReady) {
			lastDraft.current = snapshotKey
			setHistoryReady(true)
			return
		}

		if (suppressHistory.current) {
			suppressHistory.current = false
			lastDraft.current = snapshotKey
			return
		}

		if (lastDraft.current && lastDraft.current !== snapshotKey) {
			try {
				undoStack.current.push(JSON.parse(lastDraft.current) as Draft)
			} catch {}

			if (undoStack.current.length > 30) undoStack.current.shift()
			redoStack.current = []
			setUndoCount(undoStack.current.length)
			setRedoCount(0)
		}

		lastDraft.current = snapshotKey
	}, [snapshotKey, historyReady])

	const restoreDraft = (draft: Draft) => {
		suppressHistory.current = true
		setRules(draft.rules)
		setPipeline(draft.steps)
		setSkip(draft.skip)
		setCols(draft.cols)
	}

	const undo = () => {
		const previous = undoStack.current.pop()
		if (!previous) return

		redoStack.current.push(currentDraftRef.current)
		setUndoCount(undoStack.current.length)
		setRedoCount(redoStack.current.length)
		restoreDraft(previous)
	}

	const redo = () => {
		const next = redoStack.current.pop()
		if (!next) return

		undoStack.current.push(currentDraftRef.current)
		setUndoCount(undoStack.current.length)
		setRedoCount(redoStack.current.length)
		restoreDraft(next)
	}

	useEffect(() => {
		const onKey = (event: KeyboardEvent) => {
			if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'z') {
				event.preventDefault()
				if (event.shiftKey) redo()
				else undo()
			}
		}

		window.addEventListener('keydown', onKey)
		return () => window.removeEventListener('keydown', onKey)
	})

	const updateStep = (id: StepId, patch: Partial<PipelineStep>) =>
		setPipeline(prev =>
			prev.map(step => (step.id === id ? { ...step, ...patch } : step)),
		)

	const moveStep = (index: number, direction: -1 | 1) =>
		setPipeline(prev => {
			const nextIndex = index + direction
			if (nextIndex < 0 || nextIndex >= prev.length) return prev

			const next = [...prev]
			;[next[index], next[nextIndex]] = [next[nextIndex], next[index]]
			return next
		})

	const saveRecipe = (name = recipeName) => {
		const cleanName = name.trim() || 'Untitled recipe'
		const recipe: Recipe = {
			id: `${Date.now()}`,
			name: cleanName,
			tags: [profile, 'Supplier'],
			cols: cols.map(index => header[index] ?? ''),
			skip,
			rules,
			steps: pipeline,
			lastRun: new Date().toISOString(),
		}

		setRecipes(prev => [
			recipe,
			...prev.filter(item => item.name !== cleanName),
		])
		setNotice(`Saved “${cleanName}” in this browser.`)
		setWarn(false)
	}

	const applyRecipe = (recipe: Recipe) => {
		const nextCols = recipe.cols.map((name, index) => {
			const found = header.indexOf(name)
			return found >= 0 ? found : cols[index]
		}) as Cols

		setRules(recipe.rules)
		setPipeline(recipe.steps)
		setSkip(recipe.skip)
		setCols(nextCols)
		setRecipeName(recipe.name)
		setScreen('workspace')
		setNotice(`Applied “${recipe.name}”.`)
		setWarn(false)
	}

	const exportRecipe = (recipe: Recipe) =>
		downloadFile(
			`${recipe.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.json`,
			JSON.stringify(recipe, null, 2),
			'application/json;charset=utf-8',
		)

	const importRecipe = (event: ChangeEvent<HTMLInputElement>) => {
		const file = event.target.files?.[0]
		if (!file) return

		void file.text().then(text => {
			try {
				const item = JSON.parse(text) as Recipe
				if (!item.name || !item.rules || !Array.isArray(item.steps)) {
					throw new Error('Invalid recipe')
				}

				setRecipes(prev => [
					item,
					...prev.filter(recipe => recipe.name !== item.name),
				])
				setNotice(`Imported “${item.name}”.`)
				setWarn(false)
			} catch {
				setNotice('That JSON file is not a SheetBake recipe.')
				setWarn(true)
			}
		})

		event.target.value = ''
	}

	const addRun = () => {
		const record: RunRecord = {
			id: `${Date.now()}`,
			file: fileName || 'Unnamed file',
			date: new Date().toISOString(),
			input: processed.length,
			ready: counts.ready,
			issues: counts.error + counts.excluded + counts.duplicate,
			profile,
		}

		setHistory(prev => [record, ...prev].slice(0, 100))
	}

	const exportData = (
		kind: 'shopify' | 'woocommerce' | 'changed' | 'errors' | 'report',
	) => {
		if (!rawRows.length) {
			setNotice('Load a CSV file first.')
			setWarn(true)
			return
		}

		const clean = processed.filter(row => row.status === 'ready')
		const selected =
			kind === 'changed'
				? clean.filter(row => row.changed)
				: kind === 'errors'
					? processed.filter(row => row.status !== 'ready')
					: clean

		let content = ''
		let name = 'sheetbake-export.csv'

		if (kind === 'errors') {
			content = makeCsv(
				['SKU', 'Title', 'Price', 'Qty', 'Reason'],
				selected.map(row => [
					row.sku,
					row.title,
					row.cost,
					row.qty,
					row.reason,
				]),
				delimiter,
			)
			name = 'errors.csv'
		} else if (kind === 'report') {
			content = makeCsv(
				['SKU', 'Title', 'Old price', 'New price', 'Status'],
				clean.map(row => [
					row.sku,
					row.title,
					row.cost.toFixed(2),
					row.price.toFixed(2),
					row.changed ? 'Changed' : 'Unchanged',
				]),
				delimiter,
			)
			name = 'price-changes.csv'
		} else {
			const headings =
				kind === 'woocommerce'
					? ['SKU', 'Name', 'Regular price', 'Stock quantity']
					: ['Variant SKU', 'Title', 'Variant Price', 'Variant Inventory Qty']

			content = makeCsv(
				kind === 'changed'
					? headings
					: profile === 'Custom CSV'
						? customHeaders
						: headings,
				selected.map(row => [
					row.sku,
					row.title,
					row.price.toFixed(2),
					row.qty,
				]),
				delimiter,
			)

			name =
				kind === 'changed'
					? 'changed-rows.csv'
					: kind === 'woocommerce'
						? 'woocommerce-import.csv'
						: profile === 'Custom CSV'
							? 'custom-import.csv'
							: 'shopify-import.csv'
		}

		downloadFile(name, content)
		addRun()
		setNotice(
			`Downloaded ${name}. ${kind === 'errors' ? selected.length : selected.length} rows included.`,
		)
		setWarn(false)
		setExportMenu(false)
	}

	const compareFile = (event: ChangeEvent<HTMLInputElement>) => {
		const file = event.target.files?.[0]
		if (!file) return

		void file.text().then(text => {
			const old = parseCsv(text)
			const oldSkip = firstDataRow(old)
			const oldCols = guessCols(old[oldSkip] ?? [])
			const oldMap = new Map<string, number>()

			for (const row of old.slice(oldSkip + 1)) {
				const sku = (row[oldCols[0]] ?? '').trim()
				if (sku) oldMap.set(sku, num(row[oldCols[2]]))
			}

			const currentMap = new Map(
				processed
					.filter(row => row.sku && row.status === 'ready')
					.map(row => [row.sku, row.cost]),
			)

			let raised = 0

			for (const [sku, price] of currentMap) {
				const previous = oldMap.get(sku)
				if (previous && price > previous * 1.1) raised++
			}

			setDiffSummary({
				added: [...currentMap.keys()].filter(sku => !oldMap.has(sku)).length,
				removed: [...oldMap.keys()].filter(sku => !currentMap.has(sku)).length,
				raised,
				oldFile: file.name,
			})
			setNotice(`Compared ${file.name} with the current file.`)
			setWarn(false)
		})

		event.target.value = ''
	}

	const clearLocal = () => {
		try {
			Object.values(KEYS).forEach(key => localStorage.removeItem(key))
			localStorage.removeItem('sb-recipes')
		} catch {}

		setRecipes([])
		setHistory([])
		setRawRows([])
		setFileName('')
		setRules(DEFAULT_RULES)
		setPipeline(DEFAULT_STEPS)
		setSkip(0)
		setCols([0, 1, 2, 3])
		setProfile('Shopify')
		setLocalOnly(true)
		setDelimiter(',')
		setEncoding('UTF-8')
		setCustomHeaders(['SKU', 'Title', 'Price', 'Quantity'])
		setSettingsMsg('Local recipes, history and draft cleared.')
	}

	const setSelectedProfile = (value: string) => {
		setProfile(value)

		if (value === 'WooCommerce') setStoreType('WooCommerce')
		else if (value === 'Shopify') setStoreType('Shopify')
		else setStoreType('Custom CSV')
	}

	const filePicker = () => (
		<input
			className='hidden'
			type='file'
			accept='.csv,.tsv,.txt,text/csv'
			onChange={upload}
		/>
	)

	const smallButton =
		'inline-flex min-h-9 items-center justify-center rounded-lg border border-bd bg-bg px-3 text-sm font-medium text-tx transition hover:bg-bg2'
	const card = 'rounded-xl border border-bd bg-bg'

	const filters: {
		id: typeof filter
		label: string
		count: number
	}[] = [
		{ id: 'all', label: 'All rows', count: processed.length },
		{ id: 'changed', label: 'Changed', count: counts.changed },
		{ id: 'error', label: 'Errors', count: counts.error },
		{ id: 'excluded', label: 'Excluded', count: counts.excluded },
		{ id: 'duplicate', label: 'Duplicates', count: counts.duplicate },
	]

	return (
		<div
			data-theme-scope='app'
			data-theme='light'
			className='app-theme min-h-screen bg-bg text-tx'
			onDragOver={event => {
				event.preventDefault()
				setDragging(true)
			}}
			onDragLeave={event => {
				if (!event.relatedTarget) setDragging(false)
			}}
			onDrop={onDrop}
		>
			<aside
				className='fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-bd bg-bg lg:flex'
				aria-label='App navigation'
			>
				<div className='flex h-[68px] items-center border-b border-bd px-5'>
					<Link
						href='/'
						className='flex items-center gap-2.5 font-bold tracking-tight'
					>
						<span className='inline-flex size-8 items-center justify-center rounded-lg bg-tx text-xs text-bg'>
							SB
						</span>
						<span>SheetBake</span>
					</Link>
				</div>

				<div className='flex-1 overflow-y-auto px-3 py-5'>
					{(['WORKSPACE', 'LIBRARY', 'ACCOUNT'] as const).map(section => (
						<div key={section} className='mb-6'>
							<p className='mb-2 px-3 text-[10px] font-bold tracking-[0.16em] text-mut'>
								{section}
							</p>

							{NAV.filter(item => item.section === section).map(item => (
								<button
									key={item.id}
									type='button'
									onClick={() => setScreen(item.id)}
									className={`flex min-h-10 w-full items-center gap-3 rounded-lg px-3 text-left text-sm font-medium transition ${
										screen === item.id
											? 'bg-bg2 text-tx shadow-sm'
											: 'text-mut hover:bg-bg2 hover:text-tx'
									}`}
								>
									<span
										className='inline-flex w-5 justify-center text-base'
										aria-hidden='true'
									>
										{item.icon}
									</span>
									{item.label}
									{item.id === 'connections' && (
										<span className='ml-auto rounded-full bg-bg2 px-2 py-0.5 text-[10px] text-mut'>
											Pro
										</span>
									)}
								</button>
							))}
						</div>
					))}
				</div>

				<div className='border-t border-bd p-4'>
					<div className='rounded-xl bg-bg2 p-3'>
						<div className='flex items-center justify-between text-xs font-semibold'>
							<span>Free plan</span>
							<span className='text-mut'>0 / 100 rows</span>
						</div>
						<div className='mt-2 h-1.5 overflow-hidden rounded-full bg-bd'>
							<div className='h-full w-[12%] rounded-full bg-ac' />
						</div>
						<button
							type='button'
							onClick={() => setScreen('settings')}
							className='mt-3 text-xs font-semibold text-okt hover:underline'
						>
							Explore plans →
						</button>
					</div>
				</div>
			</aside>

			<div className='sticky top-0 z-20 border-b border-bd bg-bg/95 backdrop-blur lg:hidden'>
				<div className='flex h-14 items-center justify-between px-4'>
					<Link href='/' className='flex items-center gap-2 font-bold'>
						<span className='inline-flex size-7 items-center justify-center rounded-md bg-tx text-[10px] text-bg'>
							SB
						</span>
						SheetBake
					</Link>
					<ThemeToggle />
				</div>

				<div className='flex gap-1 overflow-x-auto px-3 pb-2'>
					{NAV.map(item => (
						<button
							key={item.id}
							type='button'
							onClick={() => setScreen(item.id)}
							className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-medium ${
								screen === item.id ? 'bg-tx text-bg' : 'bg-bg2 text-mut'
							}`}
						>
							{item.label}
						</button>
					))}
				</div>
			</div>

			<div className='min-h-screen lg:pl-64'>
				<header className='hidden h-[68px] items-center justify-between border-b border-bd px-7 lg:flex'>
					<div className='truncate text-sm text-mut'>
						{fileName ? (
							<>
								<span className='text-tx'>{fileName}</span>
								<span className='mx-2'>·</span>
								{processed.length.toLocaleString()} rows
							</>
						) : (
							'Local workspace · files stay in your browser'
						)}
					</div>

					<div className='flex items-center gap-2'>
						<button
							type='button'
							onClick={() => loadText(SAMPLE, 'acme_wholesale_q4.csv')}
							className={smallButton}
						>
							Use sample
						</button>
						<label className='btn min-h-9 cursor-pointer px-4 text-sm'>
							Upload CSV
							{filePicker()}
						</label>
						<ThemeToggle />
					</div>
				</header>

				<main className='mx-auto max-w-[1500px] p-4 sm:p-6 lg:p-8'>
					<div className='mb-6 flex flex-wrap items-end justify-between gap-4'>
						<div>
							<p className='mb-1 text-xs font-semibold uppercase tracking-[0.14em] text-okt'>
								SheetBake app
							</p>
							<h1 className='text-2xl font-bold tracking-tight sm:text-3xl'>
								{SCREEN_TITLE[screen].title}
							</h1>
							<p className='mt-1.5 max-w-2xl text-sm text-mut'>
								{SCREEN_TITLE[screen].subtitle}
							</p>
						</div>

						{screen === 'workspace' && (
							<div className='flex gap-2'>
								<IconButton
									label='Undo (Ctrl+Z)'
									onClick={undo}
									disabled={!undoCount}
								>
									↶
								</IconButton>
								<IconButton
									label='Redo (Ctrl+Shift+Z)'
									onClick={redo}
									disabled={!redoCount}
								>
									↷
								</IconButton>
								<button
									type='button'
									onClick={() => saveRecipe()}
									className={smallButton}
								>
									Save recipe
								</button>
								<button
									type='button'
									onClick={() =>
										exportData(
											profile === 'WooCommerce' ? 'woocommerce' : 'shopify',
										)
									}
									className='btn min-h-9 px-4 text-sm'
								>
									Export CSV ↓
								</button>
							</div>
						)}
					</div>

					{notice && (
						<div
							role='status'
							className={`mb-5 rounded-lg border px-3.5 py-2.5 text-sm ${
								warn
									? 'border-amber-300 bg-amber-50 text-amber-800'
									: 'border-green-200 bg-green-50 text-green-800'
							}`}
						>
							{notice}
						</div>
					)}

					{screen === 'workspace' && (
						<div className='grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_330px]'>
							<section className='min-w-0 space-y-5'>
								<div className={`${card} p-4 sm:p-5`}>
									<div className='mb-5 flex items-center justify-between gap-3'>
										<div>
											<h2 className='font-semibold'>Your 3-step workspace</h2>
											<p className='mt-1 text-xs text-mut'>
												Changes are calculated locally and update the preview
												instantly.
											</p>
										</div>
										<span className='rounded-full border border-bd px-2.5 py-1 text-[11px] text-mut'>
											Autosaved locally
										</span>
									</div>

									<div className='grid gap-3 md:grid-cols-3'>
										{[
											['01', 'Add file', fileName || 'Choose a supplier CSV'],
											[
												'02',
												'Set the recipe',
												`${pipeline.filter(step => step.enabled).length} active rules`,
											],
											[
												'03',
												'Review & export',
												`${counts.ready} clean rows ready`,
											],
										].map(([number, title, text], index) => (
											<div
												key={number}
												className={`flex items-center gap-3 rounded-lg border p-3 ${
													index === (rawRows.length ? 1 : 0)
														? 'border-ac/40 bg-green-50/50'
														: 'border-bd bg-bg'
												}`}
											>
												<span
													className={`flex size-8 shrink-0 items-center justify-center rounded-full font-mono text-xs font-bold ${
														index === 2 && counts.ready
															? 'bg-ac text-white'
															: 'bg-bg2 text-mut'
													}`}
												>
													{number}
												</span>
												<div className='min-w-0'>
													<b className='block text-sm'>{title}</b>
													<span className='block truncate text-xs text-mut'>
														{text}
													</span>
												</div>
											</div>
										))}
									</div>
								</div>

								{!rawRows.length && (
									<label
										className={`flex min-h-40 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-5 text-center transition ${
											dragging
												? 'border-ac bg-green-50'
												: 'border-bd bg-bg2 hover:border-mut'
										}`}
									>
										<span className='mb-2 text-2xl text-mut'>↑</span>
										<b className='text-sm'>Drop your supplier CSV here</b>
										<span className='mt-1 text-xs text-mut'>
											or click to choose a .csv or .tsv file · processed on this
											device
										</span>
										<span className='btn mt-4 min-h-9 px-4 text-sm'>
											Choose file
											{filePicker()}
										</span>
									</label>
								)}

								<div className={`${card} overflow-hidden`}>
									<div className='flex flex-wrap items-center justify-between gap-3 border-b border-bd px-4 py-3.5'>
										<div>
											<h2 className='text-sm font-semibold'>Live preview</h2>
											<p className='mt-0.5 text-xs text-mut'>
												{fileName || 'Load a CSV to see your rows'}
												{rawRows.length
													? ` · ${processed.length.toLocaleString()} rows`
													: ''}
											</p>
										</div>
										<div className='flex gap-1 rounded-lg bg-bg2 p-1'>
											<span className='rounded-md bg-bg px-2.5 py-1 text-xs font-semibold shadow-sm'>
												Before → After
											</span>
											<span className='px-2 py-1 text-xs text-mut'>
												Local preview
											</span>
										</div>
									</div>

									<div className='grid grid-cols-2 gap-px border-b border-bd bg-bd sm:grid-cols-4'>
										{[
											[processed.length, 'Rows found'],
											[counts.ready, 'Ready to export'],
											[counts.changed, 'Prices changed'],
											[
												counts.error + counts.excluded + counts.duplicate,
												'Quarantined',
											],
										].map(([value, label], index) => (
											<div key={label} className='bg-bg px-4 py-3'>
												<b
													className={`block font-mono text-xl ${
														index === 1 ? 'text-okt' : ''
													}`}
												>
													{Number(value).toLocaleString()}
												</b>
												<span className='text-xs text-mut'>{label}</span>
											</div>
										))}
									</div>

									<div className='flex gap-1 overflow-x-auto border-b border-bd px-3 pt-2'>
										{filters.map(item => (
											<button
												key={item.id}
												type='button'
												onClick={() => {
													setFilter(item.id)
													setScrollTop(0)
												}}
												className={`mb-[-1px] flex shrink-0 items-center gap-1.5 border-b-2 px-2.5 py-2 text-xs font-medium ${
													filter === item.id
														? 'border-tx text-tx'
														: 'border-transparent text-mut hover:text-tx'
												}`}
											>
												{item.label}
												<span className='rounded-full bg-bg2 px-1.5 py-0.5 text-[10px]'>
													{item.count}
												</span>
											</button>
										))}
									</div>

									<div
										className='h-[520px] overflow-auto'
										onScroll={event =>
											setScrollTop(event.currentTarget.scrollTop)
										}
									>
										<table className='w-full min-w-[760px] border-collapse text-left text-xs'>
											<thead className='sticky top-0 z-10 bg-bg2 text-mut'>
												<tr>
													<th className='sticky left-0 z-20 w-36 bg-bg2 px-3 py-3 font-medium'>
														SKU
													</th>
													<th className='sticky left-36 z-20 w-56 bg-bg2 px-3 py-3 font-medium'>
														Product
													</th>
													<th className='px-3 py-3 font-medium'>
														Supplier price
													</th>
													<th className='px-3 py-3 font-medium'>
														Result price
													</th>
													<th className='px-3 py-3 font-medium'>Qty</th>
													<th className='px-3 py-3 font-medium'>Status</th>
												</tr>
											</thead>
											<tbody>
												{windowStart > 0 && (
													<tr aria-hidden='true'>
														<td
															colSpan={6}
															style={{ height: windowStart * rowHeight }}
														/>
													</tr>
												)}

												{visibleRows.map(row => (
													<tr
														key={`${row.index}-${row.sku}`}
														className='h-[45px] border-t border-bd hover:bg-bg2/60'
													>
														<td className='sticky left-0 z-[1] bg-bg px-3 font-mono'>
															{row.sku || (
																<span className='text-warn'>empty</span>
															)}
														</td>
														<td
															className='sticky left-36 z-[1] max-w-56 truncate bg-bg px-3'
															title={row.title}
														>
															{row.title || '—'}
														</td>
														<td className='px-3 text-mut'>
															{row.cost.toFixed(2)}
														</td>
														<td className='px-3'>
															{row.status === 'ready' && row.changed ? (
																<span className='flex items-center gap-1.5'>
																	<s className='text-mut'>
																		{row.cost.toFixed(2)}
																	</s>
																	<span className='text-mut'>→</span>
																	<b className='text-okt'>
																		{fmtMoney(row.price)}
																	</b>
																</span>
															) : row.status === 'ready' ? (
																fmtMoney(row.price)
															) : (
																'—'
															)}
														</td>
														<td className='px-3'>{row.qty}</td>
														<td className='px-3'>
															<span
																className={`rounded-full px-2 py-1 text-[10px] font-semibold ${
																	row.status === 'ready'
																		? 'bg-green-50 text-green-700'
																		: row.status === 'error'
																			? 'bg-red-50 text-red-700'
																			: 'bg-amber-50 text-amber-800'
																}`}
															>
																{row.status === 'ready' ? 'Ready' : row.reason}
															</span>
														</td>
													</tr>
												))}

												{windowEnd < filteredRows.length && (
													<tr aria-hidden='true'>
														<td
															colSpan={6}
															style={{
																height:
																	(filteredRows.length - windowEnd) * rowHeight,
															}}
														/>
													</tr>
												)}

												{!filteredRows.length && (
													<tr>
														<td
															colSpan={6}
															className='px-4 py-12 text-center text-sm text-mut'
														>
															{rawRows.length
																? 'No rows in this filter.'
																: 'Upload a CSV or use the sample file to start.'}
														</td>
													</tr>
												)}
											</tbody>
										</table>
									</div>

									<div className='flex flex-wrap items-center justify-between gap-3 border-t border-bd px-4 py-3 text-xs text-mut'>
										<span>
											Showing{' '}
											{filteredRows.length
												? `${windowStart + 1}–${windowEnd}`
												: 0}{' '}
											of {filteredRows.length.toLocaleString()} filtered rows ·
											virtual preview
										</span>
										<div className='relative'>
											<button
												type='button'
												onClick={() => setExportMenu(value => !value)}
												className='btn min-h-9 px-3 text-xs'
											>
												Export options⌄
											</button>
											{exportMenu && (
												<div className='absolute bottom-11 right-0 z-30 w-56 rounded-xl border border-bd bg-bg p-1.5 shadow-xl'>
													{[
														['shopify', 'Shopify CSV'],
														['woocommerce', 'WooCommerce CSV'],
														['changed', 'Changed rows only'],
														['errors', 'Errors to errors.csv'],
														['report', 'Price change report'],
													].map(([key, label]) => (
														<button
															key={key}
															type='button'
															onClick={() =>
																exportData(
																	key as
																		| 'shopify'
																		| 'woocommerce'
																		| 'changed'
																		| 'errors'
																		| 'report',
																)
															}
															className='block w-full rounded-lg px-3 py-2 text-left text-xs hover:bg-bg2'
														>
															{label}
														</button>
													))}
												</div>
											)}
										</div>
									</div>
								</div>

								<div className={`${card} p-4`}>
									<div className='flex flex-wrap items-start justify-between gap-3'>
										<div>
											<h2 className='text-sm font-semibold'>
												Preflight checks
											</h2>
											<p className='mt-1 text-xs text-mut'>
												Quick checks before you download.
											</p>
										</div>
										<span className='rounded-full bg-green-50 px-2.5 py-1 text-[11px] font-semibold text-green-700'>
											{rawRows.length ? 'Review complete' : 'Waiting for file'}
										</span>
									</div>

									<div className='mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-4'>
										{[
											[
												'SKU values',
												rawRows.length
													? counts.error === 0
														? 'No empty SKU'
														: `${counts.error} rows need review`
													: 'Upload a file',
											],
											[
												'Negative markup',
												Number(rules.markup) >= 0
													? 'No negative markup'
													: 'Review margin',
											],
											['Encoding', encoding],
											[
												'Required columns',
												header.length >= 4 ? 'Mapped' : 'Check mapping',
											],
										].map(([label, value]) => (
											<div
												key={label}
												className='rounded-lg border border-bd p-3'
											>
												<span className='block text-[11px] text-mut'>
													{label}
												</span>
												<b className='mt-1 block text-xs'>{value}</b>
											</div>
										))}
									</div>

									{counts.error + counts.excluded + counts.duplicate > 0 && (
										<button
											type='button'
											onClick={() => exportData('errors')}
											className='mt-4 text-xs font-semibold text-okt hover:underline'
										>
											Download quarantined rows as errors.csv →
										</button>
									)}
								</div>

								<div
									className={`${card} flex flex-wrap items-center justify-between gap-3 p-4`}
								>
									<div>
										<b className='text-sm'>
											Compare with an earlier price list
										</b>
										<p className='mt-1 text-xs text-mut'>
											Choose a previous CSV to see what was added, removed or
											raised by over 10%.
										</p>
										{diffSummary && (
											<p className='mt-2 text-xs font-medium text-tx'>
												Compared with {diffSummary.oldFile}: +
												{diffSummary.added} new SKU · −{diffSummary.removed}{' '}
												removed · {diffSummary.raised} prices up over 10%
											</p>
										)}
									</div>
									<label className={smallButton}>
										Compare CSV
										<input
											className='hidden'
											type='file'
											accept='.csv,.tsv,.txt'
											onChange={compareFile}
										/>
									</label>
								</div>
							</section>

							<aside className='space-y-5'>
								<div className={`${card} p-4`}>
									<div className='flex items-start justify-between gap-2'>
										<div>
											<h2 className='text-sm font-semibold'>Recipe pipeline</h2>
											<p className='mt-1 text-xs text-mut'>
												Move steps or switch one off to preview the result.
											</p>
										</div>
										<span className='rounded-full bg-bg2 px-2 py-1 text-[10px] text-mut'>
											3-step flow
										</span>
									</div>

									<div className='mt-4 space-y-2'>
										{pipeline.map((step, index) => (
											<div
												key={step.id}
												className='rounded-lg border border-bd p-3'
											>
												<div className='flex items-center gap-2'>
													<span className='flex size-6 shrink-0 items-center justify-center rounded-full bg-bg2 font-mono text-[10px]'>
														{index + 1}
													</span>
													<b className='min-w-0 flex-1 text-xs'>
														{STEP_COPY[step.id].title}
													</b>
													<IconButton
														label={`Move ${STEP_COPY[step.id].title} up`}
														onClick={() => moveStep(index, -1)}
														disabled={!index}
													>
														↑
													</IconButton>
													<IconButton
														label={`Move ${STEP_COPY[step.id].title} down`}
														onClick={() => moveStep(index, 1)}
														disabled={index === pipeline.length - 1}
													>
														↓
													</IconButton>
												</div>
												<p className='ml-8 mt-2 text-[11px] leading-4 text-mut'>
													{STEP_COPY[step.id].hint}
												</p>
												<label className='ml-8 mt-2 inline-flex cursor-pointer items-center gap-2 text-[11px] text-mut'>
													<input
														type='checkbox'
														checked={step.enabled}
														onChange={event =>
															updateStep(step.id, {
																enabled: event.target.checked,
															})
														}
														className='accent-btn'
													/>
													Active
												</label>
											</div>
										))}
									</div>
								</div>

								<div className={`${card} p-4`}>
									<div className='mb-3 flex items-center justify-between'>
										<h2 className='text-sm font-semibold'>Price formula</h2>
										<span className='font-mono text-[10px] text-mut'>
											IF / THEN
										</span>
									</div>
									<div className='rounded-lg bg-bg2 p-3 font-mono text-[11px] leading-5 text-mut'>
										cost × {rules.rate || '1'} × (1 + {rules.markup || '0'}%) +{' '}
										{rules.shipping || '0'} shipping
									</div>
									<p className='mt-3 text-[11px] text-mut'>
										If converted cost is below ${rules.ifUnder || '0'}, add{' '}
										{rules.ifMarkup || '0'}% extra markup.
									</p>

									<div className='mt-3 grid grid-cols-2 gap-2'>
										<label className='lbl'>
											Currency rate
											<input
												className='field'
												type='number'
												min='0'
												step='0.01'
												value={rules.rate}
												onChange={event => setRule('rate', event.target.value)}
											/>
										</label>
										<label className='lbl'>
											Markup %
											<input
												className='field'
												type='number'
												min='0'
												step='1'
												value={rules.markup}
												onChange={event =>
													setRule('markup', event.target.value)
												}
											/>
										</label>
										<label className='lbl'>
											Shipping
											<input
												className='field'
												type='number'
												step='0.01'
												value={rules.shipping}
												onChange={event =>
													setRule('shipping', event.target.value)
												}
											/>
										</label>
										<label className='lbl'>
											Round to
											<select
												className='field'
												value={rules.rounding}
												onChange={event =>
													setRule('rounding', event.target.value as Rounding)
												}
											>
												<option value='99'>.99</option>
												<option value='0'>Whole dollar</option>
												<option value='n'>2 decimals</option>
											</select>
										</label>
									</div>

									<div className='mt-3 grid grid-cols-2 gap-2'>
										<label className='lbl'>
											If cost below
											<input
												className='field'
												type='number'
												min='0'
												step='0.01'
												value={rules.ifUnder}
												onChange={event =>
													setRule('ifUnder', event.target.value)
												}
											/>
										</label>
										<label className='lbl'>
											Extra markup %
											<input
												className='field'
												type='number'
												min='0'
												value={rules.ifMarkup}
												onChange={event =>
													setRule('ifMarkup', event.target.value)
												}
											/>
										</label>
									</div>

									<div className='mt-4 border-t border-bd pt-4'>
										<p className='mb-2 text-xs font-semibold'>
											Clean and rename text
										</p>
										<label className='lbl'>
											Title pattern{' '}
											<span className='text-[10px] text-mut'>
												Use {'{title}'} and {'{sku}'}
											</span>
											<input
												className='field'
												value={rules.titlePattern}
												onChange={event =>
													setRule('titlePattern', event.target.value)
												}
											/>
										</label>

										<div className='mt-2 grid grid-cols-2 gap-2'>
											<label className='lbl'>
												Find
												<input
													className='field'
													value={rules.findText}
													onChange={event =>
														setRule('findText', event.target.value)
													}
													placeholder='Optional'
												/>
											</label>
											<label className='lbl'>
												Replace with
												<input
													className='field'
													value={rules.replaceText}
													onChange={event =>
														setRule('replaceText', event.target.value)
													}
													placeholder='Optional'
												/>
											</label>
										</div>
									</div>
								</div>

								<div className={`${card} p-4`}>
									<label className='lbl'>
										Map columns
										<select
											className='field'
											value={profile}
											onChange={event => setSelectedProfile(event.target.value)}
										>
											<option>Shopify</option>
											<option>WooCommerce</option>
											<option>Custom CSV</option>
										</select>
									</label>

									<div className='mt-3 grid grid-cols-2 gap-2'>
										{['SKU', 'Title', 'Cost', 'Quantity'].map(
											(label, index) => (
												<label key={label} className='lbl'>
													{label}
													<select
														className='field'
														value={cols[index]}
														onChange={event =>
															changeColumn(index, Number(event.target.value))
														}
													>
														{header.map((column, columnIndex) => (
															<option
																key={`${column}-${columnIndex}`}
																value={columnIndex}
															>
																{column || `Column ${columnIndex + 1}`}
															</option>
														))}
													</select>
												</label>
											),
										)}
									</div>

									{!header.length && (
										<p className='mt-2 text-[11px] text-mut'>
											Upload a file to map its columns.
										</p>
									)}
								</div>

								<div className={`${card} p-4`}>
									<label className='lbl'>
										Recipe name
										<input
											className='field'
											value={recipeName}
											onChange={event => setRecipeName(event.target.value)}
										/>
									</label>
									<button
										type='button'
										className='btn mt-3 min-h-9 w-full text-xs'
										onClick={() => saveRecipe()}
									>
										Save current recipe
									</button>
									<p className='mt-2 text-center text-[10px] text-mut'>
										Draft autosaves in this browser · Ctrl+Z to undo
									</p>
								</div>
							</aside>
						</div>
					)}

					{screen === 'recipes' && (
						<section className='space-y-5'>
							<div
								className={`${card} flex flex-wrap items-center justify-between gap-3 p-4`}
							>
								<div>
									<b className='text-sm'>Your recipes</b>
									<p className='mt-1 text-xs text-mut'>
										Saved in local browser storage. JSON files can move a recipe
										to another device.
									</p>
								</div>
								<div className='flex gap-2'>
									<label className={smallButton}>
										Import JSON
										<input
											className='hidden'
											type='file'
											accept='.json,application/json'
											onChange={importRecipe}
										/>
									</label>
									<button
										type='button'
										onClick={() => saveRecipe()}
										className='btn min-h-9 px-3 text-xs'
									>
										Save current
									</button>
								</div>
							</div>

							{recipes.length ? (
								<div className='grid gap-3 md:grid-cols-2 xl:grid-cols-3'>
									{recipes.map(recipe => (
										<article key={recipe.id} className={`${card} p-4`}>
											<div className='flex items-start justify-between gap-2'>
												<div>
													<h2 className='font-semibold'>{recipe.name}</h2>
													<p className='mt-1 text-xs text-mut'>
														Last run {dateLabel(recipe.lastRun)}
													</p>
												</div>
												<span className='rounded-full bg-green-50 px-2 py-1 text-[10px] text-green-700'>
													{recipe.tags[0] || 'Recipe'}
												</span>
											</div>

											<div className='mt-4 flex flex-wrap gap-1.5'>
												{recipe.tags.map(tag => (
													<span
														key={tag}
														className='rounded-full border border-bd px-2 py-1 text-[10px] text-mut'
													>
														#{tag}
													</span>
												))}
											</div>

											<p className='mt-4 text-xs text-mut'>
												Rate {recipe.rules.rate} · Markup {recipe.rules.markup}%
												· {recipe.steps.filter(step => step.enabled).length}{' '}
												active rules
											</p>

											<div className='mt-4 flex gap-2'>
												<button
													type='button'
													onClick={() => applyRecipe(recipe)}
													className='btn min-h-9 flex-1 text-xs'
												>
													Use recipe
												</button>
												<button
													type='button'
													onClick={() => exportRecipe(recipe)}
													className={smallButton}
												>
													Export
												</button>
												<IconButton
													label='Duplicate recipe'
													onClick={() =>
														setRecipes(prev => [
															{
																...recipe,
																id: `${Date.now()}`,
																name: `${recipe.name} copy`,
															},
															...prev,
														])
													}
												>
													⧉
												</IconButton>
												<IconButton
													label='Delete recipe'
													onClick={() =>
														setRecipes(prev =>
															prev.filter(item => item.id !== recipe.id),
														)
													}
												>
													×
												</IconButton>
											</div>
										</article>
									))}
								</div>
							) : (
								<div className={`${card} px-6 py-14 text-center`}>
									<span className='text-3xl text-mut'>↻</span>
									<h2 className='mt-3 font-semibold'>No saved recipes yet</h2>
									<p className='mt-1 text-sm text-mut'>
										Set up a supplier file in Workspace, then save the rules
										here.
									</p>
									<button
										type='button'
										onClick={() => setScreen('workspace')}
										className='btn mt-4 min-h-9 text-xs'
									>
										Open workspace
									</button>
								</div>
							)}
						</section>
					)}

					{screen === 'stores' && (
						<div className='grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px]'>
							<section className={`${card} p-5`}>
								<div className='flex flex-wrap items-start justify-between gap-3'>
									<div>
										<h2 className='font-semibold'>Export profile</h2>
										<p className='mt-1 text-xs text-mut'>
											Choose a common format or configure your own CSV export.
										</p>
									</div>
									<span className='rounded-full bg-bg2 px-2.5 py-1 text-[10px] text-mut'>
										Saved locally
									</span>
								</div>

								<div className='mt-5 grid gap-3 sm:grid-cols-3'>
									{[
										[
											'Shopify',
											'Variant SKU · Title · Variant Price · Inventory',
										],
										[
											'WooCommerce',
											'SKU · Name · Regular price · Stock quantity',
										],
										['Custom CSV', 'Choose your own separator and headers'],
									].map(([name, description]) => (
										<button
											key={name}
											type='button'
											onClick={() => setSelectedProfile(name)}
											className={`rounded-xl border p-4 text-left transition ${
												profile === name
													? 'border-ac bg-green-50/40 ring-1 ring-ac/30'
													: 'border-bd hover:bg-bg2'
											}`}
										>
											<span className='flex items-center justify-between'>
												<b className='text-sm'>{name}</b>
												<span
													className={`size-2 rounded-full ${
														profile === name ? 'bg-ac' : 'bg-bd'
													}`}
												/>
											</span>
											<span className='mt-2 block text-xs leading-5 text-mut'>
												{description}
											</span>
										</button>
									))}
								</div>

								<div className='mt-6 grid gap-4 border-t border-bd pt-5 sm:grid-cols-2'>
									<label className='lbl'>
										Profile name
										<input
											className='field'
											value={storeName}
											onChange={event => setStoreName(event.target.value)}
										/>
									</label>
									<label className='lbl'>
										Destination type
										<select
											className='field'
											value={storeType}
											onChange={event => setStoreType(event.target.value)}
										>
											<option>Shopify</option>
											<option>WooCommerce</option>
											<option>Custom CSV</option>
											<option>Wholesale</option>
											<option>Marketplace</option>
										</select>
									</label>
									<label className='lbl'>
										Column separator
										<select
											className='field'
											value={delimiter}
											onChange={event => setDelimiter(event.target.value)}
										>
											<option value=','>Comma (,)</option>
											<option value=';'>Semicolon (;)</option>
											<option value={String.fromCharCode(9)}>Tab</option>
										</select>
									</label>
									<label className='lbl'>
										Encoding
										<select
											className='field'
											value={encoding}
											onChange={event => setEncoding(event.target.value)}
										>
											<option>UTF-8</option>
											<option>UTF-8 with BOM</option>
										</select>
									</label>
								</div>

								{profile === 'Custom CSV' && (
									<div className='mt-5 grid gap-3 border-t border-bd pt-5 sm:grid-cols-2'>
										{customHeaders.map((value, index) => (
											<label key={index} className='lbl'>
												Custom column {index + 1}
												<input
													className='field'
													value={value}
													onChange={event =>
														setCustomHeaders(prev =>
															prev.map((header, itemIndex) =>
																itemIndex === index
																	? event.target.value
																	: header,
															),
														)
													}
												/>
											</label>
										))}
									</div>
								)}

								<div className='mt-5 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-bg2 p-3'>
									<span className='text-xs text-mut'>
										Exports are created in your browser and never sent to a
										server.
									</span>
									<button
										type='button'
										onClick={() => {
											setNotice(`${storeName} profile saved locally.`)
											setWarn(false)
										}}
										className='btn min-h-9 text-xs'
									>
										Save profile
									</button>
								</div>
							</section>

							<aside className={`${card} p-5`}>
								<h2 className='font-semibold'>Preview columns</h2>
								<p className='mt-1 text-xs text-mut'>
									Headers that will be included in the CSV.
								</p>
								<div className='mt-4 overflow-hidden rounded-lg border border-bd'>
									<div className='grid grid-cols-2 bg-bg2 px-3 py-2 text-[10px] font-semibold uppercase tracking-wide text-mut'>
										<span>Column</span>
										<span>Source</span>
									</div>
									{(profile === 'WooCommerce'
										? [
												['SKU', 'Mapped SKU'],
												['Name', 'Mapped title'],
												['Regular price', 'Calculated'],
												['Stock quantity', 'Mapped quantity'],
											]
										: [
												['Variant SKU', 'Mapped SKU'],
												['Title', 'Mapped title'],
												['Variant Price', 'Calculated'],
												['Variant Inventory Qty', 'Mapped quantity'],
											]
									).map(([name, source]) => (
										<div
											key={name}
											className='grid grid-cols-2 border-t border-bd px-3 py-2.5 text-xs'
										>
											<span>{name}</span>
											<span className='text-mut'>{source}</span>
										</div>
									))}
								</div>
								<button
									type='button'
									onClick={() =>
										exportData(
											profile === 'WooCommerce' ? 'woocommerce' : 'shopify',
										)
									}
									className='btn mt-4 min-h-9 w-full text-xs'
								>
									Download sample export
								</button>
								<p className='mt-3 text-[11px] leading-4 text-mut'>
									Store profiles are local settings in this frontend demo. Store
									account connections require a backend.
								</p>
							</aside>
						</div>
					)}

					{screen === 'history' && (
						<section className='space-y-5'>
							<div
								className={`${card} flex flex-wrap items-center justify-between gap-4 p-5`}
							>
								<div>
									<h2 className='font-semibold'>Compare a new file</h2>
									<p className='mt-1 text-xs text-mut'>
										Compare current SKUs and supplier prices to a previous CSV.
										Files are parsed locally.
									</p>
								</div>
								<label className={smallButton}>
									Choose previous CSV
									<input
										className='hidden'
										type='file'
										accept='.csv,.tsv,.txt'
										onChange={compareFile}
									/>
								</label>

								{diffSummary && (
									<div className='grid w-full grid-cols-3 gap-2 border-t border-bd pt-4 sm:grid-cols-4'>
										<div>
											<b className='text-xl text-okt'>+{diffSummary.added}</b>
											<span className='block text-xs text-mut'>new SKUs</span>
										</div>
										<div>
											<b className='text-xl'>−{diffSummary.removed}</b>
											<span className='block text-xs text-mut'>
												removed SKUs
											</span>
										</div>
										<div>
											<b className='text-xl'>{diffSummary.raised}</b>
											<span className='block text-xs text-mut'>
												price up over 10%
											</span>
										</div>
										<div className='col-span-3 text-xs text-mut sm:col-span-1'>
											Compared with {diffSummary.oldFile}
										</div>
									</div>
								)}
							</div>

							<div className={`${card} overflow-hidden`}>
								<div className='flex items-center justify-between border-b border-bd px-4 py-3'>
									<div>
										<h2 className='text-sm font-semibold'>Recent exports</h2>
										<p className='mt-1 text-xs text-mut'>
											Only metadata and row counts are stored. CSV contents are
											not saved.
										</p>
									</div>
									<button
										type='button'
										onClick={() => setHistory([])}
										className='text-xs text-mut hover:text-tx'
									>
										Clear history
									</button>
								</div>

								{history.length ? (
									<div className='overflow-x-auto'>
										<table className='w-full min-w-[650px] text-left text-xs'>
											<thead className='bg-bg2 text-mut'>
												<tr>
													{[
														'File',
														'Date',
														'Rows in',
														'Ready',
														'Review',
														'Profile',
													].map(item => (
														<th key={item} className='px-4 py-3 font-medium'>
															{item}
														</th>
													))}
												</tr>
											</thead>
											<tbody>
												{history.map(run => (
													<tr key={run.id} className='border-t border-bd'>
														<td className='px-4 py-3 font-medium'>
															{run.file}
														</td>
														<td className='px-4 py-3 text-mut'>
															{dateLabel(run.date)}
														</td>
														<td className='px-4 py-3'>{run.input}</td>
														<td className='px-4 py-3 text-okt'>{run.ready}</td>
														<td className='px-4 py-3'>{run.issues}</td>
														<td className='px-4 py-3'>{run.profile}</td>
													</tr>
												))}
											</tbody>
										</table>
									</div>
								) : (
									<div className='px-5 py-12 text-center'>
										<p className='font-medium'>
											No exports in this browser yet
										</p>
										<p className='mt-1 text-xs text-mut'>
											Export a file from Workspace to add a local summary here.
										</p>
									</div>
								)}
							</div>
						</section>
					)}

					{screen === 'connections' && (
						<section className='space-y-5'>
							<div
								className={`${card} flex flex-wrap items-center justify-between gap-4 p-5`}
							>
								<div>
									<h2 className='font-semibold'>Privacy mode</h2>
									<p className='mt-1 max-w-2xl text-xs leading-5 text-mut'>
										Files are processed in this browser. Connecting inboxes,
										FTP, APIs or cloud sync requires secure server-side
										credentials and a backend.
									</p>
								</div>
								<label className='flex cursor-pointer items-center gap-2 rounded-lg border border-bd px-3 py-2 text-xs font-medium'>
									<input
										type='checkbox'
										checked={localOnly}
										onChange={event => setLocalOnly(event.target.checked)}
										className='accent-btn'
									/>
									Local only
								</label>
							</div>

							<div className='grid gap-3 md:grid-cols-2 xl:grid-cols-3'>
								{[
									[
										'Folder watch',
										'Automatically pick up new supplier files from a folder.',
									],
									[
										'Email inbox',
										'Collect price lists from a supplier mailbox.',
									],
									['FTP / SFTP', 'Fetch scheduled files from an FTP server.'],
									['Store API', 'Send finished CSV rows to a connected shop.'],
									[
										'Webhooks',
										'Trigger a recipe when an upstream system sends an event.',
									],
									[
										'Cloud sync',
										'Sync recipes between team members and devices.',
									],
								].map(([name, description]) => (
									<article key={name} className={`${card} p-4`}>
										<div className='flex items-center justify-between'>
											<b className='text-sm'>{name}</b>
											<span className='rounded-full bg-bg2 px-2 py-1 text-[10px] text-mut'>
												Not connected
											</span>
										</div>
										<p className='mt-2 min-h-10 text-xs leading-5 text-mut'>
											{description}
										</p>
										<button
											type='button'
											disabled
											className='mt-4 min-h-9 w-full cursor-not-allowed rounded-lg border border-bd px-3 text-xs font-medium text-mut opacity-60'
										>
											Requires backend setup
										</button>
									</article>
								))}
							</div>

							<p className='rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-900'>
								No credentials are requested or stored by this frontend. Add
								server-side secret storage and access controls before enabling
								any connection.
							</p>
						</section>
					)}

					{screen === 'settings' && (
						<div className='grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px]'>
							<section className={`${card} divide-y divide-bd`}>
								<div className='p-5'>
									<h2 className='font-semibold'>Workspace preferences</h2>
									<p className='mt-1 text-xs text-mut'>
										These settings are saved in this browser only.
									</p>
								</div>

								<div className='flex flex-wrap items-center justify-between gap-4 p-5'>
									<div>
										<b className='text-sm'>Local-first processing</b>
										<p className='mt-1 text-xs text-mut'>
											Supplier files stay on this device and are not uploaded.
										</p>
									</div>
									<label className='flex items-center gap-2 text-xs'>
										<input
											type='checkbox'
											checked={localOnly}
											onChange={event => setLocalOnly(event.target.checked)}
											className='accent-btn'
										/>
										On
									</label>
								</div>

								<div className='flex flex-wrap items-center justify-between gap-4 p-5'>
									<div>
										<b className='text-sm'>Saved data in this browser</b>
										<p className='mt-1 text-xs text-mut'>
											{recipes.length} recipes · {history.length} export
											summaries · current draft autosaved
										</p>
									</div>
									<button
										type='button'
										onClick={clearLocal}
										className='rounded-lg border border-red-200 px-3 py-2 text-xs font-medium text-red-700 hover:bg-red-50'
									>
										Clear local data
									</button>
								</div>

								{settingsMsg && (
									<div className='px-5 pb-4 text-xs text-okt'>
										{settingsMsg}
									</div>
								)}
							</section>

							<aside className={`${card} p-5`}>
								<p className='text-xs font-semibold uppercase tracking-wide text-okt'>
									Current plan
								</p>
								<h2 className='mt-2 text-2xl font-bold'>Free</h2>
								<p className='mt-1 text-xs text-mut'>
									No account or billing backend connected.
								</p>
								<div className='my-4 border-t border-bd' />
								<div className='space-y-2 text-xs'>
									<p>✓ Process files locally</p>
									<p>✓ Save recipes in this browser</p>
									<p>✓ Export CSV files</p>
									<p className='text-mut'>○ Team invites and roles</p>
									<p className='text-mut'>○ Billing and API keys</p>
								</div>
								<button
									type='button'
									disabled
									className='mt-5 min-h-10 w-full cursor-not-allowed rounded-lg bg-bg2 px-3 text-xs font-semibold text-mut'
								>
									Plan management needs backend
								</button>
								<p className='mt-3 text-[11px] leading-4 text-mut'>
									Team membership, billing and API key management must be
									connected to authenticated server endpoints before use.
								</p>
							</aside>
						</div>
					)}

					<footer className='mt-8 flex flex-wrap items-center justify-between gap-2 border-t border-bd pt-4 text-[11px] text-mut'>
						<span>SheetBake · Local-first CSV workspace</span>
						<span>Files stay in your browser</span>
					</footer>
				</main>
			</div>
		</div>
	)
}

export default function Converter() {
	return <ConverterApp />
}
