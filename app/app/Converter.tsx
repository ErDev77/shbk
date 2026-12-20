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
	toCsv,
	type DuplicateStrategy,
	type Rounding,
	type Row,
} from '@/lib/csv'
import { readLocalFile, type ReadResult } from '@/lib/local-file'
import BrandLogo from '../components/BrandLogo'
import ThemeToggle from '../components/ThemeToggle'

type Screen = 'workspace' | 'recipes' | 'stores' | 'history' | 'settings'
type StepId = 'clean' | 'price' | 'stock' | 'duplicates'
type Step = { id: StepId; enabled: boolean }
type Columns = [number, number, number, number]
type Rules = {
	rate: string
	markup: string
	lowCost: string
	lowMarkup: string
	shipping: string
	fee: string
	minimumMargin: string
	rounding: Rounding
	dropZero: boolean
	duplicateStrategy: DuplicateStrategy
	find: string
	replace: string
	titlePattern: string
}
type Snapshot = { columns: Columns; rules: Rules; steps: Step[] }
type RecipeVersion = { version: number; savedAt: string; snapshot: Snapshot }
type Recipe = { id: string; name: string; tags: string[]; versions: RecipeVersion[] }
type Profile = { name: string; target: string; delimiter: string; headers: string[] }
type Run = {
	id: string
	file: string
	date: string
	rows: number
	ready: number
	issues: number
	profile: string
}
type PreviewRow = {
	index: number
	sku: string
	title: string
	cost: number
	price: number
	qty: number
	status: 'ready' | 'error' | 'excluded' | 'duplicate'
	reason: string
	changed: boolean
}

const SAMPLE = `ACME WHOLESALE price list Q4
Item#,Description,Cost EUR,Qty
BR-2041,Brake pad set front,18.40,120
BR-2042,Brake pad set rear,16.10,0
FL-1100,Oil filter,4.25,340
FL-1100,Oil filter,4.25,340
SP-3307,"Spark plug, 4 pcs",9.80,85
WP-0912,Wiper blade 22in,"6,90",210
AF-5521,Air filter,11.20,64
CB-7710,Brake cleaner 500ml,5.60,0
BT-0033,Car battery 60Ah,71.50,18
LB-2201,Headlight bulb H7,3.90,400`

const STORAGE = {
	recipes: 'sb-local-recipes-v3',
	profiles: 'sb-local-profiles-v1',
	history: 'sb-local-runs-v1',
	draft: 'sb-local-draft-v2',
}

const DEFAULT_RULES: Rules = {
	rate: '1.08',
	markup: '35',
	lowCost: '0',
	lowMarkup: '0',
	shipping: '0',
	fee: '0',
	minimumMargin: '0',
	rounding: '99',
	dropZero: true,
	duplicateStrategy: 'first',
	find: '',
	replace: '',
	titlePattern: '{title}',
}

const DEFAULT_STEPS: Step[] = [
	{ id: 'clean', enabled: true },
	{ id: 'price', enabled: true },
	{ id: 'stock', enabled: true },
	{ id: 'duplicates', enabled: true },
]

const STEP_LABEL: Record<StepId, string> = {
	clean: 'Clean text',
	price: 'Calculate price',
	stock: 'Filter zero stock',
	duplicates: 'Resolve duplicate SKUs',
}

const DEFAULT_PROFILE: Profile = {
	name: 'Main store',
	target: 'Shopify',
	delimiter: ',',
	headers: ['Variant SKU', 'Title', 'Variant Price', 'Variant Inventory Qty'],
}

const NAV: { id: Screen; label: string; icon: string; group: string }[] = [
	{ id: 'workspace', label: 'Workspace', icon: '▦', group: 'WORK' },
	{ id: 'recipes', label: 'Recipes', icon: '↻', group: 'LIBRARY' },
	{ id: 'stores', label: 'Stores & templates', icon: '▤', group: 'LIBRARY' },
	{ id: 'history', label: 'History & diff', icon: '◷', group: 'LIBRARY' },
	{ id: 'settings', label: 'Local settings', icon: '⚙', group: 'DEVICE' },
]

function saveDownload(name: string, contents: string, type = 'text/csv;charset=utf-8') {
	const blob = new Blob(['\ufeff', contents], { type })
	const url = URL.createObjectURL(blob)
	const anchor = document.createElement('a')
	anchor.href = url
	anchor.download = name
	anchor.click()
	window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

function money(value: number) {
	return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value)
}

function dateText(value: string) {
	return new Date(value).toLocaleString()
}

function AppButton({
	children,
	onClick,
	className = '',
	disabled = false,
}: {
	children: ReactNode
	onClick?: () => void
	className?: string
	disabled?: boolean
}) {
	return (
		<button
			type='button'
			onClick={onClick}
			disabled={disabled}
			className={`inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-bd bg-bg px-3 text-sm font-medium text-tx transition hover:bg-bg2 disabled:cursor-not-allowed disabled:opacity-45 ${className}`}
		>
			{children}
		</button>
	)
}

function LocalWorkspace() {
	const params = useSearchParams()
	const fileRef = useRef<File | null>(null)
	const undoStack = useRef<Snapshot[]>([])
	const redoStack = useRef<Snapshot[]>([])
	const lastSnapshot = useRef('')
	const suppressUndo = useRef(false)

	const [screen, setScreen] = useState<Screen>('workspace')
	const [rows, setRows] = useState<Row[]>([])
	const [fileName, setFileName] = useState('')
	const [sheetNames, setSheetNames] = useState<string[]>([])
	const [sheetName, setSheetName] = useState('')
	const [encoding, setEncoding] = useState('auto')
	const [detectedEncoding, setDetectedEncoding] = useState('')
	const [detectedDelimiter, setDetectedDelimiter] = useState('')
	const [columns, setColumns] = useState<Columns>([0, 1, 2, 3])
	const [rules, setRules] = useState<Rules>(DEFAULT_RULES)
	const [steps, setSteps] = useState<Step[]>(DEFAULT_STEPS)
	const [recipes, setRecipes] = useState<Recipe[]>([])
	const [profiles, setProfiles] = useState<Profile[]>([DEFAULT_PROFILE])
	const [profile, setProfile] = useState<Profile>(DEFAULT_PROFILE)
	const [history, setHistory] = useState<Run[]>([])
	const [edits, setEdits] = useState<Record<number, Partial<PreviewRow>>>({})
	const [filter, setFilter] = useState<'all' | 'changed' | 'error' | 'excluded' | 'duplicate'>('all')
	const [rawMode, setRawMode] = useState(false)
	const [diff, setDiff] = useState<{ added: number; removed: number; raised: number; name: string } | null>(null)
	const [notice, setNotice] = useState('')
	const [noticeIsError, setNoticeIsError] = useState(false)
	const [loading, setLoading] = useState(false)
	const [hydrated, setHydrated] = useState(false)
	const [dragging, setDragging] = useState(false)
	const [tableScroll, setTableScroll] = useState(0)
	const [undoCount, setUndoCount] = useState(0)
	const [redoCount, setRedoCount] = useState(0)
	const [customHeaders, setCustomHeaders] = useState(['SKU', 'Title', 'Price', 'Quantity'])

	const header = rows[0] ?? []
	const currentSnapshot: Snapshot = { columns, rules, steps }
	const currentSnapshotRef = useRef(currentSnapshot)
	currentSnapshotRef.current = currentSnapshot

	useEffect(() => {
		try {
			setRecipes(JSON.parse(localStorage.getItem(STORAGE.recipes) ?? '[]'))
			setProfiles(JSON.parse(localStorage.getItem(STORAGE.profiles) ?? JSON.stringify([DEFAULT_PROFILE])))
			setHistory(JSON.parse(localStorage.getItem(STORAGE.history) ?? '[]'))
			const draft = JSON.parse(localStorage.getItem(STORAGE.draft) ?? 'null') as
				| { rules?: Rules; steps?: Step[]; columns?: Columns; profile?: Profile }
				| null
			if (draft) {
				setRules(draft.rules ?? DEFAULT_RULES)
				setSteps(draft.steps ?? DEFAULT_STEPS)
				setColumns(draft.columns ?? [0, 1, 2, 3])
				if (draft.profile) setProfile(draft.profile)
			}
		} catch {}
		setHydrated(true)
	}, [])

	useEffect(() => {
		if (!hydrated) return
		try {
			localStorage.setItem(STORAGE.recipes, JSON.stringify(recipes))
			localStorage.setItem(STORAGE.profiles, JSON.stringify(profiles))
			localStorage.setItem(STORAGE.history, JSON.stringify(history))
			localStorage.setItem(STORAGE.draft, JSON.stringify({ rules, steps, columns, profile }))
		} catch {}
	}, [hydrated, recipes, profiles, history, rules, steps, columns, profile])

	const loadFile = useCallback(
		async (file: File, sheet?: string, encodingOverride?: string) => {
			setLoading(true)
			setNotice('')
			try {
				const result: ReadResult = await readLocalFile(file, {
					encoding: encodingOverride ?? encoding,
					sheet,
				})
				const headerIndex = firstDataRow(result.rows)
				const normalizedRows = result.rows.slice(headerIndex)
				fileRef.current = file
				setRows(normalizedRows)
				setFileName(file.name)
				setSheetNames(result.sheets)
				setSheetName(result.selectedSheet)
				setDetectedEncoding(result.encoding)
				setDetectedDelimiter(result.delimiter || 'Workbook')
				setColumns(guessCols(normalizedRows[0] ?? []))
				setEdits({})
				setFilter('all')
				setRawMode(true)
				setScreen('workspace')
				setNotice(`${result.rows.length.toLocaleString()} rows read locally from ${file.name}.`)
				setNoticeIsError(false)
			} catch (error) {
				setNotice(error instanceof Error ? error.message : 'Could not read this file.')
				setNoticeIsError(true)
			} finally {
				setLoading(false)
			}
		},
		[encoding]
	)

	const loadSample = useCallback(() => {
		const parsed = parseCsv(SAMPLE)
		const start = firstDataRow(parsed)
		setRows(parsed.slice(start))
		setColumns(guessCols(parsed[start] ?? []))
		setFileName('acme_wholesale_q4.csv · sample')
		setSheetNames(['CSV file'])
		setSheetName('CSV file')
		setDetectedEncoding('UTF-8')
		setDetectedDelimiter(',')
		setEdits({})
		setFilter('all')
		setRawMode(false)
		setNotice('Sample loaded: 10 products, 2 zero-stock rows and 1 duplicate SKU.')
		setNoticeIsError(false)
		setScreen('workspace')
	}, [])

	useEffect(() => {
		if (params.get('sample') === '1') loadSample()
	}, [params, loadSample])

	const onUpload = (event: ChangeEvent<HTMLInputElement>) => {
		const file = event.target.files?.[0]
		if (file) void loadFile(file)
		event.target.value = ''
	}

	const onDrop = (event: DragEvent) => {
		event.preventDefault()
		setDragging(false)
		const file = event.dataTransfer.files?.[0]
		if (file) void loadFile(file)
	}

	const changeEncoding = (value: string) => {
		setEncoding(value)
		if (fileRef.current) void loadFile(fileRef.current, sheetName, value)
	}

	const processed = useMemo(() => {
		const rate = Number(rules.rate) || 1
		const fee = (Number(rules.fee) || 0) / 100
		const standardMarkup = Number(rules.markup) || 0
		const lowCost = Number(rules.lowCost) || 0
		const lowMarkup = Number(rules.lowMarkup) || 0
		const shipping = Number(rules.shipping) || 0
		const minimumMargin = Math.min(95, Math.max(0, Number(rules.minimumMargin) || 0)) / 100
		const output: PreviewRow[] = rows.slice(1).map((source, index) => {
			const rawIndex = index + 1
			const edit = edits[rawIndex]
			const sku = String(edit?.sku ?? source[columns[0]] ?? '')
			const title = String(edit?.title ?? source[columns[1]] ?? '')
			const cost = num(String(edit?.cost ?? source[columns[2]] ?? ''))
			const qty = Math.round(num(String(edit?.qty ?? source[columns[3]] ?? '')))
			return {
				index: rawIndex,
				sku,
				title,
				cost,
				price: cost,
				qty,
				status: 'ready',
				reason: '',
				changed: false,
			}
		})

		for (const step of steps) {
			if (!step.enabled) continue

			if (step.id === 'clean') {
				for (const row of output) {
					row.sku = row.sku.trim()
					row.title = row.title.trim()
					if (rules.find) row.title = row.title.split(rules.find).join(rules.replace)
					row.title = (rules.titlePattern || '{title}')
						.replaceAll('{title}', row.title)
						.replaceAll('{sku}', row.sku)
						.trim()
				}
			}

			if (step.id === 'price') {
				for (const row of output) {
					if (row.cost <= 0 || row.status !== 'ready') continue
					const converted = row.cost * rate
					const markup = lowCost > 0 && converted <= lowCost ? lowMarkup : standardMarkup
					const landedCost = converted + shipping + converted * fee
					let price = landedCost * (1 + markup / 100)
					if (minimumMargin > 0) price = Math.max(price, landedCost / (1 - minimumMargin))
					row.price = roundPrice(price, rules.rounding)
					row.changed = Math.abs(row.price - converted) > 0.005
				}
			}

			if (step.id === 'stock' && rules.dropZero) {
				for (const row of output) {
					if (row.status !== 'ready') continue
					if (row.qty < 0) {
						row.status = 'error'
						row.reason = 'Negative quantity'
					} else if (row.qty === 0) {
						row.status = 'excluded'
						row.reason = 'Zero stock'
					}
				}
			}

			if (step.id === 'duplicates') {
				const groups = new Map<string, PreviewRow[]>()
				for (const row of output) {
					if (row.status !== 'ready' || !row.sku || row.cost <= 0 || row.qty < 0) continue
					const key = row.sku.toLowerCase()
					const group = groups.get(key) ?? []
					group.push(row)
					groups.set(key, group)
				}
				for (const group of groups.values()) {
					if (group.length < 2) continue
					let winner = group[0]
					if (rules.duplicateStrategy === 'cheapest') {
						winner = group.reduce((a, b) => (a.cost <= b.cost ? a : b))
					}
					if (rules.duplicateStrategy === 'highest') {
						winner = group.reduce((a, b) => (a.cost >= b.cost ? a : b))
					}
					if (rules.duplicateStrategy === 'sum') {
						winner.qty = group.reduce((sum, row) => sum + row.qty, 0)
					}
					for (const row of group) {
						if (row === winner) continue
						row.status = 'duplicate'
						row.reason = `Duplicate SKU · kept ${rules.duplicateStrategy}`
					}
				}
			}
		}

		for (const row of output) {
			if (row.status !== 'ready') continue
			if (!row.sku) {
				row.status = 'error'
				row.reason = 'Empty SKU'
			} else if (row.cost <= 0) {
				row.status = 'error'
				row.reason = 'Missing or invalid price'
			} else if (row.qty < 0) {
				row.status = 'error'
				row.reason = 'Negative quantity'
			}
		}

		return output
	}, [rows, columns, rules, steps, edits])

	const counts = useMemo(
		() => ({
			ready: processed.filter(row => row.status === 'ready').length,
			changed: processed.filter(row => row.status === 'ready' && row.changed).length,
			error: processed.filter(row => row.status === 'error').length,
			excluded: processed.filter(row => row.status === 'excluded').length,
			duplicate: processed.filter(row => row.status === 'duplicate').length,
		}),
		[processed]
	)

	const filtered = useMemo(() => {
		if (filter === 'changed') return processed.filter(row => row.status === 'ready' && row.changed)
		if (filter === 'error') return processed.filter(row => row.status === 'error')
		if (filter === 'excluded') return processed.filter(row => row.status === 'excluded')
		if (filter === 'duplicate') return processed.filter(row => row.status === 'duplicate')
		return processed
	}, [processed, filter])

	const start = Math.max(0, Math.floor(tableScroll / 44) - 3)
	const end = Math.min(filtered.length, start + 20)
	const visible = filtered.slice(start, end)

	const updateRule = <K extends keyof Rules>(key: K, value: Rules[K]) => {
		setRules(current => ({ ...current, [key]: value }))
	}

	const updateEdit = (index: number, key: keyof PreviewRow, value: string) => {
		setEdits(current => ({
			...current,
			[index]: {
				...current[index],
				[key]: key === 'cost' || key === 'qty' ? Number(value) : value,
			},
		}))
	}

	const snapshotKey = JSON.stringify(currentSnapshot)
	useEffect(() => {
		if (!lastSnapshot.current) {
			lastSnapshot.current = snapshotKey
			return
		}
		if (suppressUndo.current) {
			suppressUndo.current = false
			lastSnapshot.current = snapshotKey
			return
		}
		if (lastSnapshot.current !== snapshotKey) {
			try {
				undoStack.current.push(JSON.parse(lastSnapshot.current) as Snapshot)
			} catch {}
			if (undoStack.current.length > 40) undoStack.current.shift()
			redoStack.current = []
			setUndoCount(undoStack.current.length)
			setRedoCount(0)
			lastSnapshot.current = snapshotKey
		}
	}, [snapshotKey])

	const restore = (snapshot: Snapshot) => {
		suppressUndo.current = true
		setColumns(snapshot.columns)
		setRules(snapshot.rules)
		setSteps(snapshot.steps)
	}

	const undo = () => {
		const previous = undoStack.current.pop()
		if (!previous) return
		redoStack.current.push(currentSnapshotRef.current)
		setUndoCount(undoStack.current.length)
		setRedoCount(redoStack.current.length)
		restore(previous)
	}

	const redo = () => {
		const next = redoStack.current.pop()
		if (!next) return
		undoStack.current.push(currentSnapshotRef.current)
		setUndoCount(undoStack.current.length)
		setRedoCount(redoStack.current.length)
		restore(next)
	}

	useEffect(() => {
		const listener = (event: KeyboardEvent) => {
			if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== 'z') return
			event.preventDefault()
			if (event.shiftKey) redo()
			else undo()
		}
		window.addEventListener('keydown', listener)
		return () => window.removeEventListener('keydown', listener)
	})

	const moveStep = (index: number, delta: -1 | 1) => {
		setSteps(current => {
			const nextIndex = index + delta
			if (nextIndex < 0 || nextIndex >= current.length) return current
			const next = [...current]
			;[next[index], next[nextIndex]] = [next[nextIndex], next[index]]
			return next
		})
	}

	const saveRecipe = () => {
		const name = recipeName.trim() || 'Untitled recipe'
		const existing = recipes.find(recipe => recipe.name.toLowerCase() === name.toLowerCase())
		const version: RecipeVersion = {
			version: (existing?.versions.at(-1)?.version ?? 0) + 1,
			savedAt: new Date().toISOString(),
			snapshot: currentSnapshot,
		}
		const recipe: Recipe = existing
			? { ...existing, versions: [...existing.versions, version].slice(-20) }
			: { id: `${Date.now()}`, name, tags: [profile.target], versions: [version] }
		setRecipes(current => [recipe, ...current.filter(item => item.id !== recipe.id)])
		setNotice(`Saved ${name}, version ${version.version}, on this device.`)
		setNoticeIsError(false)
	}

	const applyRecipe = (recipe: Recipe, version = recipe.versions.at(-1)) => {
		if (!version) return
		setColumns(version.snapshot.columns)
		setRules(version.snapshot.rules)
		setSteps(version.snapshot.steps)
		setRecipeName(recipe.name)
		setScreen('workspace')
		setNotice(`Applied ${recipe.name} · version ${version.version}.`)
		setNoticeIsError(false)
	}

	const [recipeName, setRecipeName] = useState('Supplier to Shopify')
	const [profileEditor, setProfileEditor] = useState<Profile>(DEFAULT_PROFILE)

	const downloadRecipe = (recipe: Recipe) => {
		saveDownload(
			`${recipe.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.json`,
			JSON.stringify(recipe, null, 2),
			'application/json;charset=utf-8'
		)
	}

	const importRecipe = (event: ChangeEvent<HTMLInputElement>) => {
		const file = event.target.files?.[0]
		if (!file) return
		void file.text().then(text => {
			try {
				const recipe = JSON.parse(text) as Recipe
				if (!recipe.name || !Array.isArray(recipe.versions)) throw new Error('Invalid recipe')
				setRecipes(current => [recipe, ...current.filter(item => item.name !== recipe.name)])
				setNotice(`Imported ${recipe.name} locally.`)
				setNoticeIsError(false)
			} catch {
				setNotice('That JSON file is not a SheetBake recipe.')
				setNoticeIsError(true)
			}
		})
		event.target.value = ''
	}

	const exportRows = (mode: 'clean' | 'changed' | 'errors' | 'report') => {
		if (!rows.length) {
			setNotice('Load a file first.')
			setNoticeIsError(true)
			return
		}
		const selected =
			mode === 'changed'
				? processed.filter(row => row.status === 'ready' && row.changed)
				: mode === 'errors'
					? processed.filter(row => row.status !== 'ready')
					: processed.filter(row => row.status === 'ready')
		const headers =
			mode === 'errors'
				? ['SKU', 'Title', 'Supplier cost', 'Qty', 'Reason']
				: mode === 'report'
					? ['SKU', 'Title', 'Supplier cost', 'Calculated price', 'Status']
					: profile.target === 'WooCommerce'
						? ['SKU', 'Name', 'Regular price', 'Stock quantity']
						: profile.target === 'Custom CSV'
							? customHeaders
							: profile.headers
		const output = selected.map(row =>
			mode === 'errors'
				? [row.sku, row.title, row.cost.toFixed(2), row.qty, row.reason]
				: mode === 'report'
					? [row.sku, row.title, row.cost.toFixed(2), row.price.toFixed(2), row.changed ? 'Changed' : 'Unchanged']
					: [row.sku, row.title, row.price.toFixed(2), row.qty]
		)
		const name =
			mode === 'errors'
				? 'errors.csv'
				: mode === 'changed'
					? 'changed-rows.csv'
					: mode === 'report'
						? 'price-calculation-report.csv'
						: `${profile.target.toLowerCase().replaceAll(' ', '-')}-export.csv`
		saveDownload(name, toCsv([headers, ...output], profile.delimiter))
		const run: Run = {
			id: `${Date.now()}`,
			file: fileName || 'local-file.csv',
			date: new Date().toISOString(),
			rows: processed.length,
			ready: counts.ready,
			issues: counts.error + counts.excluded + counts.duplicate,
			profile: profile.name,
		}
		setHistory(current => [run, ...current].slice(0, 100))
		setNotice(`Downloaded ${name}. ${selected.length.toLocaleString()} rows included.`)
		setNoticeIsError(false)
	}

	const compareFile = (event: ChangeEvent<HTMLInputElement>) => {
		const file = event.target.files?.[0]
		if (!file) return
		void readLocalFile(file, { encoding })
			.then(result => {
				const startRow = firstDataRow(result.rows)
				const oldRows = result.rows.slice(startRow + 1)
				const oldColumns = guessCols(result.rows[startRow] ?? [])
				const previous = new Map<string, number>()
				for (const row of oldRows) {
					const sku = (row[oldColumns[0]] ?? '').trim()
					if (sku) previous.set(sku, num(row[oldColumns[2]]))
				}
				const current = new Map(
					processed.filter(row => row.status === 'ready').map(row => [row.sku, row.cost])
				)
				let raised = 0
				for (const [sku, value] of current) {
					const old = previous.get(sku)
					if (old && value > old * 1.1) raised++
				}
				setDiff({
					added: [...current.keys()].filter(sku => !previous.has(sku)).length,
					removed: [...previous.keys()].filter(sku => !current.has(sku)).length,
					raised,
					name: file.name,
				})
				setNotice(`Compared ${file.name} locally. Neither file was uploaded.`)
				setNoticeIsError(false)
			})
			.catch(() => {
				setNotice('Could not read the comparison file.')
				setNoticeIsError(true)
			})
		event.target.value = ''
	}

	const saveProfile = () => {
		const next = { ...profileEditor, name: profileEditor.name.trim() || 'Untitled store' }
		setProfiles(current => [next, ...current.filter(item => item.name !== next.name)])
		setProfile(next)
		setNotice(`Saved local export profile “${next.name}”.`)
		setNoticeIsError(false)
	}

	const clearLocal = () => {
		Object.values(STORAGE).forEach(key => localStorage.removeItem(key))
		setRecipes([])
		setProfiles([DEFAULT_PROFILE])
		setProfile(DEFAULT_PROFILE)
		setProfileEditor(DEFAULT_PROFILE)
		setHistory([])
		setRules(DEFAULT_RULES)
		setSteps(DEFAULT_STEPS)
		setColumns([0, 1, 2, 3])
		setRecipeName('Supplier to Shopify')
		setEdits({})
		setNotice('Local recipes, profiles, history and draft have been cleared.')
		setNoticeIsError(false)
	}

	const card = 'rounded-xl border border-bd bg-bg'
	const field = 'field'
	const filters = [
		{ id: 'all' as const, label: 'All', count: processed.length },
		{ id: 'changed' as const, label: 'Changed', count: counts.changed },
		{ id: 'error' as const, label: 'Errors', count: counts.error },
		{ id: 'excluded' as const, label: 'Excluded', count: counts.excluded },
		{ id: 'duplicate' as const, label: 'Duplicates', count: counts.duplicate },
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
					<BrandLogo className='h-9' />
				</div>
				<div className='flex-1 overflow-y-auto px-3 py-5'>
					{(['WORK', 'LIBRARY', 'DEVICE'] as const).map(group => (
						<div key={group} className='mb-6'>
							<p className='mb-2 px-3 text-[10px] font-bold tracking-[.16em] text-mut'>{group}</p>
							{NAV.filter(item => item.group === group).map(item => (
								<button
									key={item.id}
									type='button'
									onClick={() => setScreen(item.id)}
									className={`flex min-h-10 w-full items-center gap-3 rounded-lg px-3 text-left text-sm font-medium ${
										screen === item.id ? 'bg-bg2 text-tx' : 'text-mut hover:bg-bg2 hover:text-tx'
									}`}
								>
									<span className='inline-flex w-5 justify-center'>{item.icon}</span>
									{item.label}
								</button>
							))}
						</div>
					))}
				</div>
				<div className='border-t border-bd p-4'>
					<div className='rounded-xl bg-bg2 p-3'>
						<b className='text-xs'>Local-first preview</b>
						<p className='mt-1 text-[11px] leading-4 text-mut'>
							Files and saved work remain in this browser.
						</p>
					</div>
				</div>
			</aside>

			<div className='sticky top-0 z-20 border-b border-bd bg-bg/95 backdrop-blur lg:hidden'>
				<div className='flex h-14 items-center justify-between px-4'>
					<BrandLogo className='h-8' />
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
						{fileName || 'Files are processed on this device'}
						{fileName && ` · ${processed.length} rows`}
					</div>
					<div className='flex items-center gap-2'>
						<AppButton onClick={loadSample}>Load sample</AppButton>
						<label className='btn min-h-10 cursor-pointer px-4 text-sm'>
							Choose file
							<input
								className='hidden'
								type='file'
								accept='.csv,.tsv,.txt,.xlsx,.xls,.ods'
								onChange={onUpload}
							/>
						</label>
						<ThemeToggle />
					</div>
				</header>

				<main className='mx-auto max-w-[1480px] p-4 sm:p-6 lg:p-8'>
					<div className='mb-6 flex flex-wrap items-end justify-between gap-4'>
						<div>
							<p className='mb-1 text-xs font-semibold uppercase tracking-[.14em] text-okt'>
								Local workspace
							</p>
							<h1 className='text-2xl font-bold tracking-tight sm:text-3xl'>
								{screen === 'workspace'
									? 'Workspace'
									: screen === 'recipes'
										? 'Recipes'
										: screen === 'stores'
											? 'Stores & templates'
											: screen === 'history'
												? 'History & diff'
												: 'Local settings'}
							</h1>
							<p className='mt-1.5 text-sm text-mut'>
								{screen === 'workspace'
									? 'Import, map, transform, quarantine and export without uploading rows.'
									: 'Saved on this device. No account or cloud sync is active.'}
							</p>
						</div>
						{screen === 'workspace' && (
							<div className='flex gap-2'>
								<AppButton onClick={undo} disabled={!undoCount}>
									Undo
								</AppButton>
								<AppButton onClick={redo} disabled={!redoCount}>
									Redo
								</AppButton>
								<AppButton onClick={saveRecipe}>Save recipe</AppButton>
								<button
									type='button'
									onClick={() => exportRows('clean')}
									className='btn min-h-10 px-4 text-sm'
								>
									Export CSV
								</button>
							</div>
						)}
					</div>

					{notice && (
						<div
							role='status'
							className={`mb-5 rounded-lg border px-3.5 py-2.5 text-sm ${
								noticeIsError
									? 'border-amber-300 bg-amber-50 text-amber-900'
									: 'border-green-200 bg-green-50 text-green-900'
							}`}
						>
							{notice}
						</div>
					)}

					{loading && (
						<div className='mb-5 h-1 overflow-hidden rounded-full bg-bg2'>
							<div className='h-full w-1/3 animate-pulse rounded-full bg-ac' />
						</div>
					)}

					{screen === 'workspace' && (
						<div className='grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_350px]'>
							<section className='min-w-0 space-y-5'>
								{!rows.length && (
									<div
										className={`rounded-xl border-2 border-dashed p-8 text-center ${
											dragging ? 'border-ac bg-green-50' : 'border-bd bg-bg2'
										}`}
									>
										<span className='mx-auto flex size-10 items-center justify-center rounded-xl bg-bg text-okt'>
											<svg
												viewBox='0 0 24 24'
												className='size-5'
												fill='none'
												stroke='currentColor'
												strokeWidth='1.8'
											>
												<path d='M12 16V4m-5 5 5-5 5 5M4 20h16' />
											</svg>
										</span>
										<h2 className='mt-3 font-semibold'>Drop a local supplier file here</h2>
										<p className='mt-1 text-xs text-mut'>
											CSV, TSV, XLSX, XLS and ODS · the file is not uploaded
										</p>
										<div className='mt-4 flex justify-center gap-2'>
											<label className='btn min-h-9 cursor-pointer px-4 text-xs'>
												Choose file
												<input
													className='hidden'
													type='file'
													accept='.csv,.tsv,.txt,.xlsx,.xls,.ods'
													onChange={onUpload}
												/>
											</label>
											<AppButton onClick={loadSample}>Use sample</AppButton>
										</div>
									</div>
								)}

								{rows.length > 0 && (
									<div className={`${card} p-4`}>
										<div className='flex flex-wrap items-center justify-between gap-3'>
											<div>
												<b className='text-sm'>{fileName}</b>
												<p className='mt-1 text-[11px] text-mut'>
													{rows.length} worksheet rows · detected {detectedEncoding} · delimiter{' '}
													{detectedDelimiter || '—'}
												</p>
											</div>
											<div className='flex flex-wrap gap-2'>
												{sheetNames.length > 1 && (
													<label className='lbl min-w-40'>
														Worksheet
														<select
															className={field}
															value={sheetName}
															onChange={event => {
																setSheetName(event.target.value)
																if (fileRef.current) void loadFile(fileRef.current, event.target.value)
															}}
														>
															{sheetNames.map(name => (
																<option key={name}>{name}</option>
															))}
														</select>
													</label>
												)}
												<label className='lbl min-w-40'>
													Text encoding
													<select
														className={field}
														value={encoding}
														onChange={event => changeEncoding(event.target.value)}
													>
														<option value='auto'>Auto-detect</option>
														<option value='utf-8'>UTF-8</option>
														<option value='windows-1251'>Windows-1251</option>
														<option value='windows-1252'>Windows-1252</option>
													</select>
												</label>
											</div>
										</div>
										<div className='mt-4 flex flex-wrap gap-2'>
											<button
												type='button'
												onClick={() => setRawMode(true)}
												className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
													rawMode ? 'bg-tx text-bg' : 'bg-bg2 text-mut'
												}`}
											>
												Raw rows
											</button>
											<button
												type='button'
												onClick={() => setRawMode(false)}
												className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
													!rawMode ? 'bg-tx text-bg' : 'bg-bg2 text-mut'
												}`}
											>
												Mapped result
											</button>
										</div>
									</div>
								)}

								<div className='grid grid-cols-2 gap-2 sm:grid-cols-4'>
									{[
										[processed.length, 'Input rows'],
										[counts.ready, 'Ready'],
										[counts.changed, 'Changed'],
										[counts.error + counts.excluded + counts.duplicate, 'Quarantined'],
									].map(([value, label]) => (
										<div key={label} className={`${card} px-3 py-3`}>
											<b className='block font-mono text-xl'>{Number(value).toLocaleString()}</b>
											<span className='text-[11px] text-mut'>{label}</span>
										</div>
									))}
								</div>

								{!rawMode && rows.length > 0 && (
									<div className={`${card} overflow-hidden`}>
										<div className='flex gap-1 overflow-auto border-b border-bd px-3 pt-2'>
											{filters.map(item => (
												<button
													key={item.id}
													type='button'
													onClick={() => {
														setFilter(item.id)
														setTableScroll(0)
													}}
													className={`shrink-0 border-b-2 px-2.5 py-2 text-xs font-medium ${
														filter === item.id ? 'border-tx text-tx' : 'border-transparent text-mut'
													}`}
												>
													{item.label} <span className='text-[10px] opacity-70'>{item.count}</span>
												</button>
											))}
										</div>
										<div
											className='h-[520px] overflow-auto'
											onScroll={event => setTableScroll(event.currentTarget.scrollTop)}
										>
											<table className='w-full min-w-[940px] border-collapse text-left text-xs'>
												<thead className='sticky top-0 z-10 bg-bg2 text-mut'>
													<tr>
														<th className='sticky left-0 z-20 w-36 bg-bg2 px-3 py-3'>SKU</th>
														<th className='sticky left-36 z-20 w-56 bg-bg2 px-3 py-3'>Product</th>
														<th className='px-3 py-3'>Before</th>
														<th className='px-3 py-3'>After</th>
														<th className='px-3 py-3'>Qty</th>
														<th className='px-3 py-3'>Status / quarantine reason</th>
													</tr>
												</thead>
												<tbody>
													{start > 0 && (
														<tr aria-hidden='true'>
															<td colSpan={6} style={{ height: start * 44 }} />
														</tr>
													)}
													{visible.map(row => (
														<tr key={row.index} className='h-11 border-t border-bd hover:bg-bg2/60'>
															<td className='sticky left-0 z-[1] bg-bg px-2'>
																<input
																	aria-label={`SKU row ${row.index}`}
																	className='w-32 rounded border border-transparent bg-transparent px-1 py-1 font-mono focus:border-bd'
																	value={row.sku}
																	onChange={event => updateEdit(row.index, 'sku', event.target.value)}
																/>
															</td>
															<td className='sticky left-36 z-[1] bg-bg px-2'>
																<input
																	aria-label={`Product row ${row.index}`}
																	className='w-52 rounded border border-transparent bg-transparent px-1 py-1 focus:border-bd'
																	value={row.title}
																	onChange={event => updateEdit(row.index, 'title', event.target.value)}
																/>
															</td>
															<td className='px-3'>
																<input
																	aria-label={`Cost row ${row.index}`}
																	className='w-20 rounded border border-transparent bg-transparent px-1 py-1 font-mono focus:border-bd'
																	type='number'
																	step='0.01'
																	value={row.cost}
																	onChange={event => updateEdit(row.index, 'cost', event.target.value)}
																/>
															</td>
															<td className='px-3'>
																{row.status === 'ready' ? (
																	<span className='flex items-center gap-1'>
																		<s className='text-mut'>
																			{money(row.cost * (Number(rules.rate) || 1))}
																		</s>
																		<b className='text-okt'>{money(row.price)}</b>
																	</span>
																) : (
																	'—'
																)}
															</td>
															<td className='px-3'>
																<input
																	aria-label={`Quantity row ${row.index}`}
																	className='w-16 rounded border border-transparent bg-transparent px-1 py-1 font-mono focus:border-bd'
																	type='number'
																	value={row.qty}
																	onChange={event => updateEdit(row.index, 'qty', event.target.value)}
																/>
															</td>
															<td className='px-3'>
																<span
																	className={`rounded-full px-2 py-1 text-[10px] font-semibold ${
																		row.status === 'ready'
																			? 'bg-green-50 text-green-800'
																			: row.status === 'error'
																				? 'bg-red-50 text-red-800'
																				: 'bg-amber-50 text-amber-900'
																	}`}
																>
																	{row.status === 'ready'
																		? row.changed
																			? 'Changed'
																			: 'Ready'
																		: row.reason}
																</span>
															</td>
														</tr>
													))}
													{end < filtered.length && (
														<tr aria-hidden='true'>
															<td colSpan={6} style={{ height: (filtered.length - end) * 44 }} />
														</tr>
													)}
													{!filtered.length && (
														<tr>
															<td colSpan={6} className='p-12 text-center text-sm text-mut'>
																No rows match this filter.
															</td>
														</tr>
													)}
												</tbody>
											</table>
										</div>
										<div className='flex flex-wrap items-center justify-between gap-3 border-t border-bd p-3 text-xs text-mut'>
											<span>
												Virtual preview · {filtered.length.toLocaleString()} rows · {start + 1}–{end}
											</span>
											<div className='flex flex-wrap gap-2'>
												<AppButton onClick={() => exportRows('changed')}>Changed only</AppButton>
												<AppButton onClick={() => exportRows('errors')}>errors.csv</AppButton>
												<AppButton onClick={() => exportRows('report')}>Diff report</AppButton>
												<button
													type='button'
													onClick={() => exportRows('clean')}
													className='btn min-h-9 px-3 text-xs'
												>
													Export clean CSV
												</button>
											</div>
										</div>
									</div>
								)}

								{rawMode && rows.length > 0 && (
									<div className={`${card} overflow-auto`}>
										<table className='w-full min-w-[650px] border-collapse text-left text-xs'>
											<tbody>
												{rows.slice(0, 15).map((row, index) => (
													<tr key={index} className='border-t border-bd'>
														{row.map((cell, column) =>
															index === 0 ? (
																<th key={column} className='bg-bg2 px-3 py-2 text-left font-medium'>
																	{cell || `Column ${column + 1}`}
																</th>
															) : (
																<td key={column} className='px-3 py-2'>
																	{cell || <span className='text-mut'>empty</span>}
																</td>
															)
														)}
													</tr>
												))}
											</tbody>
										</table>
										<p className='border-t border-bd px-3 py-2 text-[11px] text-mut'>
											Raw preview shows the first 15 rows before applying mappings and rules.
										</p>
									</div>
								)}

								{rows.length > 0 && (
									<div className={`${card} p-4`}>
										<div className='flex flex-wrap items-center justify-between gap-3'>
											<div>
												<h2 className='text-sm font-semibold'>Preflight</h2>
												<p className='mt-1 text-xs text-mut'>
													Review errors and price rules before export.
												</p>
											</div>
											<span className='rounded-full bg-green-50 px-2.5 py-1 text-[10px] font-semibold text-green-800'>
												{counts.error + counts.excluded + counts.duplicate
													? `${counts.error + counts.excluded + counts.duplicate} rows in quarantine`
													: 'No row issues found'}
											</span>
										</div>
										<div className='mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-4'>
											{[
												['SKU', counts.error ? `${counts.error} invalid row(s)` : 'No empty SKU'],
												[
													'Price guard',
													Number(rules.minimumMargin)
														? `Minimum margin ${rules.minimumMargin}%`
														: 'No minimum margin',
												],
												['Text', detectedEncoding || 'Ready'],
												['Mapping', header.length ? 'Mapped' : 'Check columns'],
											].map(([label, text]) => (
												<div key={label} className='rounded-lg border border-bd p-3'>
													<span className='block text-[10px] text-mut'>{label}</span>
													<b className='mt-1 block text-xs'>{text}</b>
												</div>
											))}
										</div>
									</div>
								)}

								<div className={`${card} flex flex-wrap items-center justify-between gap-3 p-4`}>
									<div>
										<b className='text-sm'>Compare with a previous file</b>
										<p className='mt-1 text-xs text-mut'>
											Select the earlier file; comparison happens locally.
										</p>
										{diff && (
											<p className='mt-2 text-xs font-medium'>
												+{diff.added} new · −{diff.removed} removed · {diff.raised} supplier costs up
												over 10% · {diff.name}
											</p>
										)}
									</div>
									<label className='inline-flex min-h-9 cursor-pointer items-center rounded-lg border border-bd px-3 text-xs font-medium'>
										Choose comparison
										<input
											className='hidden'
											type='file'
											accept='.csv,.tsv,.txt,.xlsx,.xls,.ods'
											onChange={compareFile}
										/>
									</label>
								</div>
							</section>

							<aside className='space-y-4'>
								<div className={`${card} p-4`}>
									<h2 className='text-sm font-semibold'>Recipe pipeline</h2>
									<p className='mt-1 text-xs text-mut'>
										Reorder or pause a step; preview updates instantly.
									</p>
									<div className='mt-4 space-y-2'>
										{steps.map((step, index) => (
											<div key={step.id} className='rounded-lg border border-bd p-3'>
												<div className='flex items-center gap-2'>
													<span className='font-mono text-[10px] text-mut'>
														{String(index + 1).padStart(2, '0')}
													</span>
													<b className='flex-1 text-xs'>{STEP_LABEL[step.id]}</b>
													<AppButton
														className='min-h-7 px-2'
														onClick={() => moveStep(index, -1)}
														disabled={!index}
													>
														↑
													</AppButton>
													<AppButton
														className='min-h-7 px-2'
														onClick={() => moveStep(index, 1)}
														disabled={index === steps.length - 1}
													>
														↓
													</AppButton>
												</div>
												<label className='mt-2 flex items-center gap-2 text-[11px] text-mut'>
													<input
														type='checkbox'
														checked={step.enabled}
														onChange={event =>
															setSteps(current =>
																current.map(item =>
																	item.id === step.id
																		? { ...item, enabled: event.target.checked }
																		: item
																)
															)
														}
														className='accent-btn'
													/>{' '}
													Enabled
												</label>
											</div>
										))}
									</div>
								</div>

								<div className={`${card} p-4`}>
									<h2 className='text-sm font-semibold'>Pricing rules</h2>
									<p className='mt-1 rounded-lg bg-bg2 p-2.5 font-mono text-[10px] leading-5 text-mut'>
										max(cost × rate + shipping + fee, minimum margin) × markup → rounding
									</p>
									<div className='mt-3 grid grid-cols-2 gap-2'>
										<label className='lbl'>
											Currency rate
											<input
												className={field}
												type='number'
												step='0.0001'
												min='0'
												value={rules.rate}
												onChange={event => updateRule('rate', event.target.value)}
											/>
										</label>
										<label className='lbl'>
											Markup %
											<input
												className={field}
												type='number'
												min='0'
												value={rules.markup}
												onChange={event => updateRule('markup', event.target.value)}
											/>
										</label>
										<label className='lbl'>
											Low-cost threshold
											<input
												className={field}
												type='number'
												min='0'
												step='0.01'
												value={rules.lowCost}
												onChange={event => updateRule('lowCost', event.target.value)}
											/>
										</label>
										<label className='lbl'>
											Markup below threshold
											<input
												className={field}
												type='number'
												min='0'
												value={rules.lowMarkup}
												onChange={event => updateRule('lowMarkup', event.target.value)}
											/>
										</label>
										<label className='lbl'>
											Shipping per item
											<input
												className={field}
												type='number'
												step='0.01'
												value={rules.shipping}
												onChange={event => updateRule('shipping', event.target.value)}
											/>
										</label>
										<label className='lbl'>
											Fee %
											<input
												className={field}
												type='number'
												min='0'
												value={rules.fee}
												onChange={event => updateRule('fee', event.target.value)}
											/>
										</label>
										<label className='lbl'>
											Minimum margin %
											<input
												className={field}
												type='number'
												min='0'
												max='95'
												value={rules.minimumMargin}
												onChange={event => updateRule('minimumMargin', event.target.value)}
											/>
										</label>
										<label className='lbl'>
											Rounding
											<select
												className={field}
												value={rules.rounding}
												onChange={event => updateRule('rounding', event.target.value as Rounding)}
											>
												<option value='99'>Up to .99</option>
												<option value='95'>Up to .95</option>
												<option value='50'>Up to .50</option>
												<option value='whole'>Nearest whole</option>
												<option value='up'>Up to cent</option>
												<option value='down'>Down to cent</option>
												<option value='two'>Nearest cent</option>
											</select>
										</label>
										<label className='lbl col-span-2'>
											Duplicate strategy
											<select
												className={field}
												value={rules.duplicateStrategy}
												onChange={event =>
													updateRule('duplicateStrategy', event.target.value as DuplicateStrategy)
												}
											>
												<option value='first'>Keep first</option>
												<option value='cheapest'>Keep lowest supplier cost</option>
												<option value='highest'>Keep highest supplier cost</option>
												<option value='sum'>Keep first and sum stock</option>
											</select>
										</label>
									</div>
									<label className='mt-3 flex items-center gap-2 text-xs'>
										<input
											type='checkbox'
											checked={rules.dropZero}
											onChange={event => updateRule('dropZero', event.target.checked)}
											className='accent-btn'
										/>
										Quarantine zero-stock products
									</label>
								</div>

								<div className={`${card} p-4`}>
									<h2 className='text-sm font-semibold'>Text cleanup</h2>
									<label className='lbl mt-3'>
										Title pattern · {'{title}'} and {'{sku}'}
										<input
											className={field}
											value={rules.titlePattern}
											onChange={event => updateRule('titlePattern', event.target.value)}
										/>
									</label>
									<div className='mt-2 grid grid-cols-2 gap-2'>
										<label className='lbl'>
											Find
											<input
												className={field}
												value={rules.find}
												onChange={event => updateRule('find', event.target.value)}
											/>
										</label>
										<label className='lbl'>
											Replace
											<input
												className={field}
												value={rules.replace}
												onChange={event => updateRule('replace', event.target.value)}
											/>
										</label>
									</div>
									<p className='mt-2 text-[10px] text-mut'>
										Formula columns and custom conditional expressions are not enabled in this local
										preview.
									</p>
								</div>

								<div className={`${card} p-4`}>
									<h2 className='text-sm font-semibold'>Map supplier columns</h2>
									<div className='mt-3 grid grid-cols-2 gap-2'>
										{['SKU', 'Title', 'Cost', 'Quantity'].map((label, index) => (
											<label key={label} className='lbl'>
												{label}
												<select
													className={field}
													value={columns[index]}
													onChange={event =>
														setColumns(
															current =>
																current.map((value, column) =>
																	column === index ? Number(event.target.value) : value
																) as Columns
														)
													}
												>
													{header.map((value, option) => (
														<option key={`${value}-${option}`} value={option}>
															{value || `Column ${option + 1}`}
														</option>
													))}
												</select>
											</label>
										))}
									</div>
								</div>

								<div className={`${card} p-4`}>
									<label className='lbl'>
										Recipe name
										<input
											className={field}
											value={recipeName}
											onChange={event => setRecipeName(event.target.value)}
										/>
									</label>
									<button
										type='button'
										className='btn mt-3 min-h-9 w-full text-xs'
										onClick={saveRecipe}
									>
										Save local recipe
									</button>
									<p className='mt-2 text-center text-[10px] text-mut'>
										Draft autosaves · Ctrl+Z to undo
									</p>
								</div>
							</aside>
						</div>
					)}

					{screen === 'recipes' && (
						<section className='space-y-4'>
							<div className={`${card} flex flex-wrap items-center justify-between gap-3 p-4`}>
								<div>
									<b className='text-sm'>Recipes stored on this device</b>
									<p className='mt-1 text-xs text-mut'>
										Each save creates a local version. Export JSON to move it manually.
									</p>
								</div>
								<label className='inline-flex min-h-9 cursor-pointer items-center rounded-lg border border-bd px-3 text-xs font-medium'>
									Import JSON
									<input
										className='hidden'
										type='file'
										accept='.json,application/json'
										onChange={importRecipe}
									/>
								</label>
							</div>
							{recipes.length ? (
								<div className='grid gap-3 md:grid-cols-2 xl:grid-cols-3'>
									{recipes.map(recipe => (
										<article key={recipe.id} className={`${card} p-4`}>
											<div className='flex items-start justify-between'>
												<div>
													<h2 className='font-semibold'>{recipe.name}</h2>
													<p className='mt-1 text-xs text-mut'>
														{recipe.versions.length} saved version(s)
													</p>
												</div>
												<span className='rounded-full bg-bg2 px-2 py-1 text-[10px] text-mut'>
													{recipe.tags.join(' · ')}
												</span>
											</div>
											<div className='mt-4 space-y-2'>
												{recipe.versions
													.slice(-3)
													.reverse()
													.map(version => (
														<div
															key={version.version}
															className='flex items-center justify-between rounded-lg bg-bg2 px-3 py-2 text-xs'
														>
															<span>
																Version {version.version} · {dateText(version.savedAt)}
															</span>
															<AppButton
																className='min-h-7 px-2 text-[10px]'
																onClick={() => applyRecipe(recipe, version)}
															>
																Apply
															</AppButton>
														</div>
													))}
											</div>
											<div className='mt-4 flex gap-2'>
												<AppButton className='flex-1' onClick={() => downloadRecipe(recipe)}>
													Export JSON
												</AppButton>
												<AppButton
													onClick={() =>
														setRecipes(current => current.filter(item => item.id !== recipe.id))
													}
												>
													Delete
												</AppButton>
											</div>
										</article>
									))}
								</div>
							) : (
								<div className={`${card} p-10 text-center`}>
									<h2 className='font-semibold'>No recipes saved yet</h2>
									<p className='mt-1 text-xs text-mut'>
										Save your current Workspace rules to create the first local recipe.
									</p>
								</div>
							)}
						</section>
					)}

					{screen === 'stores' && (
						<div className='grid gap-4 xl:grid-cols-[1fr_340px]'>
							<section className={`${card} p-5`}>
								<h2 className='font-semibold'>Local export profile</h2>
								<p className='mt-1 text-xs text-mut'>Profiles are stored only in this browser.</p>
								<div className='mt-4 grid gap-3 sm:grid-cols-2'>
									<label className='lbl'>
										Profile name
										<input
											className={field}
											value={profileEditor.name}
											onChange={event =>
												setProfileEditor(current => ({ ...current, name: event.target.value }))
											}
										/>
									</label>
									<label className='lbl'>
										Target
										<select
											className={field}
											value={profileEditor.target}
											onChange={event =>
												setProfileEditor(current => ({ ...current, target: event.target.value }))
											}
										>
											<option>Shopify</option>
											<option>WooCommerce</option>
											<option>Custom CSV</option>
										</select>
									</label>
									<label className='lbl'>
										Delimiter
										<select
											className={field}
											value={profileEditor.delimiter}
											onChange={event =>
												setProfileEditor(current => ({ ...current, delimiter: event.target.value }))
											}
										>
											<option value=','>Comma (,)</option>
											<option value=';'>Semicolon (;)</option>
											<option value={'\t'}>Tab</option>
										</select>
									</label>
									{profileEditor.target === 'Custom CSV' &&
										customHeaders.map((value, index) => (
											<label key={index} className='lbl'>
												Header {index + 1}
												<input
													className={field}
													value={value}
													onChange={event =>
														setCustomHeaders(current =>
															current.map((header, item) =>
																item === index ? event.target.value : header
															)
														)
													}
												/>
											</label>
										))}
								</div>
								<button
									type='button'
									className='btn mt-4 min-h-9 px-4 text-xs'
									onClick={saveProfile}
								>
									Save profile
								</button>
								<div className='mt-6 space-y-2 border-t border-bd pt-4'>
									{profiles.map(item => (
										<button
											key={item.name}
											type='button'
											onClick={() => setProfile(item)}
											className={`flex w-full items-center justify-between rounded-lg border px-3 py-2 text-left text-xs ${
												profile.name === item.name ? 'border-ac bg-green-50/40' : 'border-bd'
											}`}
										>
											<span>
												<b>{item.name}</b>
												<span className='ml-2 text-mut'>
													{item.target} · {item.delimiter === '\t' ? 'Tab' : item.delimiter}
												</span>
											</span>
											<span>{profile.name === item.name ? 'Selected' : 'Use'}</span>
										</button>
									))}
								</div>
								<p className='mt-4 text-[11px] text-mut'>
									This creates a CSV for manual upload. No store API connection exists in this
									version.
								</p>
							</section>
							<aside className={`${card} p-5`}>
								<h2 className='font-semibold'>Export preview</h2>
								<p className='mt-1 text-xs text-mut'>
									Required platform fields shown for orientation.
								</p>
								<div className='mt-4 space-y-2 text-xs'>
									{profile.headers.map(item => (
										<div key={item} className='flex justify-between border-b border-bd pb-2'>
											<span>{item}</span>
											<span className='text-mut'>Mapped locally</span>
										</div>
									))}
								</div>
							</aside>
						</div>
					)}

					{screen === 'history' && (
						<section className='space-y-4'>
							<div className={`${card} p-5`}>
								<h2 className='font-semibold'>Compare supplier catalogs</h2>
								<p className='mt-1 text-xs text-mut'>
									Choose an older file and compare it with the current Workspace data. Both files are
									read locally.
								</p>
								<label className='mt-4 inline-flex min-h-9 cursor-pointer items-center rounded-lg border border-bd px-3 text-xs font-medium'>
									Choose old file
									<input
										className='hidden'
										type='file'
										accept='.csv,.tsv,.txt,.xlsx,.xls,.ods'
										onChange={compareFile}
									/>
								</label>
								{diff && (
									<div className='mt-4 grid gap-3 border-t border-bd pt-4 sm:grid-cols-4'>
										<div>
											<b className='text-2xl text-okt'>+{diff.added}</b>
											<span className='block text-xs text-mut'>New SKU</span>
										</div>
										<div>
											<b className='text-2xl'>−{diff.removed}</b>
											<span className='block text-xs text-mut'>Removed SKU</span>
										</div>
										<div>
											<b className='text-2xl'>{diff.raised}</b>
											<span className='block text-xs text-mut'>Cost increase over 10%</span>
										</div>
										<div className='text-xs text-mut'>Compared with {diff.name}</div>
									</div>
								)}
							</div>
							<div className={`${card} overflow-hidden`}>
								<div className='flex items-center justify-between border-b border-bd px-4 py-3'>
									<div>
										<b className='text-sm'>Export history</b>
										<p className='mt-1 text-[11px] text-mut'>
											Metadata and counts only. File contents are not stored.
										</p>
									</div>
									<AppButton onClick={() => setHistory([])}>Clear</AppButton>
								</div>
								{history.length ? (
									<div className='overflow-auto'>
										<table className='w-full min-w-[650px] text-left text-xs'>
											<thead className='bg-bg2 text-mut'>
												<tr>
													{['File', 'Date', 'Rows', 'Ready', 'Issues', 'Profile'].map(item => (
														<th key={item} className='px-4 py-3'>
															{item}
														</th>
													))}
												</tr>
											</thead>
											<tbody>
												{history.map(run => (
													<tr key={run.id} className='border-t border-bd'>
														<td className='px-4 py-3'>{run.file}</td>
														<td className='px-4 py-3 text-mut'>{dateText(run.date)}</td>
														<td className='px-4 py-3'>{run.rows}</td>
														<td className='px-4 py-3 text-okt'>{run.ready}</td>
														<td className='px-4 py-3'>{run.issues}</td>
														<td className='px-4 py-3'>{run.profile}</td>
													</tr>
												))}
											</tbody>
										</table>
									</div>
								) : (
									<p className='p-8 text-center text-sm text-mut'>
										No exports recorded in this browser yet.
									</p>
								)}
							</div>
						</section>
					)}

					{screen === 'settings' && (
						<section className={`${card} divide-y divide-bd`}>
							<div className='p-5'>
								<h2 className='font-semibold'>Local data controls</h2>
								<p className='mt-1 text-xs text-mut'>
									No user account, cloud storage, analytics or billing is connected.
								</p>
							</div>
							<div className='flex flex-wrap items-center justify-between gap-4 p-5'>
								<div>
									<b className='text-sm'>Saved on this device</b>
									<p className='mt-1 text-xs text-mut'>
										{recipes.length} recipes · {profiles.length} profiles · {history.length} export
										summaries · draft autosave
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
							<div className='p-5 text-xs leading-5 text-mut'>
								Clearing browser storage removes local recipes, profiles, run summaries and the saved
								draft. Imported files are held in memory only and disappear when this page is closed.
							</div>
						</section>
					)}

					<footer className='mt-8 border-t border-bd pt-4 text-[11px] text-mut'>
						Your data stays on this device · This local preview has no cloud sync or online billing.
					</footer>
				</main>
			</div>
		</div>
	)
}

export default function Converter() {
	return <LocalWorkspace />
}
