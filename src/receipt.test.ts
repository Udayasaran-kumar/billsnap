import assert from 'node:assert/strict';
import { test } from 'node:test';
import { checkReceipt, isValidGstin, normalizeReceipt, suggestGstinFix } from './receipt.ts';

test('accepts a GSTIN with a correct checksum and rejects a changed one', () => {
  assert.equal(isValidGstin('27AAPFU0939F1ZV'), true);
  assert.equal(isValidGstin('27aapfu0939f1zv'), true);
  assert.equal(isValidGstin('27AAPFU0939F1ZW'), false);
  assert.equal(isValidGstin('27AAPFU0939F1Z'), false);
});

test('normalizes model output: strings to numbers, unknown enums, bad dates', () => {
  const r = normalizeReceipt({
    vendorName: ' Chai Point ',
    currency: 'inr',
    items: [{ description: 'Masala chai', quantity: '2', amount: '₹120.00' }, { description: 42 }],
    subtotal: 120,
    cgst: '3',
    sgst: 3,
    igst: 0,
    total: '126',
    category: 'Snacks',
    paymentMethod: 'UPI',
    date: '17/11/2026',
  });
  assert.equal(r.vendorName, 'Chai Point');
  assert.equal(r.currency, 'INR');
  assert.deepEqual(r.items, [{ description: 'Masala chai', amount: 120, quantity: 2 }]);
  assert.equal(r.total, 126);
  assert.equal(r.cgst, 3);
  assert.equal(r.igst, undefined);
  assert.equal(r.category, 'Other');
  assert.equal(r.paymentMethod, 'UPI');
  assert.equal(r.date, undefined);
});

test('throws when there is no usable total', () => {
  assert.throws(() => normalizeReceipt({ vendorName: 'X', items: [] }), /No total/);
  assert.throws(() => normalizeReceipt('nope'), /did not return/);
});

test('flags amounts that do not add up and an invalid GSTIN', () => {
  const issues = checkReceipt({
    vendorName: 'Shop',
    vendorGstin: '27AAPFU0939F1ZW',
    currency: 'INR',
    items: [{ description: 'A', amount: 100 }],
    subtotal: 100,
    cgst: 9,
    sgst: 9,
    total: 150,
    category: 'Other',
    date: '2026-11-17',
  });
  assert.ok(issues.some((i) => i.includes('checksum')));
  assert.ok(issues.some((i) => i.includes('118.00')));
});

test('a consistent bill raises no issues', () => {
  assert.deepEqual(
    checkReceipt({
      vendorName: 'Shop',
      vendorGstin: '27AAPFU0939F1ZV',
      currency: 'INR',
      items: [{ description: 'A', amount: 100 }],
      subtotal: 100,
      cgst: 9,
      sgst: 9,
      total: 118,
      category: 'Office supplies',
      date: '2026-11-17',
    }),
    [],
  );
});

test('suggests the one GSTIN that fixes a misread character', () => {
  // Gemini Nano read the 1 in 29AAKFS1234K1ZX as an I in testing.
  assert.equal(suggestGstinFix('29AAKFSI234K1ZX'), '29AAKFS1234K1ZX');
  assert.equal(suggestGstinFix('27AAPFUO939F1ZV'), '27AAPFU0939F1ZV');
  assert.equal(suggestGstinFix('27AAPFU0939F1ZV'), undefined);
  assert.equal(suggestGstinFix('nonsense'), undefined);
});

test('flags a date with a likely misread year', () => {
  const base = { vendorName: 'HP', currency: 'INR', items: [], total: 1500, category: 'Fuel' as const };
  const today = new Date('2026-11-22T10:00:00');
  // Gemini Nano read 20/11/2026 as 2021-11-20 in testing.
  assert.ok(checkReceipt({ ...base, date: '2021-11-20' }, today).some((i) => i.includes('more than a year ago')));
  assert.ok(checkReceipt({ ...base, date: '2027-11-20' }, today).some((i) => i.includes('in the future')));
  assert.deepEqual(checkReceipt({ ...base, date: '2026-11-20' }, today), []);
});
