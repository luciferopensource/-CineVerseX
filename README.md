# 🍿 CineVerseX

**One Library. Three Friends. Endless Stories.**

A private, invitation-only film and TV library for Lucifer, Arpan and Kingsuk.
Track what each member has watched, rate titles personally, argue about them in
reviews, vote on movie night and keep the group canon in one place.

> This repository currently ships the complete interactive **frontend** with a
> local demo store. It is not connected to a database yet. See
> [`docs/BACKEND.md`](docs/BACKEND.md) for the Cloudflare plan and the typed
> service contracts in `lib/services`.

## Stack

- Next.js 16.5 (App Router, Turbopack, Cache Components)
- React 19.3 + TypeScript
- Tailwind CSS 4.3 + shadcn/ui base-nova configuration
- 11 original Sakuga VFX Web Components (classic scripts, byte-identical)

## Run it

```sh
npm install
npm run dev        # http://localhost:3000
npm run build      # production build
npm run lint
npx tsc --noEmit
```

The demo starts on `/login`. Either press **Explore the preview as Lucifer**, or
sign in with any valid-looking email and a four-character password. Registration
accepts the pre-filled invitation code `CINE-2026-FRIEND`.

## Routes

| Area | Routes |
| --- | --- |
| Auth | `/login`, `/register` |
| Watch | `/dashboard`, `/discover` |
| Library | `/movies`, `/series`, `/movies/[id]`, `/series/[id]`, `/watchlist`, `/watched`, `/collections` |
| Group | `/reviews`, `/recommendations`, `/polls`, `/friends`, `/stats` |
| Account | `/profile`, `/profile/[id]`, `/notifications`, `/settings`, `/admin` |

`/` redirects to `/login`. Administration is owner-only (Lucifer).

## Demo data and persistence

- Every fixture is in `lib/fixtures` and labelled as sample data.
- Mutations (watch status, ratings, episode ticks, reviews, votes,
  recommendations, collections, notifications, settings) live in
  `components/demo-provider.tsx` and persist to `localStorage` under
  `cineversex:demo-state:v4`.
- Settings → Data can export the whole demo state as a real JSON file or reset it.
- Nothing is sent to a server. TMDB and OMDb keys are read only by
  `lib/server/metadata.ts`, which refuses to load in the browser.

## Metadata providers

The server reads these from `.env.local` (gitignored; never commit it):

```sh
TMDB_API_KEY=...
TVDB_API_KEY=...
OMDB_API_KEY=...
```

`TMDB_ACCESS_TOKEN` is also accepted instead of `TMDB_API_KEY` if you have a v4
read token. The verified server endpoints are:

- `GET /api/metadata/status` — which providers have credentials (never the keys)
- `GET /api/metadata/search?q=dune&kind=movie` — TMDB movie search
- `GET /api/metadata/search?q=severance&kind=series` — TMDB TV search
- `GET /api/metadata/search?q=severance&provider=tvdb` — TVDB series search
- `GET /api/metadata/title/movie/438631` — TMDB detail plus OMDb/IMDb ratings

The UI still renders the labelled fixture catalogue; these endpoints are the
server contract for switching it to live metadata. No key reaches the browser.

## Sakuga VFX integration

The original component files are untouched in `public/sakuga-vfx/`. They are
loaded as classic scripts from the root layout (`components/sakuga/scripts.tsx`),
defined before hydration, and wrapped by typed React components in
`components/sakuga/controls.tsx`:

- Properties are set through the documented element APIs (`checked`, `value`,
  `selected`, `set()`).
- State changes are read from the components' native `change` / `input` /
  `sakuga:done` events with `addEventListener`, never React synthetic `onChange`.
- Listeners are removed on unmount; elements are only assigned properties after
  `customElements.whenDefined`.
- Page-level styling uses the exported CSS parts and `--sk-*` variables; the
  component JavaScript and CSS are not edited.

Coverage: buttons, secondary buttons, invites, watchlist actions, watched
toggles, compact episode/filter checkboxes, rating sliders, media-type radios,
search inputs, section and season tabs, five-star ratings, upload/export
progress, global toasts and help tooltips.

## Backend status

Pending: accounts/sessions, D1 persistence, TMDB + OMDb sync, R2 avatars, Web
Push and realtime activity. The UI is written against
`lib/services/types.ts`; the demo provider is the only implementation today.

## Design notes

- Cinema-dark palette with a paper-and-ink Sakuga control layer.
- Generated typographic poster art so the demo has no external image dependency;
  real key art will come from TMDB during the backend phase.
- Effects canvas sits below sticky headers, drawers and dialogs; controls sit one
  level above it so a burst never covers a label.
- `prefers-reduced-motion` is respected by both the Sakuga core and the page CSS.
