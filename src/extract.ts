import { getGenerativeModel, InferenceMode, type GenerativeModel } from 'firebase/ai';
import { firebase } from './firebase.ts';
import { normalizeReceipt, receiptJsonSchema, CATEGORIES, type Receipt } from './receipt.ts';

/**
 * Reads a bill with Firebase AI Logic hybrid inference. Private mode never
 * leaves the device (ONLY_ON_DEVICE); Smart mode tries Gemini Nano in Chrome
 * first and falls back to cloud Gemini (PREFER_ON_DEVICE).
 */

export type Mode = 'private' | 'smart';
export type ImagePart = { type: 'inlineData'; inlineData: { data: string; mimeType: string } };
export type Source = 'on_device' | 'in_cloud';

export interface Extraction {
  receipt: Receipt;
  source: Source;
  seconds: number;
}

const PROMPT = `You read shop bills, restaurant bills and GST invoices from India and elsewhere.
Extract the bill in the picture as JSON that matches the schema.
- Amounts are plain numbers, without currency symbols or commas.
- items: each purchased line with its line total.
- subtotal: the amount before tax. cgst, sgst, igst, cess: tax amounts in money, not percentages. Leave out taxes that are not printed.
- total: the final amount paid.
- date: the bill date as YYYY-MM-DD.
- vendorGstin: the seller's 15-character GSTIN exactly as printed.
- category: the best fit from ${CATEGORIES.join(', ')}.
- Read digits carefully: a GSTIN is 2 digits, 5 letters, 4 digits, 1 letter, then 3 more characters; the year is four digits, as printed (for example 20/11/2026 is 2026-11-20).
- If something is not on the bill, leave it out. Never invent values.`;

const models = new Map<Mode, GenerativeModel>();

export function modelFor(mode: Mode): GenerativeModel {
  const existing = models.get(mode);
  if (existing) return existing;
  const model = getGenerativeModel(firebase().ai, {
    mode: mode === 'private' ? InferenceMode.ONLY_ON_DEVICE : InferenceMode.PREFER_ON_DEVICE,
    inCloudParams: {
      // The documented default cloud fallback for hybrid inference.
      model: 'gemini-3.5-flash-lite',
      generationConfig: { responseMimeType: 'application/json', responseSchema: receiptJsonSchema as never, temperature: 0.1 },
    },
    onDeviceParams: {
      createOptions: {
        expectedInputs: [{ type: 'text', languages: ['en'] }, { type: 'image' }],
        expectedOutputs: [{ type: 'text', languages: ['en'] }],
      },
      promptOptions: { responseConstraint: receiptJsonSchema },
    },
  });
  models.set(mode, model);
  return model;
}

export type DeviceStatus = 'available' | 'downloadable' | 'downloading' | 'unavailable' | 'unsupported';

/** What Chrome's built-in model can do on this machine, without starting a download. */
export async function deviceStatus(): Promise<DeviceStatus> {
  const lm = (self as unknown as { LanguageModel?: { availability(o?: object): Promise<string> } }).LanguageModel;
  if (!lm) return 'unsupported';
  try {
    const status = await lm.availability({ expectedInputs: [{ type: 'image' }] });
    return (['available', 'downloadable', 'downloading', 'unavailable'].includes(status) ? status : 'unavailable') as DeviceStatus;
  } catch {
    return 'unavailable';
  }
}

/** Must run on a click. Downloads Gemini Nano if needed, reporting progress from 0 to 1. */
export function prepareDeviceModel(onProgress: (fraction: number) => void): Promise<void> {
  return modelFor('private').initializeDeviceModel(onProgress);
}

/** Re-encodes any photo the browser can open as a JPEG of at most 1024 px, which on-device inference accepts. */
export async function imageToJpegPart(file: Blob): Promise<{ part: ImagePart; previewUrl: string }> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1024 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
  return { part: { type: 'inlineData', inlineData: { data: dataUrl.split(',')[1]!, mimeType: 'image/jpeg' } }, previewUrl: dataUrl };
}

export async function extractReceipt(image: ImagePart, mode: Mode): Promise<Extraction> {
  const started = performance.now();
  const result = await modelFor(mode).generateContent([PROMPT, image]);
  const text = result.response.text().replace(/^```(?:json)?\s*|\s*```$/g, '');
  const receipt = normalizeReceipt(JSON.parse(text));
  const source: Source = result.response.inferenceSource === 'on_device' ? 'on_device' : 'in_cloud';
  return { receipt, source, seconds: Math.round((performance.now() - started) / 100) / 10 };
}
