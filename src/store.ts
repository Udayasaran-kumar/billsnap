import { addDoc, collection, deleteDoc, doc, limit, onSnapshot, orderBy, query, serverTimestamp } from 'firebase/firestore';
import { firebase } from './firebase.ts';
import type { Receipt } from './receipt.ts';
import type { Source } from './extract.ts';

/** Saved expenses live under users/{uid}/expenses. Only the fields you confirmed are stored, never the photo. */

export interface SavedExpense extends Receipt {
  id: string;
  source: Source;
  month: string;
}

const expenses = (uid: string) => collection(firebase().db, 'users', uid, 'expenses');

export async function saveExpense(uid: string, receipt: Receipt, source: Source): Promise<void> {
  const month = (receipt.date ?? new Date().toISOString().slice(0, 10)).slice(0, 7);
  await addDoc(expenses(uid), { ...receipt, source, month, createdAt: serverTimestamp() });
}

export function deleteExpense(uid: string, id: string): Promise<void> {
  return deleteDoc(doc(expenses(uid), id));
}

export function watchExpenses(uid: string, onChange: (list: SavedExpense[]) => void): () => void {
  return onSnapshot(query(expenses(uid), orderBy('createdAt', 'desc'), limit(300)), (snap) =>
    onChange(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<SavedExpense, 'id'>) }))),
  );
}
