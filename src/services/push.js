import API from './api.js';

// Browser push notifications. The service worker (public/sw.js) shows them; this
// file subscribes the browser and tells the server about it.

export const pushSupported = () =>
  typeof window !== 'undefined' && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;

// iPhone only allows push for sites added to the Home Screen
export const isIos = () => /iPad|iPhone|iPod/.test(navigator.userAgent);
export const isStandalone = () => window.matchMedia?.('(display-mode: standalone)').matches || navigator.standalone === true;

// the server sends the VAPID key as base64url; the browser wants raw bytes
export function urlBase64ToUint8Array(base64) {
  const padded = (base64 + '='.repeat((4 - (base64.length % 4)) % 4)).replace(/-/g, '+').replace(/_/g, '/');
  const raw = atob(padded);
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
}

async function registration() {
  return navigator.serviceWorker.register('/sw.js').then(() => navigator.serviceWorker.ready);
}

// 'unsupported' | 'unavailable' (server has no keys) | 'blocked' | 'on' | 'off'
export async function pushState() {
  if (!pushSupported()) return 'unsupported';
  try {
    const { data } = await API.get('/push/public-key');
    if (!data.publicKey) return 'unavailable';
  } catch {
    return 'unavailable';
  }
  if (Notification.permission === 'denied') return 'blocked';
  try {
    const reg = await navigator.serviceWorker.getRegistration('/sw.js');
    const sub = reg && (await reg.pushManager.getSubscription());
    return sub && Notification.permission === 'granted' ? 'on' : 'off';
  } catch {
    return 'off';
  }
}

// Must be called from a click: browsers only show the permission prompt then.
export async function enablePush() {
  const permission = await Notification.requestPermission();
  if (permission !== 'granted') return permission === 'denied' ? 'blocked' : 'off';

  const { data } = await API.get('/push/public-key');
  if (!data.publicKey) return 'unavailable';

  const reg = await registration();
  const sub =
    (await reg.pushManager.getSubscription()) ||
    (await reg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(data.publicKey),
    }));
  await API.post('/push/subscribe', sub.toJSON());
  return 'on';
}

export async function disablePush() {
  const reg = await navigator.serviceWorker.getRegistration('/sw.js');
  const sub = reg && (await reg.pushManager.getSubscription());
  if (sub) {
    await API.post('/push/unsubscribe', { endpoint: sub.endpoint }).catch(() => {});
    await sub.unsubscribe();
  }
  return 'off';
}

// On logout the next person to use this browser must not get the previous user's
// alerts. The request is sent before the token is cleared (keepalive lets it
// finish even if the page navigates away right after).
export function dropPushOnLogout() {
  if (!pushSupported()) return;
  const token = sessionStorage.getItem('kc_token');
  navigator.serviceWorker
    .getRegistration('/sw.js')
    .then((reg) => reg && reg.pushManager.getSubscription())
    .then((sub) => {
      if (!sub) return;
      if (token) {
        fetch(`${API.defaults.baseURL}/push/unsubscribe`, {
          method: 'POST',
          keepalive: true,
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({ endpoint: sub.endpoint }),
        }).catch(() => {});
      }
      return sub.unsubscribe();
    })
    .catch(() => {});
}
