import { initializeApp, type FirebaseApp } from 'firebase/app';
import { initializeAppCheck, ReCaptchaEnterpriseProvider } from 'firebase/app-check';
import { getAI, GoogleAIBackend, type AI } from 'firebase/ai';
import { getAuth, onAuthStateChanged, signInAnonymously, type User } from 'firebase/auth';
import { getFirestore, type Firestore } from 'firebase/firestore';

/**
 * One Firebase app for BillSnap. App Check is required by Firebase AI Logic:
 * Fraud Defense (reCAPTCHA Enterprise) on the hosted site, and a debug token on localhost.
 */

const env = import.meta.env;

export const firebaseConfigured = Boolean(
  env.VITE_FIREBASE_API_KEY && env.VITE_FIREBASE_PROJECT_ID && env.VITE_FIREBASE_APP_ID && env.VITE_RECAPTCHA_SITE_KEY,
);

let services: { app: FirebaseApp; ai: AI; db: Firestore } | null = null;

export function firebase() {
  if (!firebaseConfigured) throw new Error('Firebase is not configured. See .env.example.');
  if (services) return services;
  const app = initializeApp({
    apiKey: env.VITE_FIREBASE_API_KEY,
    authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: env.VITE_FIREBASE_PROJECT_ID,
    appId: env.VITE_FIREBASE_APP_ID,
  });
  if (env.DEV && env.VITE_APPCHECK_DEBUG === 'true') {
    // Prints a debug token in the console; register it in Firebase console > App Check.
    (self as unknown as { FIREBASE_APPCHECK_DEBUG_TOKEN: boolean }).FIREBASE_APPCHECK_DEBUG_TOKEN = true;
  }
  initializeAppCheck(app, {
    provider: new ReCaptchaEnterpriseProvider(env.VITE_RECAPTCHA_SITE_KEY),
    isTokenAutoRefreshEnabled: true,
  });
  services = { app, ai: getAI(app, { backend: new GoogleAIBackend() }), db: getFirestore(app) };
  return services;
}

/** Signs in anonymously, so each browser keeps its own private expense list. */
export function watchUser(onUser: (user: User | null) => void): () => void {
  const auth = getAuth(firebase().app);
  const stop = onAuthStateChanged(auth, (user) => {
    if (user) onUser(user);
    else signInAnonymously(auth).catch(() => onUser(null));
  });
  return stop;
}
