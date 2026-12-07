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
| Library | `/movies`, `/series`, `/movies/[id]`, `/series/[id]`, `/people/[id]`, `/watchlist`, `/watched`, `/collections` |
| Group | `/reviews`, `/recommendations`, `/polls`, `/friends`, `/stats` |
| Account | `/profile`, `/profile/[id]`, `/notifications`, `/settings`, `/admin` |

`/` redirects to `/login`. Administration is owner-only (Lucifer).

## Demo data and persistence

- The 20 seeded titles are enriched from TMDB, TVDB and OMDb by
  `scripts/sync-metadata.mjs`. The committed
  `lib/fixtures/metadata.generated.json` holds public artwork URLs, real
  ratings and TVDB episode data; no key is in that file.
- Mutations (watch status, ratings, episode ticks, reviews, votes,
  recommendations, collections, notifications, settings) live in
  `components/demo-provider.tsx` and persist to `localStorage` under
  `cineversex:demo-state:v4`.
- Live TMDB results can be opened from Discover, then imported into that local
  demo state by adding them to the watchlist.
- Settings → Data can export the whole demo state as a real JSON file or reset it.
- Nothing user-specific is sent to a server. Provider keys are read only by
  `lib/server/metadata.ts`, which refuses to load in the browser.

## Deploy to Cloudflare

The OpenNext configuration is committed; do not let Cloudflare regenerate it
from `package.json`.

- `wrangler.jsonc` pins the Worker name to `cneversex` and sets
  `WORKER_SELF_REFERENCE.service` to the same name. If you rename the Worker in
  the Cloudflare dashboard, update **both** entries together or deploy fails
  with `code: 10143`.
- `npm run cf:build` builds the Worker; `npm run preview` runs it locally in
  workerd; `npm run deploy` builds and deploys.
- Cache Components and `partialPrefetching` are deliberately **off** in
  `next.config.ts`. OpenNext Cloudflare 1.20 warns about them and returns 500
  for page renders; plain Next.js caching keeps every route working in workerd.
- Set runtime secrets once per Worker. They are not deployed from `.env.local`:

```sh
npx wrangler secret put TMDB_API_KEY
npx wrangler secret put TVDB_API_KEY
npx wrangler secret put OMDB_API_KEY
```

`IMAGES` must be enabled on the Worker for the Next image optimizer; the
binding is already declared in `wrangler.jsonc`.

## Metadata providers

The server reads these from `.env.local` (gitignored; never commit it):

```sh
TMDB_API_KEY=...
TVDB_API_KEY=...
OMDB_API_KEY=...
```

`TMDB_ACCESS_TOKEN` is also accepted instead of `TMDB_API_KEY` if you have a v4
read token. Metadata and artwork come from TMDB, TVDB and OMDb; this product
uses the TMDB API but is not endorsed or certified by TMDB.

The verified server endpoints are:

- `GET /api/metadata/status` — which providers have credentials (never the keys)
- `GET /api/metadata/search?q=dune&kind=movie` — TMDB movie search
- `GET /api/metadata/search?q=severance&kind=series` — TMDB TV search
- `GET /api/metadata/search?q=severance&provider=tvdb` — TVDB series search
- `GET /api/metadata/title/movie/438631` — TMDB detail plus OMDb/IMDb ratings
- `GET /api/metadata/reviews?kind=movie&id=244786&page=1` — paginated TMDB
  community reviews for the public review tab

## Title detail experience

Movie and series detail pages are built from live provider data with a
`TitleExperience` server payload:

- **Header ratings** keep IMDb (OMDb), TMDB and CineVerseX separate. Vote
  counts are provider votes, never written-review totals. TMDB popularity is
  labelled as TMDB popularity; no IMDb rank is invented.
- **Hero** carries the original title, full release date, title logo, provider
  ratings and a desktop trailer/stills preview. A missing logo falls back to
  typography rather than a generated official logo.
- **Cast & Crew** uses TMDB movie credits or TV aggregate credits, with
  profile photographs, character names, billing order, episode counts, a
  principal-credits block and a group-by-department crew view. Person names
  open the TMDB profile in a new tab; a separate `CVX` control opens the local
  biography page.
- **Person pages** at `/people/[id]` load TMDB biography, dates, place of
  birth, external IDs and combined credits.
- **External provider tabs** sit beside the title section strip and inside User
  Reviews. They open the official IMDb title/reviews page and TMDB
  title/reviews page in a new tab; they are links, not local tab state.
- **Reviews** are two independent sources. Friends' reviews come from the
  private demo store with owner-only edit/delete, spoiler hiding and helpful
  reactions. Public reviews come from TMDB and are labelled
  `TMDB Community Review`, with pagination, source links, an IMDb destination
  link and an empty state. IMDb public reviews are not scraped or fabricated.
- **Awards, critic score and box office** use the actual OMDb `Awards`,
  `Metascore` and `BoxOffice` fields plus TMDB `budget` and `revenue`. These are
  kept separate and labelled; no domestic/worldwide meaning is invented. TV
  pages replace theatrical box office with network, status and air-date data.
- **Parents Guide** shows the actual TMDB regional certification list with an
  India-default selector. It never applies a universal conversion. A separately
  labelled CineVerseX community guide stores member severity notes locally;
  IMDb Parents Guide data is not scraped.
- **Videos** loads TMDB trailers, teasers, clips and featurettes with a
  See All control and a YouTube modal.
- **Photos** shows real TMDB posters, backdrops and logos with type filters,
  actual provider counts, language/dimension labels and a keyboard-accessible
  lightbox.
- **Extras** cover Did You Know (with honest empty states for unlicensed
  trivia/goofs/quotes/connections), sourced FAQ answers, technical specs,
  contribution review and recently viewed titles.
- **Ratings and external profiles** link out with
  `target="_blank" rel="noopener noreferrer"`; local watch/rating/review/tab
  controls remain same-page actions.
- Provider payloads are fetched server-side and cached in memory; a failed
  credits, video, image or review request does not take down the detail page.
- TMDB's required attribution notice is in the global footer; TVDB and OMDb are
  credited there as well.

The seeded shelf is synced from these providers; Discover also has a live TMDB
search panel. A live result opens a server-rendered preview with TMDB/TVDB
metadata and can be imported into the local watchlist. No key reaches the
browser.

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

Pending: accounts/sessions, D1 persistence, shared cross-user state, R2 avatars,
Web Push and realtime activity. Provider metadata and artwork are real; the
seeded catalogue is synced by `scripts/sync-metadata.mjs` and live titles are
stored only in the local demo state until the Cloudflare backend lands. The UI
is written against `lib/services/types.ts`; the demo provider is the only
implementation today.

## Design notes

- Cinema-dark palette with a paper-and-ink Sakuga control layer.
- Real provider artwork on cards and detail pages, with generated typographic
  fallbacks only when a provider has no image.
- Effects canvas sits below sticky headers, drawers and dialogs; controls sit one
  level above it so a burst never covers a label.
- `prefers-reduced-motion` is respected by both the Sakuga core and the page CSS.
