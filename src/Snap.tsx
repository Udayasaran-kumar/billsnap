import { useRef, useState } from 'react';
import { extractReceipt, imageToJpegPart, type Extraction, type Mode } from './extract.ts';
import { CATEGORIES, checkReceipt, PAYMENT_METHODS, suggestGstinFix, totalTax, type Receipt } from './receipt.ts';

type Image = Awaited<ReturnType<typeof imageToJpegPart>>;

/** Pick or photograph a bill, read it with hybrid AI, then review and save the fields. */
export function Snap({ mode, onSave }: { mode: Mode; onSave: (r: Receipt, source: Extraction['source']) => Promise<void> }) {
  const input = useRef<HTMLInputElement>(null);
  const [image, setImage] = useState<Image | null>(null);
  const [busy, setBusy] = useState<'reading' | 'saving' | null>(null);
  const [result, setResult] = useState<Extraction | null>(null);
  const [draft, setDraft] = useState<Receipt | null>(null);
  const [error, setError] = useState<string | null>(null);

  const choose = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    setResult(null);
    setDraft(null);
    try {
      setImage(await imageToJpegPart(file));
    } catch {
      setError("This browser can't open that file. Use a JPEG or PNG photo of the bill.");
    }
  };

  const read = async () => {
    if (!image) return;
    setBusy('reading');
    setError(null);
    try {
      const extraction = await extractReceipt(image.part, mode);
      setResult(extraction);
      setDraft(extraction.receipt);
    } catch (e) {
      const message = e instanceof Error ? e.message : String(e);
      setError(
        mode === 'private' && /device|available|LanguageModel/i.test(message)
          ? 'On-device AI is not ready yet. Download it above, or switch to Smart mode.'
          : `Couldn't read this bill: ${message}`,
      );
    } finally {
      setBusy(null);
    }
  };

  const save = async () => {
    if (!draft || !result) return;
    setBusy('saving');
    try {
      await onSave(draft, result.source);
      setImage(null);
      setResult(null);
      setDraft(null);
      if (input.current) input.current.value = '';
    } catch (e) {
      setError(`Couldn't save: ${e instanceof Error ? e.message : String(e)}`);
    } finally {
      setBusy(null);
    }
  };

  const set = <K extends keyof Receipt>(key: K, value: Receipt[K] | undefined) =>
    setDraft((d) => {
      if (!d) return d;
      const next = { ...d };
      if (value === undefined || value === '' || (typeof value === 'number' && Number.isNaN(value))) delete next[key];
      else next[key] = value;
      return next;
    });
  const num = (value: string) => (value.trim() === '' ? undefined : Number(value));
  const issues = draft ? checkReceipt(draft) : [];
  const gstinFix = draft?.vendorGstin ? suggestGstinFix(draft.vendorGstin) : undefined;

  return (
    <section className="card">
      <h2>Snap a bill</h2>
      <label className={`drop ${image ? 'has-image' : ''}`}>
        <input ref={input} type="file" accept="image/*" capture="environment" onChange={(e) => choose(e.target.files?.[0])} />
        {image ? <img src={image.previewUrl} alt="The bill you chose" /> : <span>Take a photo or choose an image of a bill</span>}
      </label>
      {image && !result && (
        <button className="primary" onClick={read} disabled={busy !== null}>
          {busy === 'reading' ? (mode === 'private' ? 'Reading on your device…' : 'Reading…') : 'Read this bill'}
        </button>
      )}
      {error && <p className="error">{error}</p>}

      {result && draft && (
        <div className="review">
          <p className={`pill ${result.source === 'on_device' ? 'pill-device' : 'pill-cloud'}`}>
            {result.source === 'on_device'
              ? `Read on your device in ${result.seconds}s. The photo never left this browser.`
              : `Read by Gemini in the cloud in ${result.seconds}s, because on-device AI wasn't available.`}
          </p>
          <div className="grid">
            <label>Vendor<input value={draft.vendorName} onChange={(e) => set('vendorName', e.target.value)} /></label>
            <label>Date<input type="date" value={draft.date ?? ''} onChange={(e) => set('date', e.target.value || undefined)} /></label>
            <label>GSTIN<input value={draft.vendorGstin ?? ''} onChange={(e) => set('vendorGstin', e.target.value.toUpperCase() || undefined)} /></label>
            <label>Invoice no.<input value={draft.invoiceNumber ?? ''} onChange={(e) => set('invoiceNumber', e.target.value || undefined)} /></label>
            <label>Category
              <select value={draft.category} onChange={(e) => set('category', e.target.value as Receipt['category'])}>
                {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </label>
            <label>Payment
              <select value={draft.paymentMethod ?? ''} onChange={(e) => set('paymentMethod', (e.target.value || undefined) as Receipt['paymentMethod'])}>
                <option value="">Not shown</option>
                {PAYMENT_METHODS.map((p) => <option key={p}>{p}</option>)}
              </select>
            </label>
            <label>Subtotal<input inputMode="decimal" value={draft.subtotal ?? ''} onChange={(e) => set('subtotal', num(e.target.value))} /></label>
            <label>CGST<input inputMode="decimal" value={draft.cgst ?? ''} onChange={(e) => set('cgst', num(e.target.value))} /></label>
            <label>SGST<input inputMode="decimal" value={draft.sgst ?? ''} onChange={(e) => set('sgst', num(e.target.value))} /></label>
            <label>IGST<input inputMode="decimal" value={draft.igst ?? ''} onChange={(e) => set('igst', num(e.target.value))} /></label>
            <label className="total">Total ({draft.currency})<input inputMode="decimal" value={draft.total} onChange={(e) => set('total', num(e.target.value) ?? 0)} /></label>
          </div>
          {draft.items.length > 0 && (
            <details>
              <summary>{draft.items.length} line item{draft.items.length === 1 ? '' : 's'} · tax {totalTax(draft).toFixed(2)}</summary>
              <ul className="items">{draft.items.map((it, i) => <li key={i}><span>{it.quantity ? `${it.quantity} × ` : ''}{it.description}</span><span>{it.amount.toFixed(2)}</span></li>)}</ul>
            </details>
          )}
          {issues.length > 0 && (
            <div className="issues" role="group" aria-label="Please check">
              <ul>{issues.map((i) => <li key={i}>{i}</li>)}</ul>
              {gstinFix && <button className="secondary small" onClick={() => set('vendorGstin', gstinFix)}>Use {gstinFix}</button>}
            </div>
          )}
          <div className="actions">
            <button className="primary" onClick={save} disabled={busy !== null}>{busy === 'saving' ? 'Saving…' : 'Save expense'}</button>
            <button className="ghost" onClick={() => { setResult(null); setDraft(null); }}>Discard</button>
          </div>
        </div>
      )}
    </section>
  );
}
