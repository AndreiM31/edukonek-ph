// Device / browser notifications.
// - enableNotifications(): asks permission and registers the service worker (/sw.js).
// - showSystemNotification(): pops a notification through the service worker
//   (needed on Android Chrome) or falls back to the plain Notification API.
// NOTE: these fire while the app is open in a browser/installed PWA.
// Real push to a CLOSED phone needs a server - see the notes in the chat reply.

export function notificationsSupported() {
  return typeof window !== 'undefined' && 'Notification' in window;
}

export function currentPermission() {
  return notificationsSupported() ? Notification.permission : 'unsupported';
}

export async function enableNotifications() {
  if (!notificationsSupported()) return 'unsupported';
  let permission = Notification.permission;
  if (permission === 'default') {
    permission = await Notification.requestPermission();
  }
  if ('serviceWorker' in navigator) {
    try {
      await navigator.serviceWorker.register('/sw.js');
    } catch {
      /* service worker unavailable (e.g. not https) - plain notifications still work */
    }
  }
  return permission;
}

export async function showSystemNotification(title, body, tag) {
  if (!notificationsSupported() || Notification.permission !== 'granted') return;
  try {
    if ('serviceWorker' in navigator) {
      const reg = await navigator.serviceWorker.getRegistration();
      if (reg) {
        await reg.showNotification(title, { body, tag });
        return;
      }
    }
  } catch {
    /* fall through to the basic API */
  }
  try {
    new Notification(title, { body, tag });
  } catch {
    /* ignore */
  }
}
