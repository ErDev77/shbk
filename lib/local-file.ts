import * as XLSX from 'xlsx'
import { detectDelimiter, parseCsv, type Row } from './csv'

export type ReadResult = {
	rows: Row[]
	sheets: string[]
	selectedSheet: string
	encoding: string
	delimiter: string
	kind: 'text' | 'workbook'
}

function decodeText(
	bytes: ArrayBuffer,
	requested: string,
): { text: string; encoding: string } {
	const available =
		requested === 'auto'
			? ['utf-8', 'windows-1251', 'windows-1252']
			: [requested]
	for (const encoding of available) {
		try {
			const text = new TextDecoder(encoding, { fatal: true }).decode(bytes)
			return { text: text.replace(/^\uFEFF/, ''), encoding }
		} catch {}
	}
	const fallback = requested === 'auto' ? 'windows-1251' : requested
	return {
		text: new TextDecoder(fallback).decode(bytes).replace(/^\uFEFF/, ''),
		encoding: fallback,
	}
}

function asCell(value: unknown): string {
	if (value === null || value === undefined) return ''
	if (value instanceof Date) return value.toISOString().slice(0, 10)
	return String(value).trim()
}

function worksheetRows(sheet: XLSX.WorkSheet): Row[] {
	const values = XLSX.utils.sheet_to_json<unknown[]>(sheet, {
		header: 1,
		defval: '',
		raw: false,
		blankrows: false,
	})
	const rows = values.map(row => row.map(asCell))

	for (const merge of sheet['!merges'] ?? []) {
		const anchor = rows[merge.s.r]?.[merge.s.c] ?? ''
		if (!anchor) continue
		for (let rowIndex = merge.s.r; rowIndex <= merge.e.r; rowIndex++) {
			rows[rowIndex] ??= []
			for (
				let columnIndex = merge.s.c;
				columnIndex <= merge.e.c;
				columnIndex++
			) {
				if (!rows[rowIndex][columnIndex]) rows[rowIndex][columnIndex] = anchor
			}
		}
	}

	return rows.filter(row => row.some(value => value.trim()))
}

export async function readLocalFile(
	file: File,
	options: { encoding?: string; sheet?: string } = {},
): Promise<ReadResult> {
	const extension = file.name.split('.').pop()?.toLowerCase() ?? ''
	const isWorkbook = ['xlsx', 'xls', 'ods'].includes(extension)

	if (isWorkbook) {
		const workbook = XLSX.read(await file.arrayBuffer(), {
			type: 'array',
			cellDates: true,
			cellText: true,
		})
		const sheets = workbook.SheetNames
		const selectedSheet =
			options.sheet && sheets.includes(options.sheet)
				? options.sheet
				: sheets[0]
		const worksheet = workbook.Sheets[selectedSheet]
		if (!worksheet)
			throw new Error('This workbook does not contain a readable sheet.')
		return {
			rows: worksheetRows(worksheet),
			sheets,
			selectedSheet,
			encoding: 'Workbook',
			delimiter: '',
			kind: 'workbook',
		}
	}

	const decoded = decodeText(
		await file.arrayBuffer(),
		options.encoding ?? 'auto',
	)
	const delimiter = detectDelimiter(decoded.text)
	return {
		rows: parseCsv(decoded.text, delimiter),
		sheets: ['CSV file'],
		selectedSheet: 'CSV file',
		encoding: decoded.encoding,
		delimiter: delimiter === '\t' ? 'Tab' : delimiter,
		kind: 'text',
	}
}
