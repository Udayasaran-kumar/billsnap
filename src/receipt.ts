/**
 * The expense BillSnap extracts from a bill, and the checks that don't trust
 * the AI: a GSTIN checksum and whether the amounts add up. Pure functions, so
 * they run in tests without a browser.
 */

export const CATEGORIES = [
  'Food & dining',
  'Groceries',
  'Travel',
  'Fuel',
  'Office supplies',
  'Software & subscriptions',
  'Utilities',
  'Rent',
  'Medical',
  'Other',
] as const;
export type Category = (typeof CATEGORIES)[number];

export const PAYMENT_METHODS = ['Cash', 'Card', 'UPI', 'Bank transfer', 'Unknown'] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export interface LineItem {
  description: string;
  quantity?: number;
  amount: number;
}

export interface Receipt {
  vendorName: string;
  vendorGstin?: string;
  invoiceNumber?: string;
  /** YYYY-MM-DD */
  date?: string;
  currency: string;
  items: LineItem[];
  subtotal?: number;
  cgst?: number;
  sgst?: number;
  igst?: number;
  cess?: number;
  total: number;
  category: Category;
  paymentMethod?: PaymentMethod;
}

/** The schema the model must follow, as plain JSON Schema (works on-device and in the cloud). */
export const receiptJsonSchema = {
  type: 'object',
  properties: {
    vendorName: { type: 'string', description: 'Shop or company that issued the bill' },
    vendorGstin: { type: 'string', description: "Seller's 15-character GSTIN, if printed" },
    invoiceNumber: { type: 'string' },
    date: { type: 'string', description: 'Bill date as YYYY-MM-DD' },
    currency: { type: 'string', description: 'ISO code, e.g. INR' },
    items: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          description: { type: 'string' },
          quantity: { type: 'number' },
          amount: { type: 'number', description: 'Line total' },
        },
        required: ['description', 'amount'],
      },
    },
    subtotal: { type: 'number', description: 'Total before tax' },
    cgst: { type: 'number' },
    sgst: { type: 'number' },
    igst: { type: 'number' },
    cess: { type: 'number' },
    total: { type: 'number', description: 'Grand total paid' },
    category: { type: 'string', enum: [...CATEGORIES] },
    paymentMethod: { type: 'string', enum: [...PAYMENT_METHODS] },
  },
  required: ['vendorName', 'currency', 'items', 'total', 'category'],
} as const;

const GSTIN_CHARS = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const GSTIN_SHAPE = /^[0-3][0-9][A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;

/** Whether a GSTIN has the right shape and its last character matches the official checksum. */
export function isValidGstin(raw: string): boolean {
  const gstin = raw.trim().toUpperCase();
  if (!GSTIN_SHAPE.test(gstin)) return false;
  let sum = 0;
  for (let i = 0; i < 14; i++) {
    const product = GSTIN_CHARS.indexOf(gstin[i]!) * (i % 2 === 0 ? 1 : 2);
    sum += Math.floor(product / 36) + (product % 36);
  }
  return GSTIN_CHARS[(36 - (sum % 36)) % 36] === gstin[14];
}

const money = (value: unknown): number | undefined => {
  const n = typeof value === 'string' ? Number(value.replace(/[^0-9.-]/g, '')) : Number(value);
  return Number.isFinite(n) ? Math.round(n * 100) / 100 : undefined;
};

/** Turns whatever the model returned into a well-formed Receipt, or throws if it is unusable. */
export function normalizeReceipt(value: unknown): Receipt {
  if (typeof value !== 'object' || value === null) throw new Error('The AI did not return a bill.');
  const v = value as Record<string, unknown>;
  const total = money(v.total);
  if (total === undefined) throw new Error('No total found on this bill.');
  const items = Array.isArray(v.items)
    ? v.items.flatMap((item): LineItem[] => {
        const i = item as Record<string, unknown>;
        const amount = money(i?.amount);
        return typeof i?.description === 'string' && amount !== undefined
          ? [{ description: i.description.trim(), amount, ...(money(i.quantity) !== undefined ? { quantity: money(i.quantity) } : {}) }]
          : [];
      })
    : [];
  const category = CATEGORIES.includes(v.category as Category) ? (v.category as Category) : 'Other';
  const paymentMethod = PAYMENT_METHODS.includes(v.paymentMethod as PaymentMethod) ? (v.paymentMethod as PaymentMethod) : undefined;
  const text = (key: string) => (typeof v[key] === 'string' && (v[key] as string).trim() ? (v[key] as string).trim() : undefined);
  const date = text('date');
  const receipt: Receipt = {
    vendorName: text('vendorName') ?? 'Unknown vendor',
    currency: (text('currency') ?? 'INR').toUpperCase(),
    items,
    total,
    category,
  };
  const gstin = text('vendorGstin')?.toUpperCase().replace(/\s/g, '');
  if (gstin) receipt.vendorGstin = gstin;
  const invoiceNumber = text('invoiceNumber');
  if (invoiceNumber) receipt.invoiceNumber = invoiceNumber;
  if (date && /^\d{4}-\d{2}-\d{2}$/.test(date)) receipt.date = date;
  for (const key of ['subtotal', 'cgst', 'sgst', 'igst', 'cess'] as const) {
    const amount = money(v[key]);
    if (amount !== undefined && amount !== 0) receipt[key] = amount;
  }
  if (paymentMethod) receipt.paymentMethod = paymentMethod;
  return receipt;
}

export const totalTax = (r: Receipt): number => Math.round(((r.cgst ?? 0) + (r.sgst ?? 0) + (r.igst ?? 0) + (r.cess ?? 0)) * 100) / 100;

/** Plain-language problems a person should look at before saving. */
export function checkReceipt(r: Receipt): string[] {
  const issues: string[] = [];
  if (r.vendorGstin && !isValidGstin(r.vendorGstin)) issues.push(`GSTIN ${r.vendorGstin} fails the GST checksum. Check it against the bill.`);
  if (r.cgst !== undefined && r.sgst !== undefined && Math.abs(r.cgst - r.sgst) > 0.01) issues.push('CGST and SGST are usually equal. One may be misread.');
  if ((r.cgst || r.sgst) && r.igst) issues.push('A bill has either CGST + SGST or IGST, not both.');
  if (r.subtotal !== undefined) {
    const expected = Math.round((r.subtotal + totalTax(r)) * 100) / 100;
    if (Math.abs(expected - r.total) > 1) issues.push(`Subtotal plus tax is ${expected.toFixed(2)}, but the total is ${r.total.toFixed(2)}.`);
  }
  if (r.items.length > 0 && r.subtotal !== undefined) {
    const itemsSum = r.items.reduce((sum, item) => sum + item.amount, 0);
    if (Math.abs(itemsSum - r.subtotal) > 1 && Math.abs(itemsSum - r.total) > 1) issues.push(`The items add up to ${itemsSum.toFixed(2)}, which matches neither the subtotal nor the total.`);
  }
  if (!r.date) issues.push('No date found. Add it so the expense lands in the right month.');
  return issues;
}
