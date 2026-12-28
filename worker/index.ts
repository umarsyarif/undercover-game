import { onRequestPost } from '../functions/api/words';

type Env = Parameters<typeof onRequestPost>[0]['env'];

/** Serves game.umeh.me/undercover. The page and its files are static; only words reach this code. */
export default {
  async fetch(request: Request, env: Partial<Env>): Promise<Response> {
    if (new URL(request.url).pathname !== '/undercover/api/words') return new Response('Not found', { status: 404 });
    if (request.method !== 'POST') return new Response('Method not allowed', { status: 405, headers: { allow: 'POST' } });

    if (env.AI_API_KEY) return onRequestPost({ request, env } as Parameters<typeof onRequestPost>[0]);

    // Until this Worker has its own AI secrets, the Pages project answers. Its
    // secrets cannot be read back, so they have to be entered here again.
    return fetch('https://undercover-game-eyf.pages.dev/api/words', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: request.body,
    });
  },
};
