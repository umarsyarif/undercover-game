/* global CACHE, FILES */
// Keeps the whole app on the phone, so that it opens without internet.
//
// vite.config.ts adds CACHE and FILES when building, and serves this as
// sw.js. Any change to the app changes CACHE, which makes phones install the
// new version in the background.

/** The page itself: "/", or "/undercover/" on game.umeh.me. */
const PAGE = FILES.find(path => path.endsWith('/'));

/** Everything the app needs, or nothing: half a version would not start. */
const download = async () => {
  const responses = await Promise.all(
    FILES.map(async path => {
      const response = await fetch(path, { cache: 'no-cache' });
      // The host answers an unknown path with the page itself, so a file that
      // is not there yet would otherwise be stored as HTML.
      const isPage = response.headers.get('content-type')?.includes('text/html');
      if (!response.ok || isPage !== (path === PAGE)) throw new Error(`Unexpected answer for ${path}`);
      return response;
    })
  );

  // A page from another version asks for files that are not stored.
  const page = await responses[FILES.indexOf(PAGE)].clone().text();
  const wanted = page.match(/[^"]*\/assets\/[^"]+/g) ?? [];
  if (!wanted.every(path => FILES.includes(path))) throw new Error('The page is from another version');

  const cache = await caches.open(CACHE);
  await Promise.all(FILES.map((path, i) => cache.put(path, responses[i])));
};

self.addEventListener('install', event => {
  // No need to wait for the app to close: a running page has all its code.
  event.waitUntil(download().then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  // Other games on the same domain have caches too.
  const removeOldVersions = async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(name => name.startsWith('undercover-') && name !== CACHE).map(name => caches.delete(name)));
  };
  event.waitUntil(removeOldVersions());
});

self.addEventListener('fetch', event => {
  const { origin, pathname } = new URL(event.request.url);
  // Everything else, such as fetching words, goes straight to the network.
  if (event.request.method !== 'GET' || origin !== self.location.origin || !FILES.includes(pathname)) return;

  const answer = async () => {
    const cache = await caches.open(CACHE);
    return (await cache.match(pathname, { ignoreVary: true })) ?? fetch(event.request);
  };
  event.respondWith(answer());
});
