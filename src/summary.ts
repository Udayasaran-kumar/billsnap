import { totalTax, type Receipt } from './receipt.ts';

/** Monthly totals and a CSV an accountant can open. Pure, so it is tested without Firebase. */

export interface MonthSummary {
  month: string;
  count: number;
  spent: number;
  gst: number;
  byCategory: { category: string; amount: number }[];
}

type Dated = Receipt & { month: string };

export function summarize(list: Dated[], month: string): MonthSummary {
  const inMonth = list.filter((e) => e.month === month);
  const byCategory = new Map<string, number>();
  for (const e of inMonth) byCategory.set(e.category, (byCategory.get(e.category) ?? 0) + e.total);
  const round = (n: number) => Math.round(n * 100) / 100;
  return {
    month,
    count: inMonth.length,
    spent: round(inMonth.reduce((s, e) => s + e.total, 0)),
    gst: round(inMonth.reduce((s, e) => s + totalTax(e), 0)),
    byCategory: [...byCategory].map(([category, amount]) => ({ category, amount: round(amount) })).sort((a, b) => b.amount - a.amount),
  };
}

const cell = (value: unknown): string => {
  const text = value === undefined || value === null ? '' : String(value);
  // Quote everything, and stop spreadsheets running text that looks like a formula.
  const safe = /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
  return `"${safe.replace(/"/g, '""')}"`;
};

export function toCsv(list: Dated[]): string {
  const header = ['Date', 'Vendor', 'GSTIN', 'Invoice', 'Category', 'Payment', 'Subtotal', 'CGST', 'SGST', 'IGST', 'Cess', 'Total', 'Currency'];
  const rows = list.map((e) =>
    [e.date, e.vendorName, e.vendorGstin, e.invoiceNumber, e.category, e.paymentMethod, e.subtotal, e.cgst, e.sgst, e.igst, e.cess, e.total, e.currency].map(cell).join(','),
  );
  return [header.map(cell).join(','), ...rows].join('\r\n');
}
