import { beforeEach, describe, expect, it, vi } from 'vitest';
import source from '../service-worker.js?raw';

const FILES = ['/assets/app.js', '/'];
const page = (script: string) => `<script src="/assets/${script}"></script>`;

/** What the host answers with. Tests replace parts of it. */
let host: Record<string, { type: string; body: string }>;
let stored: Map<string, Map<string, unknown>>;
let listeners: Record<string, (event: unknown) => void>;
let skipWaiting: ReturnType<typeof vi.fn>;

beforeEach(() => {
  host = {
    '/': { type: 'text/html', body: page('app.js') },
    '/assets/app.js': { type: 'text/javascript', body: 'app' },
  };
  stored = new Map([['undercover-old', new Map([['/', 'old page']])]]);
  listeners = {};
  skipWaiting = vi.fn();

  const self = {
    addEventListener: (name: string, listener: (event: unknown) => void) => (listeners[name] = listener),
    skipWaiting,
    location: { origin: 'https://game.test' },
  };
  const caches = {
    open: async (name: string) => {
      if (!stored.has(name)) stored.set(name, new Map());
      const files = stored.get(name)!;
      return { put: async (path: string, response: unknown) => files.set(path, response), match: async (path: string) => files.get(path) };
    },
    keys: async () => [...stored.keys()],
    delete: async (name: string) => stored.delete(name),
  };
  // Like the real host, an unknown path gets the page.
  const fetch = async (path: string) => {
    const { type, body } = host[path] ?? host['/'];
    return new Response(body, { headers: { 'content-type': type } });
  };
  new Function('self', 'caches', 'fetch', 'CACHE', 'FILES', source)(self, caches, fetch, 'undercover-new', FILES);
});

const run = (name: string) => {
  let work: Promise<unknown> = Promise.resolve();
  listeners[name]({ waitUntil: (promise: Promise<unknown>) => (work = promise) });
  return work;
};

const isHandled = (url: string, method = 'GET') => {
  const respondWith = vi.fn();
  listeners.fetch({ request: { url, method }, respondWith });
  return respondWith.mock.calls.length > 0;
};

describe('installing a version', () => {
  it('stores every file, then removes the old version but not other games', async () => {
    stored.set('other-game', new Map());
    await run('install');
    expect([...stored.get('undercover-new')!.keys()].sort()).toEqual([...FILES].sort());
    expect(skipWaiting).toHaveBeenCalled();
    await run('activate');
    expect([...stored.keys()].sort()).toEqual(['other-game', 'undercover-new']);
  });

  it.each([
    ['a file is not there yet', () => delete host['/assets/app.js']],
    ['the page is from another version', () => (host['/'].body = page('other.js'))],
  ])('keeps the old version when %s', async (_, breakHost) => {
    breakHost();
    await expect(run('install')).rejects.toThrow();
    expect(skipWaiting).not.toHaveBeenCalled();
    expect([...stored.keys()]).toEqual(['undercover-old']);
  });
});

describe('answering requests', () => {
  it('leaves everything but the app itself to the network', () => {
    expect(isHandled('https://game.test/')).toBe(true);
    expect(isHandled('https://game.test/assets/app.js')).toBe(true);
    expect(isHandled('https://game.test/api/words', 'POST')).toBe(false);
    expect(isHandled('https://game.test/assets/old.js')).toBe(false);
    expect(isHandled('https://elsewhere.test/')).toBe(false);
  });
});
