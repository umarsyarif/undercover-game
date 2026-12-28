import { afterEach, describe, expect, it, vi } from 'vitest';
import worker from './index';

const call = (path: string, method = 'POST', env = {}) =>
  worker.fetch(new Request(`https://game.test${path}`, { method, body: method === 'POST' ? '{"count":0}' : undefined }), env);

afterEach(() => vi.unstubAllGlobals());

describe('the game.umeh.me Worker', () => {
  it('passes word requests to the Pages project while it has no secrets', async () => {
    const fetch = vi.fn(async () => new Response('{}'));
    vi.stubGlobal('fetch', fetch);
    expect((await call('/undercover/api/words')).status).toBe(200);
    expect(fetch).toHaveBeenCalledWith('https://undercover-game-eyf.pages.dev/api/words', expect.objectContaining({ method: 'POST' }));
  });

  it('answers by itself once it has secrets', async () => {
    const fetch = vi.fn();
    vi.stubGlobal('fetch', fetch);
    // count 0 is invalid, so the handler answers without asking the model.
    expect((await call('/undercover/api/words', 'POST', { AI_API_KEY: 'test' })).status).toBe(400);
    expect(fetch).not.toHaveBeenCalled();
  });

  it('answers nothing else', async () => {
    expect((await call('/undercover/api/other')).status).toBe(404);
    expect((await call('/undercover/api/words', 'GET')).status).toBe(405);
  });
});
