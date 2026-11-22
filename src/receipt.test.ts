import assert from 'node:assert/strict';
import { test } from 'node:test';
import { checkReceipt, isValidGstin, normalizeReceipt } from './receipt.ts';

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
