export type Row = string[]
export type Rounding = '99' | '95' | '50' | 'whole' | 'up' | 'down' | 'two'
export type DuplicateStrategy = 'first' | 'cheapest' | 'highest' | 'sum'

export function detectDelimiter(text: string): string {
	const sample = text.split(/\r?\n/).slice(0, 12)
	const candidates = [',', ';', '\t']
	const score = (delimiter: string) => {
		const counts = sample
			.filter(line => line.trim())
			.map(line => {
				let quoted = false
				let count = 0
				for (let index = 0; index < line.length; index++) {
					const char = line[index]
					if (char === '"') {
						if (quoted && line[index + 1] === '"') index++
						else quoted = !quoted
					} else if (char === delimiter && !quoted) count++
				}
				return count
			})
		const nonZero = counts.filter(count => count > 0)
		if (!nonZero.length) return 0
		const average =
			nonZero.reduce((sum, count) => sum + count, 0) / nonZero.length
		const consistency =
			nonZero.filter(count => count === nonZero[0]).length / nonZero.length
		return average * consistency
	}
	return candidates.sort((a, b) => score(b) - score(a))[0]
}

export function parseCsv(
	text: string,
	delimiter = detectDelimiter(text),
): Row[] {
	const rows: Row[] = []
	let row: string[] = []
	let cell = ''
	let quoted = false

	for (let index = 0; index < text.length; index++) {
		const char = text[index]

		if (quoted) {
			if (char === '"' && text[index + 1] === '"') {
				cell += '"'
				index++
			} else if (char === '"') {
				quoted = false
			} else {
				cell += char
			}
			continue
		}

		if (char === '"') quoted = true
		else if (char === delimiter) {
			row.push(cell)
			cell = ''
		} else if (char === '\n' || char === '\r') {
			if (char === '\r' && text[index + 1] === '\n') index++
			row.push(cell)
			rows.push(row)
			row = []
			cell = ''
		} else {
			cell += char
		}
	}

	if (cell || row.length) {
		row.push(cell)
		rows.push(row)
	}

	return rows.filter(row => row.some(value => value.trim() !== ''))
}

export function firstDataRow(rows: Row[]): number {
	const found = rows.findIndex(
		row => row.filter(cell => cell.trim()).length >= 2,
	)
	return Math.max(0, found)
}

export function guessCols(header: string[]): [number, number, number, number] {
	const patterns = [
		/sku|item|code|art|part|id/i,
		/desc|name|title|product|model/i,
		/cost|price|eur|usd|wholesale|buy/i,
		/qty|stock|quant|inventory|amount/i,
	]
	return patterns.map((pattern, index) => {
		const found = header.findIndex(value => pattern.test(value))
		return found >= 0 ? found : Math.max(0, Math.min(index, header.length - 1))
	}) as [number, number, number, number]
}

export function num(value: string | number | undefined): number {
	if (typeof value === 'number') return Number.isFinite(value) ? value : 0
	let text = (value ?? '').trim().replace(/[\s\u00a0\u202f]/g, '')
	text = text.replace(/[^0-9,\.\-+]/g, '')
	if (!text) return 0

	const comma = text.lastIndexOf(',')
	const dot = text.lastIndexOf('.')
	if (comma >= 0 && dot >= 0) {
		if (comma > dot) text = text.replace(/\./g, '').replace(',', '.')
		else text = text.replace(/,/g, '')
	} else if (comma >= 0) {
		const decimals = text.length - comma - 1
		text =
			decimals > 0 && decimals <= 2
				? text.replace(',', '.')
				: text.replace(/,/g, '')
	} else if ((text.match(/\./g) ?? []).length > 1) {
		const last = text.lastIndexOf('.')
		text = text.slice(0, last).replace(/\./g, '') + text.slice(last)
	}

	const number = Number.parseFloat(text)
	return Number.isFinite(number) ? number : 0
}

export function roundPrice(value: number, mode: Rounding): number {
	if (!Number.isFinite(value)) return 0
	if (mode === 'whole') return Math.round(value)
	if (mode === 'up') return Math.ceil(value * 100) / 100
	if (mode === 'down') return Math.floor(value * 100) / 100
	if (mode === 'two') return Math.round(value * 100) / 100

	const ending = mode === '99' ? 0.99 : mode === '95' ? 0.95 : 0.5
	let rounded = Math.floor(value) + ending
	if (rounded < value) rounded += 1
	return Math.round(rounded * 100) / 100
}

export function toCsv(rows: (string | number)[][], delimiter = ','): string {
	const cell = (value: string | number) => {
		const text = String(value ?? '')
		return text.includes(delimiter) || /["\r\n]/.test(text)
			? `"${text.replace(/"/g, '""')}"`
			: text
	}
	return rows.map(row => row.map(cell).join(delimiter)).join('\r\n')
}
