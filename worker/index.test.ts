import { afterEach, describe, expect, it, vi } from 'vitest';
import worker from './index';

const env = { AI_BASE_URL: 'https://ai.test/v1', AI_MODEL: 'test', AI_API_KEY: 'test' };

const call = (url: string, method = 'GET') =>
  // count 0 is invalid, so the handler answers without asking the model.
  worker.fetch(new Request(url, { method, body: method === 'POST' ? '{"count":0}' : undefined }), env);

afterEach(() => vi.unstubAllGlobals());

describe('game.umeh.me/undercover', () => {
  it('answers word requests by itself', async () => {
    const fetch = vi.fn();
    vi.stubGlobal('fetch', fetch);
    const response = await call('https://game.umeh.me/undercover/api/words', 'POST');
    expect(response.status).toBe(400);
    expect(await response.json()).toMatchObject({ error: 'invalid_request' });
    expect(fetch).not.toHaveBeenCalled();
  });

  it('answers nothing else', async () => {
    expect((await call('https://game.umeh.me/undercover/api/other', 'POST')).status).toBe(404);
    expect((await call('https://game.umeh.me/undercover/api/words')).status).toBe(405);
  });
});

describe('undercover.umeh.me, the old address', () => {
  it.each(['/', '/index.html', '/anything?x=1'])('sends %s to the new address', async path => {
    const response = await call(`https://undercover.umeh.me${path}`);
    expect(response.status).toBe(302);
    expect(response.headers.get('location')).toBe('https://game.umeh.me/undercover/');
  });

  it('still answers word requests from an app stored on a phone', async () => {
    expect((await call('https://undercover.umeh.me/api/words', 'POST')).status).toBe(400);
  });

  it('removes the app stored on a phone', async () => {
    const response = await call('https://undercover.umeh.me/sw.js');
    // Browsers refuse a redirect or another content type here, and would keep the old app forever.
    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toContain('text/javascript');

    const listeners: Record<string, (event: unknown) => void> = {};
    const self = {
      addEventListener: (name: string, listener: (event: unknown) => void) => (listeners[name] = listener),
      skipWaiting: vi.fn(),
      registration: { unregister: vi.fn(async () => true) },
    };
    const caches = { keys: async () => ['undercover-old'], delete: vi.fn(async () => true) };
    new Function('self', 'caches', await response.text())(self, caches);

    listeners.install({});
    expect(self.skipWaiting).toHaveBeenCalled();
    let done: Promise<void> | undefined;
    listeners.activate({ waitUntil: (work: Promise<void>) => (done = work) });
    await done;
    expect(caches.delete).toHaveBeenCalledWith('undercover-old');
    expect(self.registration.unregister).toHaveBeenCalled();
    expect(listeners.fetch).toBeUndefined();
  });
});
