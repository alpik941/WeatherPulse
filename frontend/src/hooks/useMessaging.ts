import { useCallback, useEffect, useRef, useState } from 'react';
import { obtainFcmToken, hasDeniedPermission, subscribeOnMessage, refreshToken, RequestPermissionResult } from '../services/messaging';
import { updateDailyForecastTime } from '../services/firestore';

interface UseMessagingOptions {
  vapidKey?: string;
}

export function useMessaging(opts: UseMessagingOptions = {}) {
  const [token, setToken] = useState<string | null>(null);
  const [permissionDenied, setPermissionDenied] = useState(hasDeniedPermission());
  const [notifications, setNotifications] = useState<any[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const callbacksRef = useRef<((payload: any) => void)[]>([]);

  const request = useCallback(async () => {
    setLoading(true);
    const res: RequestPermissionResult = await obtainFcmToken(opts.vapidKey);
    setLoading(false);
    if (res.granted && res.token) {
      setToken(res.token);
      setPermissionDenied(false);
    } else if (res.error === 'permission_denied') {
      setPermissionDenied(true);
    }
    return res;
  }, [opts.vapidKey]);

  const onMessage = useCallback((cb: (payload: any) => void) => {
    callbacksRef.current.push(cb);
  }, []);

  useEffect(() => {
    let unsub: (() => void) | null = null;
    subscribeOnMessage((p) => {
      setNotifications(n => [{ ...p, receivedAt: Date.now(), read: false }, ...n].slice(0, 50));
      setUnreadCount(c => c + 1);
      callbacksRef.current.forEach(fn => fn(p));
    }).then(u => { unsub = u; });
    return () => { if (unsub) unsub(); };
  }, []);

  const forceRefresh = useCallback(async () => {
    const t = await refreshToken(opts.vapidKey);
    if (t) setToken(t);
    return t;
  }, [opts.vapidKey]);

  const markAllRead = useCallback(() => {
    setNotifications(n => n.map(x => ({ ...x, read: true })));
    setUnreadCount(0);
  }, []);

  const subscribeDaily = useCallback(async (userId: string, locationId: string, time: string) => {
    await updateDailyForecastTime(userId, locationId, time);
  }, []);

  return {
    token,
    loading,
    permissionDenied,
    requestPermissionAndToken: request,
    onMessage,
    forceRefresh,
    notifications,
    unreadCount,
    markAllRead,
    subscribeDaily,
  } as const;
}
