import { db } from '../config/firebase';
import {
  doc, getDoc, setDoc, updateDoc, deleteDoc,
  collection, addDoc, getDocs, query, orderBy, limit, where,
  serverTimestamp, writeBatch
} from 'firebase/firestore';
import type {
  UserSettings,
  FavoriteLocation,
  SearchHistoryItem,
  WeatherCacheEntry,
  NotificationSettings
} from '../models/firestore';

// Collections root helpers
const usersCol = () => collection(db, 'users');
const userDoc = (userId: string) => doc(db, 'users', userId);
const favCol = (userId: string) => collection(db, 'users', userId, 'favoriteLocations');
const searchCol = (userId: string) => collection(db, 'users', userId, 'searchHistory');
const notifCol = (userId: string) => collection(db, 'users', userId, 'notifications');
const weatherCacheCol = () => collection(db, 'weatherCache');
const fcmTokensCol = () => collection(db, 'fcmTokens');

// FCM Tokens
export async function saveFcmToken(userId: string, token: string, deviceType: 'web' | 'android' | 'ios'): Promise<void> {
  const ref = doc(fcmTokensCol(), token);
  const snap = await getDoc(ref);
  const base = { userId, deviceType, token, createdAt: serverTimestamp(), lastUsed: serverTimestamp() };
  if (snap.exists()) {
    await updateDoc(ref, { lastUsed: serverTimestamp(), userId, deviceType });
  } else {
    await setDoc(ref, base);
  }
}

export async function touchFcmToken(token: string): Promise<void> {
  const ref = doc(fcmTokensCol(), token);
  try { await updateDoc(ref, { lastUsed: serverTimestamp() }); } catch {}
}

export async function deleteFcmToken(token: string): Promise<void> {
  await deleteDoc(doc(fcmTokensCol(), token));
}

// User Settings
export async function getUserSettings(userId: string): Promise<UserSettings | null> {
  const snap = await getDoc(userDoc(userId));
  return snap.exists() ? (snap.data() as UserSettings) : null;
}

export async function upsertUserSettings(userId: string, data: Partial<UserSettings>): Promise<void> {
  const ref = userDoc(userId);
  const snap = await getDoc(ref);
  if (snap.exists()) {
    await updateDoc(ref, { ...data, updatedAt: serverTimestamp() });
  } else {
    const initial: UserSettings = {
      userId,
      temperatureUnit: 'celsius',
      windSpeedUnit: 'kmh',
      pressureUnit: 'hPa',
      timeFormat: '24h',
      language: 'en',
      theme: 'auto',
      notificationsEnabled: true,
      locationPermission: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      ...data,
    };
    await setDoc(ref, initial);
  }
}

// Favorite Locations
export async function addFavoriteLocation(userId: string, loc: Omit<FavoriteLocation, 'addedAt' | 'order'>): Promise<string> {
  const existing = await getDocs(query(favCol(userId), orderBy('order', 'asc')));
  const order = existing.size;
  const docRef = await addDoc(favCol(userId), { ...loc, addedAt: serverTimestamp(), order });
  return docRef.id;
}

export async function listFavoriteLocations(userId: string): Promise<FavoriteLocation[]> {
  const q = query(favCol(userId), orderBy('order', 'asc'));
  const snap = await getDocs(q);
  return snap.docs.map(d => { const data = d.data() as FavoriteLocation; return { ...data, id: d.id }; });
}

export async function removeFavoriteLocation(userId: string, id: string): Promise<void> {
  await deleteDoc(doc(db, 'users', userId, 'favoriteLocations', id));
  // Reorder remaining in batch
  const remaining = await getDocs(query(favCol(userId), orderBy('order', 'asc')));
  const batch = writeBatch(db);
  remaining.docs.forEach((d, idx) => batch.update(d.ref, { order: idx }));
  await batch.commit();
}

export async function reorderFavoriteLocations(userId: string, orderedIds: string[]): Promise<void> {
  const batch = writeBatch(db);
  orderedIds.forEach((id, idx) => {
    batch.update(doc(db, 'users', userId, 'favoriteLocations', id), { order: idx });
  });
  await batch.commit();
}

// Search History (limit last 20)
export async function addSearchHistory(userId: string, item: Omit<SearchHistoryItem, 'searchedAt'>): Promise<void> {
  await addDoc(searchCol(userId), { ...item, searchedAt: serverTimestamp() });
  const q = query(searchCol(userId), orderBy('searchedAt', 'desc'));
  const snap = await getDocs(q);
  if (snap.size > 20) {
    const excess = snap.docs.slice(20);
    const batch = writeBatch(db);
    excess.forEach(d => batch.delete(d.ref));
    await batch.commit();
  }
}

export async function listSearchHistory(userId: string, max = 20): Promise<SearchHistoryItem[]> {
  const q = query(searchCol(userId), orderBy('searchedAt', 'desc'), limit(max));
  const snap = await getDocs(q);
  return snap.docs.map(d => { const data = d.data() as SearchHistoryItem; return { ...data, id: d.id }; });
}

// Weather Cache (TTL check client side)
export async function getWeatherCache(locationKey: string): Promise<WeatherCacheEntry | null> {
  const ref = doc(weatherCacheCol(), locationKey);
  const snap = await getDoc(ref);
  if (!snap.exists()) return null;
  const data = snap.data() as WeatherCacheEntry;
  const expiresAt = data.expiresAt?.toMillis?.() || 0;
  if (Date.now() > expiresAt) {
    // expired -> cleanup
    await deleteDoc(ref);
    return null;
  }
  return data;
}

export async function setWeatherCache(entry: WeatherCacheEntry, ttlMs: number): Promise<void> {
  const ref = doc(weatherCacheCol(), entry.locationKey);
  const now = Date.now();
  const expires = new Date(now + ttlMs);
  await setDoc(ref, {
    ...entry,
    cachedAt: serverTimestamp(),
    expiresAt: expires,
  });
}

// Notification Settings
export async function setNotificationSettings(userId: string, settings: NotificationSettings): Promise<void> {
  const ref = doc(notifCol(userId), settings.locationId);
  await setDoc(ref, { ...settings });
}

export async function getNotificationSettings(userId: string): Promise<NotificationSettings[]> {
  const snap = await getDocs(notifCol(userId));
  return snap.docs.map(d => d.data() as NotificationSettings);
}

// Update only daily forecast time for a given location settings doc (creates if absent with minimal defaults)
export async function updateDailyForecastTime(userId: string, locationId: string, time: string): Promise<void> {
  const ref = doc(notifCol(userId), locationId);
  const snap = await getDoc(ref);
  if (snap.exists()) {
    await updateDoc(ref, { dailyForecast: { enabled: true, time } });
  } else {
    const defaults: NotificationSettings = {
      locationId,
      dailyForecast: { enabled: true, time },
      severeWeather: { enabled: false, types: [] },
      temperatureAlert: { enabled: false, threshold: 10 },
      precipitation: { enabled: false, advanceMinutes: 30 },
    };
    await setDoc(ref, defaults);
  }
}

// Local settings migration helper
export async function migrateLocalSettings(userId: string, local: Partial<UserSettings>): Promise<void> {
  await upsertUserSettings(userId, local);
}
