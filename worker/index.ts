import { onRequestPost } from '../functions/api/words';
import { RETIRED_SERVICE_WORKER } from './retiredServiceWorker';

type Env = Parameters<typeof onRequestPost>[0]['env'];

const HOME = 'https://game.umeh.me/undercover/';
const OLD_HOST = 'undercover.umeh.me';

const answerWords = (request: Request, env: Env): Response | Promise<Response> => {
  if (request.method !== 'POST') return new Response('Method not allowed', { status: 405, headers: { allow: 'POST' } });
  return onRequestPost({ request, env } as Parameters<typeof onRequestPost>[0]);
};

/** The game's first address. Sends players to the new one, also those whose phone stored the app. */
const answerOldAddress = (request: Request, env: Env): Response | Promise<Response> => {
  const { pathname } = new URL(request.url);
  // A stored app opens once more before it is removed, and may ask for words.
  if (pathname === '/api/words') return answerWords(request, env);
  // Browsers do not follow a redirect for this file, so it has to be answered here.
  if (pathname === '/sw.js') {
    return new Response(RETIRED_SERVICE_WORKER, {
      headers: { 'content-type': 'text/javascript; charset=utf-8', 'cache-control': 'no-cache' },
    });
  }
  // Not a permanent redirect: browsers would remember it even after a rollback.
  return new Response(null, { status: 302, headers: { location: HOME, 'cache-control': 'no-store' } });
};

/** Serves game.umeh.me/undercover. The page and its files are static, and do not reach this code. */
export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const { hostname, pathname } = new URL(request.url);
    if (hostname === OLD_HOST) return answerOldAddress(request, env);
    if (pathname === '/undercover/api/words') return answerWords(request, env);
    return new Response('Not found', { status: 404 });
  },
};
