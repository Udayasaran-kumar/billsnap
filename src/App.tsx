import { useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import { DeviceAi } from './DeviceAi.tsx';
import { Dashboard } from './Dashboard.tsx';
import { Snap } from './Snap.tsx';
import type { Mode } from './extract.ts';
import { firebaseConfigured, watchUser } from './firebase.ts';
import { deleteExpense, saveExpense, watchExpenses, type SavedExpense } from './store.ts';

export function App() {
  const [mode, setMode] = useState<Mode>('private');
  const [, setDeviceReady] = useState(false);
  const [user, setUser] = useState<User | null | undefined>(undefined);
  const [list, setList] = useState<SavedExpense[]>([]);

  useEffect(() => (firebaseConfigured ? watchUser(setUser) : undefined), []);
  useEffect(() => (user ? watchExpenses(user.uid, setList) : undefined), [user]);

  return (
    <main>
      <header>
        <h1>BillSnap</h1>
        <p>Snap a bill. AI on your own device turns it into a GST-ready expense.</p>
      </header>
      {!firebaseConfigured ? (
        <section className="card"><h2>Setup needed</h2><p className="muted">Add your Firebase web config to <code>.env.local</code> (see <code>.env.example</code>).</p></section>
      ) : (
        <>
          <DeviceAi mode={mode} onMode={setMode} onReady={setDeviceReady} />
          <Snap mode={mode} onSave={async (r, source) => { if (!user) throw new Error('Not signed in yet.'); await saveExpense(user.uid, r, source); }} />
          {user === null && <p className="error">Couldn't sign in to save expenses. Check that Anonymous sign-in is enabled in Firebase.</p>}
          {user && <Dashboard list={list} onDelete={(id) => deleteExpense(user.uid, id)} />}
        </>
      )}
      <footer>BillSnap never stores your photos. In Private mode they never leave this device; in Smart mode, a bill your device can't read is sent to Gemini in the cloud. Only the fields you confirm are saved, to a list only you can see.</footer>
    </main>
  );
}
