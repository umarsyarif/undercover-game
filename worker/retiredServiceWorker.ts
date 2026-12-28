/**
 * Replaces /sw.js on undercover.umeh.me. Removes the app stored on the phone, so
 * that the next opening reaches the network and is sent to the new address.
 * It has no fetch handler on purpose. A game being played goes on undisturbed.
 */
export const RETIRED_SERVICE_WORKER = `
self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', event => {
  const removeStoredApp = async () => {
    const names = await caches.keys();
    await Promise.all(names.map(name => caches.delete(name)));
    await self.registration.unregister();
  };
  event.waitUntil(removeStoredApp());
});
`;
