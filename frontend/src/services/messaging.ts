import { getApps } from 'firebase/app';
import { getMessaging, getToken, onMessage, isSupported, Messaging } from 'firebase/messaging';
import { saveFcmToken, touchFcmToken, deleteFcmToken } from './firestore';
import { auth } from '../config/firebase';

// Lazy singleton
let messagingPromise: Promise<Messaging | null> | null = null;

async function ensureMessaging(): Promise<Messaging | null> {
  if (!messagingPromise) {
    messagingPromise = (async () => {
      const supported = await isSupported().catch(() => false);
      if (!supported) return null;
      // Dynamic import to reduce initial bundle cost
      const app = getApps()[0];
      return getMessaging(app);
    })();
  }
  return messagingPromise;
}

export interface RequestPermissionResult {
  granted: boolean;
  token?: string;
  error?: string;
}

const PERM_FLAG = 'messaging_permission_denied';

export async function requestPermission(): Promise<NotificationPermission> {
  if (!('Notification' in window)) return 'denied';
  const current = Notification.permission;
  if (current === 'default') {
    return await Notification.requestPermission();
  }
  return current;
}

export async function obtainFcmToken(vapidKey?: string): Promise<RequestPermissionResult> {
  const perm = await requestPermission();
  if (perm !== 'granted') {
    localStorage.setItem(PERM_FLAG, 'true');
    return { granted: false, error: 'permission_denied' };
  }
  localStorage.removeItem(PERM_FLAG);
  const m = await ensureMessaging();
  if (!m) return { granted: false, error: 'messaging_not_supported' };
  try {
    const token = await getToken(m, { vapidKey });
    const user = auth.currentUser;
    if (user && token) {
      await saveFcmToken(user.uid, token, 'web');
    }
    return { granted: true, token };
  } catch (e: any) {
    return { granted: false, error: e.message || String(e) };
  }
}

export function hasDeniedPermission(): boolean {
  return localStorage.getItem(PERM_FLAG) === 'true';
}

export interface IncomingMessagePayload {
  title?: string;
  body?: string;
  icon?: string;
  image?: string;
  data?: any;
}

export type MessageCallback = (payload: IncomingMessagePayload) => void;

export async function subscribeOnMessage(cb: MessageCallback): Promise<() => void> {
  const m = await ensureMessaging();
  if (!m) return () => {};
  return onMessage(m, (payload) => {
    const { notification, data } = payload;
    cb({
      title: notification?.title,
      body: notification?.body,
      icon: notification?.icon,
      image: notification?.image,
      data,
    });
  });
}

export async function refreshToken(vapidKey?: string): Promise<string | null> {
  const m = await ensureMessaging();
  if (!m) return null;
  try {
    const token = await getToken(m, { vapidKey });
    if (token) {
      const user = auth.currentUser;
      if (user) await saveFcmToken(user.uid, token, 'web');
      await touchFcmToken(token);
    }
    return token;
  } catch {
    return null;
  }
}

export async function removeCurrentToken(): Promise<void> {
  // firebase/messaging v10 removal approach: delete token via API (not implemented here for brevity)
  // We keep server-side cleanup cloud function for orphan tokens.
}
