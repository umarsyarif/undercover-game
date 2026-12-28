# Deployment

The game runs at https://game.umeh.me/undercover, as a Cloudflare Worker named
`undercover` (`worker/`): a static Vite build plus `/undercover/api/words`. The
domain itself belongs to the `what-the-boom-i-am` Worker, which serves the other
games there.

## Deploying

Merging to `main` deploys automatically, through the Worker's Git connection
(**Settings → Build**): `npm run build:game`, then
`npx wrangler deploy -c worker/wrangler.jsonc --strict`. Other branches do not
deploy.

To deploy by hand (Node 22):

```bash
npm run deploy:game
```

`--strict` stops a deploy when the Worker was last changed in the dashboard, also
for something harmless such as a new secret. The next automatic deploy then fails
with "Aborting the upload operation because of conflicts". Deploy once by hand,
read the listed differences and confirm. After that, automatic deploys work again.

## Secrets

Three, set on the Worker under **Settings → Variables and Secrets** with the type
**Secret**. Not under "Build variables and secrets": the running Worker cannot
read those.

| Name | Example | Purpose |
|---|---|---|
| `AI_BASE_URL` | `https://9router.umeh.me/v1` | Any OpenAI-compatible endpoint |
| `AI_API_KEY` | — | Bearer token for that endpoint |
| `AI_MODEL` | — | Model name the endpoint expects |

Or all at once from `.dev.vars`:

```bash
npx wrangler secret bulk .dev.vars -c worker/wrangler.jsonc
```

Wrangler refuses to deploy while one is missing (`secrets.required` in
`worker/wrangler.jsonc`). None reach the browser: only `functions/api/words.ts`
reads them. Switching to another provider is three edits here, no code change.

## The old address and Pages

`undercover.umeh.me` was the game's address until 1.4.0, served by the Pages
project `undercover-game`. The Worker now runs in front of it, through a route,
and sends players to the new address. Its `/sw.js` removes the app that phones
stored; without that they would keep opening the old copy. Keep the route for as
long as somebody may still have the old app.

To go back, remove the `undercover.umeh.me/*` route from the Worker. The Pages
project then answers again.

To retire Pages once the new address works:

1. In the DNS settings of `umeh.me`, replace the `undercover` CNAME with a proxied
   AAAA record to `100::`. The route needs a proxied record, but no server.
2. Check that https://undercover.umeh.me still leads to the new address.
3. Delete the Pages project. Keep `wrangler.toml` and the `dev:pages` script: local
   development uses them, without needing the project.

## Offline and updates

The build writes `sw.js`, a service worker that stores the whole app on the
phone (`src/service-worker.js`, set up in `vite.config.ts`). Phones open the
stored version first and fetch a new one in the background, so a deploy shows up
a few seconds after opening the app, or the next time if somebody is already
using it.

Never just delete the service worker: phones would keep the last stored version.
To retire it, serve one that deletes its caches and unregisters itself, as
`worker/retiredServiceWorker.ts` does for the old address.

It only runs in the production build. To try it, run `npm run build` and
`npx vite preview`.

## Local development

The Vite dev server does not serve `/api/words`. Two terminals:

```bash
npm run dev        # Vite on :5173
npm run dev:pages  # wrangler proxying Vite, on :8788
```

Develop against **http://localhost:8788**. Opening :5173 works for UI, but every
call to `/api/words` will 404.

Put the three values in `.dev.vars` (gitignored):

```
AI_BASE_URL=https://9router.umeh.me/v1
AI_API_KEY=...
AI_MODEL=...
```

## Known limits

`/api/words` is public and unauthenticated. The Workers free plan caps the
account at 100,000 requests/day, which at roughly $0.001 per generation bounds
worst-case spend at about $90/day. That cap is shared with every other Worker
and Pages Function on the account, including the portfolio site on the apex.

Note that `AI_API_KEY` reaches a router that fans out to many providers, so a
drain here is not scoped to one provider's quota.

If abuse becomes a problem: set a spend cap on the upstream provider account (no
code), add a WAF rate-limiting rule on `/api/words` (free plan allows one rule,
path-only, IP-keyed, fixed 10s window), or add Turnstile.
