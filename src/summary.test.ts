import assert from 'node:assert/strict';
import { test } from 'node:test';
import { summarize, toCsv } from './summary.ts';

const base = { currency: 'INR', items: [], category: 'Food & dining' as const };

test('sums one month only, with GST and categories', () => {
  const list = [
    { ...base, vendorName: 'A', total: 118, cgst: 9, sgst: 9, month: '2026-11' },
    { ...base, vendorName: 'B', total: 50, category: 'Fuel' as const, month: '2026-11' },
    { ...base, vendorName: 'C', total: 999, month: '2026-10' },
  ];
  const s = summarize(list, '2026-11');
  assert.equal(s.count, 2);
  assert.equal(s.spent, 168);
  assert.equal(s.gst, 18);
  assert.deepEqual(s.byCategory, [{ category: 'Food & dining', amount: 118 }, { category: 'Fuel', amount: 50 }]);
});

test('CSV quotes values and neutralises formula-like text', () => {
  const csv = toCsv([{ ...base, vendorName: '=HYPERLINK("x")', total: 10, month: '2026-11' }]);
  assert.ok(csv.includes(`"'=HYPERLINK(""x"")"`));
  assert.equal(csv.split('\r\n').length, 2);
});
