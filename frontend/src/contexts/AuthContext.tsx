import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { auth } from '../config/firebase';
import { getUserSettings, upsertUserSettings } from '../services/firestore';
import {
  GoogleAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  signInAnonymously,
  updateProfile
} from 'firebase/auth';

interface AppUser {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  isAnonymous: boolean;
  emailVerified: boolean;
}

interface AuthContextValue {
  user: AppUser | null;
  loading: boolean;
  error: string | null;
  signInGoogle: () => Promise<void>;
  signInEmail: (email: string, password: string) => Promise<void>;
  signUpEmail: (email: string, password: string, displayName?: string) => Promise<void>;
  signOut: () => Promise<void>;
  signInAnon: () => Promise<void>;
  clearError: () => void;
  updateUserProfile: (data: { displayName?: string; photoURL?: string }) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // If Firebase is not initialized (placeholder config), skip auth
    if (!auth) {
      setLoading(false);
      return;
    }

    const unsub = onAuthStateChanged(auth, (fbUser) => {
      if (fbUser) {
        setUser({
          uid: fbUser.uid,
          email: fbUser.email,
          displayName: fbUser.displayName,
          photoURL: fbUser.photoURL,
          isAnonymous: fbUser.isAnonymous,
          emailVerified: fbUser.emailVerified,
        });
      } else {
        setUser(null);
      }
      setLoading(false);
    });
    return unsub;
  }, []);

  // One-time migration of legacy localStorage settings into Firestore userSettings
  useEffect(() => {
    async function migrate() {
      if (!user || user.isAnonymous) return; // skip anonymous for now
      const flagKey = 'settings_migrated_v1';
      if (localStorage.getItem(flagKey) === 'true') return; // already migrated
      try {
        const existing = await getUserSettings(user.uid);
        if (existing) {
          localStorage.setItem(flagKey, 'true');
          return; // nothing to do
        }
        // Gather local settings (fallbacks per README conventions)
        const temperatureUnit = (localStorage.getItem('weatherapp_units') === 'imperial') ? 'fahrenheit' : 'celsius';
        const windSpeedUnit = (localStorage.getItem('weatherapp_units') === 'imperial') ? 'mph' : 'kmh';
        const pressureUnit = (localStorage.getItem('pressureUnit') as any) || 'hPa';
        const theme = (localStorage.getItem('weatherapp_theme') as any) || 'auto';
        const language = (document.documentElement.lang === 'ru') ? 'ru' : 'en';
        const city = localStorage.getItem('weatherapp_city');
        await upsertUserSettings(user.uid, {
          temperatureUnit,
          windSpeedUnit,
          pressureUnit,
          theme,
          language,
          // We could store city into a separate collection; for now just mark locationPermission if city exists
          locationPermission: !!city,
        });
        localStorage.setItem(flagKey, 'true');
        // Optionally remove old keys later (not now to avoid user surprise)
      } catch (e) {
        console.warn('Settings migration failed:', e);
      }
    }
    migrate();
  }, [user]);

  const wrap = async (fn: () => Promise<void>) => {
    if (!auth) {
      setError('Firebase не настроен. Добавьте ключи в .env.local');
      throw new Error('Firebase not configured');
    }
    try { setError(null); await fn(); } catch (e: any) { setError(e.message || String(e)); throw e; }
  };

  const signInGoogle = useCallback(() => wrap(async () => {
    if (!auth) return;
    const provider = new GoogleAuthProvider();
    await signInWithPopup(auth, provider);
  }), []);

  const signInEmail = useCallback((email: string, password: string) => wrap(async () => {
    if (!auth) return;
    await signInWithEmailAndPassword(auth, email, password);
  }), []);

  const signUpEmail = useCallback((email: string, password: string, displayName?: string) => wrap(async () => {
    if (!auth) return;
    const res = await createUserWithEmailAndPassword(auth, email, password);
    if (displayName) await updateProfile(res.user, { displayName });
  }), []);

  const signOut = useCallback(() => wrap(async () => { if (auth) await firebaseSignOut(auth); }), []);
  const signInAnon = useCallback(() => wrap(async () => { if (auth) await signInAnonymously(auth); }), []);
  const clearError = () => setError(null);

  const updateUserProfile = useCallback((data: { displayName?: string; photoURL?: string }) => wrap(async () => {
    if (!auth?.currentUser) throw new Error('No user');
    await updateProfile(auth.currentUser, data);
    setUser(u => u ? { ...u, ...data } : u);
  }), []);

  const value: AuthContextValue = {
    user,
    loading,
    error,
    signInGoogle,
    signInEmail,
    signUpEmail,
    signOut,
    signInAnon,
    clearError,
    updateUserProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
