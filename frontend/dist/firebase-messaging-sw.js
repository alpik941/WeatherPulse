/* Firebase Messaging Service Worker */
// This file will be picked by Vite (copied to dist) and used by Firebase Messaging.
// We keep it minimal; rich logic can be added later.

self.addEventListener('notificationclick', (event) => {
  const data = event.notification?.data || {};
  const url = data.deepLink || '/';
  event.notification.close();
  event.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(windowClients => {
    for (const client of windowClients) {
      if ('focus' in client) {
        client.focus();
        client.navigate(url);
        return;
      }
    }
    if (clients.openWindow) return clients.openWindow(url);
  }));
});
