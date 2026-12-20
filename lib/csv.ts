export type Row = string[];
export type Cols = [number, number, number, number]; // sku, title, cost, qty
export type Rounding = "99" | "0" | "n";

export type Rules = {
  skip: number;
  cols: Cols;
  rate: number;
  markup: number;
  rounding: Rounding;
  dropZero: boolean;
  dropDup: boolean;
};

export type OutRow = { sku: string; title: string; price: number; qty: number };

export const SAMPLE = `ACME WHOLESALE price list Q4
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
LB-2201,Headlight bulb H7,3.90,400`;

/** Small CSV parser: quotes, escaped quotes, auto-detects , ; or tab. */
export function parseCsv(text: string): Row[] {
  const head = text.split(/\r?\n/).slice(0, 5).join("\n");
  const delim = [",", ";", "\t"]
    .map((d) => [d, head.split(d).length] as const)
    .sort((a, b) => b[1] - a[1])[0][0];

  const rows: Row[] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          cell += '"';
          i++;
        } else quoted = false;
      } else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === delim) {
      row.push(cell);
      cell = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else cell += ch;
  }
  if (cell || row.length) {
    row.push(cell);
    rows.push(row);
  }
  return rows.filter((r) => r.some((c) => c.trim() !== ""));
}

/** "6,90" -> 6.9, "1,200.50" -> 1200.5, "$12" -> 12 */
export function num(value: string | undefined): number {
  let s = (value ?? "").replace(/[^\d,.\-]/g, "");
  if (s.includes(",") && !s.includes(".")) s = s.replace(",", ".");
  else s = s.replace(/,/g, "");
  const n = parseFloat(s);
  return Number.isNaN(n) ? 0 : n;
}

export function roundPrice(x: number, mode: Rounding): number {
  if (mode === "99") {
    let p = Math.ceil(x) - 0.01;
    if (p < x) p += 1;
    return p;
  }
  if (mode === "0") return Math.round(x);
  return Math.round(x * 100) / 100;
}

/** Index of the first row that looks like a table header (3+ filled cells). */
export function firstDataRow(rows: Row[]): number {
  const i = rows.findIndex((r) => r.filter((c) => c.trim()).length >= 3);
  return Math.max(0, i);
}

export function guessCols(header: string[]): Cols {
  const patterns = [
    /sku|item|code|art|part/i,
    /desc|name|title|product/i,
    /cost|price|eur|usd|wholesale/i,
    /qty|stock|quant|inv/i,
  ];
  return patterns.map((rx, k) => {
    const i = header.findIndex((h) => rx.test(h));
    return i >= 0 ? i : Math.max(0, Math.min(k, header.length - 1));
  }) as Cols;
}

export function applyRules(rows: Row[], r: Rules) {
  const out: OutRow[] = [];
  const seen = new Set<string>();
  let zero = 0;
  let dup = 0;

  for (const row of rows.slice(r.skip + 1)) {
    const sku = (row[r.cols[0]] ?? "").trim();
    const qty = Math.round(num(row[r.cols[3]]));
    if (r.dropZero && qty <= 0) {
      zero++;
      continue;
    }
    if (r.dropDup && sku && seen.has(sku)) {
      dup++;
      continue;
    }
    seen.add(sku);
    out.push({
      sku,
      title: (row[r.cols[1]] ?? "").trim(),
      price: roundPrice(num(row[r.cols[2]]) * r.rate * (1 + r.markup / 100), r.rounding),
      qty,
    });
  }
  return { out, zero, dup };
}

const cell = (v: string | number) => {
  const s = String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

export function toCsv(out: OutRow[]): string {
  const head = "Variant SKU,Title,Variant Price,Variant Inventory Qty";
  return [head, ...out.map((r) => [r.sku, r.title, r.price.toFixed(2), r.qty].map(cell).join(","))].join("\n");
}
