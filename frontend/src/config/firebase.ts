import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { initializeFirestore, persistentLocalCache } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import { getAnalytics, isSupported as analyticsSupported } from 'firebase/analytics';

// Firebase config from Vite env vars. Never commit real values: use frontend/.env.local.
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID,
};

// Check if Firebase is configured with real values (not placeholders)
const hasPlaceholders = Object.values(firebaseConfig).some(
  v => !v || v.includes('your-') || v.includes('123456')
);

// Helpful explicit check to avoid cryptic auth/invalid-api-key.
const missingKeys = Object.entries(firebaseConfig)
  .filter(([, v]) => !v || typeof v !== 'string')
  .map(([k]) => k);

// Only throw if keys are completely missing, not if they're placeholders
if (missingKeys.length && !hasPlaceholders) {
  throw new Error(
    `[Firebase config] Отсутствуют переменные окружения: ${missingKeys.join(', ')}. ` +
    'Добавьте их в файл frontend/.env.local в формате VITE_FIREBASE_...=value. ' +
    'Пример:\nVITE_FIREBASE_API_KEY=...\nVITE_FIREBASE_AUTH_DOMAIN=...\nVITE_FIREBASE_PROJECT_ID=...'
  );
}

// Initialize Firebase only if we have real config (not placeholders)
export const app = hasPlaceholders ? null : initializeApp(firebaseConfig);
export const auth = app ? getAuth(app) : null;
export const db = app ? initializeFirestore(app, {
  localCache: persistentLocalCache({ tabManager: undefined })
}) : null;
export const storage = app ? getStorage(app) : null;

// Analytics only if supported (SSR / dev may lack window).
export async function initAnalytics() {
  if (!app) return null; // Firebase not initialized
  try {
    if (await analyticsSupported()) {
      return getAnalytics(app);
    }
  } catch (e) {
    console.warn('Analytics init skipped:', e);
  }
  return null;
}
