import { useMemo, useState } from 'react';
import type { SavedExpense } from './store.ts';
import { summarize, toCsv } from './summary.ts';

const thisMonth = () => new Date().toISOString().slice(0, 7);
const inr = (n: number) => n.toLocaleString('en-IN', { maximumFractionDigits: 2, minimumFractionDigits: 2 });

/** Monthly spend, GST paid (useful for input tax credit) and the saved list, with CSV export. */
export function Dashboard({ list, onDelete }: { list: SavedExpense[]; onDelete: (id: string) => void }) {
  const months = useMemo(() => [...new Set([thisMonth(), ...list.map((e) => e.month)])].sort().reverse(), [list]);
  const [month, setMonth] = useState(thisMonth());
  const s = summarize(list, month);
  const shown = list.filter((e) => e.month === month);
  const max = Math.max(1, ...s.byCategory.map((c) => c.amount));

  const exportCsv = () => {
    const url = URL.createObjectURL(new Blob([toCsv(shown)], { type: 'text/csv' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: `billsnap-${month}.csv` });
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="card">
      <div className="dash-head">
        <h2>Your expenses</h2>
        <select value={month} onChange={(e) => setMonth(e.target.value)} aria-label="Month">
          {months.map((m) => <option key={m} value={m}>{new Date(`${m}-01T00:00`).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}</option>)}
        </select>
      </div>
      <div className="stats">
        <div><small>Spent</small><strong>₹{inr(s.spent)}</strong></div>
        <div><small>GST paid</small><strong>₹{inr(s.gst)}</strong></div>
        <div><small>Bills</small><strong>{s.count}</strong></div>
      </div>
      {s.byCategory.length > 0 && (
        <ul className="bars">
          {s.byCategory.map((c) => (
            <li key={c.category}><span>{c.category}</span><i style={{ width: `${(c.amount / max) * 100}%` }} /><b>₹{inr(c.amount)}</b></li>
          ))}
        </ul>
      )}
      {shown.length === 0 ? (
        <p className="muted">No bills saved for this month yet.</p>
      ) : (
        <>
          <ul className="expenses">
            {shown.map((e) => (
              <li key={e.id}>
                <div>
                  <strong>{e.vendorName}</strong>
                  <small>{e.date ?? 'No date'} · {e.category} · <span className={e.source === 'on_device' ? 'src-device' : 'src-cloud'}>{e.source === 'on_device' ? 'read on device' : 'read in cloud'}</span></small>
                </div>
                <b>₹{inr(e.total)}</b>
                <button className="ghost small" onClick={() => onDelete(e.id)} aria-label={`Delete ${e.vendorName}`}>Delete</button>
              </li>
            ))}
          </ul>
          <button className="secondary" onClick={exportCsv}>Export {month} as CSV</button>
        </>
      )}
    </section>
  );
}
