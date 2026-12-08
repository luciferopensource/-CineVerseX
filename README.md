# 🍿 CineVerseX

**One Library. Three Friends. Endless Stories.**

A private, invitation-only film and TV library. Every member browses the same
shared catalogue but keeps their own watchlist, watched state, episode progress,
rating and review. A single owner bootstraps the group, then invites friends.

The Stage 3 runtime stores accounts, profiles, group membership, invitations,
titles, personal state and social content in **Cloudflare D1**. Browser
localStorage is no longer the source of truth. Live metadata still comes from
TMDB, TheTVDB and OMDb through server-only routes.

## Stack

- Next.js 16.5 (App Router) + React 19.3 + TypeScript
- Tailwind CSS 4.3 + shadcn/ui base-nova configuration
- Better Auth (email + password) with Drizzle's SQLite/D1 adapter
- Cloudflare D1 (`DB`), OpenNext Cloudflare Worker runtime
- 11 original Sakuga VFX Web Components (classic scripts, byte-identical)

## First-run setup

The app intentionally starts empty: no users, titles, reviews, polls or
notifications. There is no demo login and no fixture invitation code.

1. Create both local env files and fill in the provider keys plus two fresh
   random secrets (`BETTER_AUTH_SECRET`, `CINEX_BOOTSTRAP_SECRET`). Do not reuse
   the example values and do not commit either file.
2. Apply the D1 migrations locally:
   `npx wrangler d1 migrations apply cineversex-db --local`
3. Start the app: `npm run dev -- -p 3001`
4. Open `http://localhost:3001/setup/owner`, choose your own display name,
   username, email and password, and enter the bootstrap secret.
5. The owner lands on the dashboard. Create a single-use invitation from
   **Admin → Invitations** (or **Friends**), then send the generated
   `/register?invite=…` link to a friend.
6. Friends register only through a valid, unexpired, unredeemed invitation and
   receive the **member** role. A redeemed, revoked or expired link is rejected
   server-side.

`/setup/owner` permanently returns to `/login` once an owner exists.

## Local commands

```sh
npm install
npm run dev -- -p 3001      # local Next.js development
npm run build               # Next production build
npm run lint
npx tsc --noEmit
npm run cf:build            # OpenNext Cloudflare build
npm run preview             # workerd preview on :8788
```

Local D1 lives under `.wrangler/`. Remote and local databases are separate;
ordinary development never writes to the production D1 database.

## Routes

| Area | Routes |
| --- | --- |
| Auth | `/login`, `/register`, `/setup/owner` |
| Watch | `/dashboard`, `/discover` |
| Library | `/movies`, `/series`, `/movies/[id]`, `/series/[id]`, `/people/[id]`, `/watchlist`, `/watched`, `/collections` |
| Group | `/reviews`, `/recommendations`, `/polls`, `/friends`, `/stats` |
| Account | `/profile`, `/profile/[id]`, `/notifications`, `/settings`, `/admin` |

`/` redirects to `/login`. Every app route requires a valid server session.
Administration is owner-only and enforced by `requireMember` + `requireOwner`
on the server; hiding a nav item is not the security boundary.

## Authentication and invitations

- Better Auth owns password hashing, sessions, cookie handling and identity.
  It is configured per request with the D1 binding (`lib/server/auth.ts`).
- Profiles live in `profiles`, linked one-to-one with the auth `user` row.
  Joined dates are set by the server, never by the browser.
- Registration is invite-only. Invitation tokens are generated with
  `crypto.randomUUID`, stored as SHA-256 hashes in `invitations`, and redeemed
  atomically with a conditional `UPDATE … WHERE redeemed_count < max_uses`.
  Redemptions are recorded in `invitation_redemptions`.
- The bootstrap secret is only read server-side. Reopening bootstrap is blocked
  by a persisted `bootstrap_state` marker plus the single-owner constraint.
- Password reset and email verification are **not enabled** until a real
  outbound email provider is configured. No fake "email sent" state is shown.

## Shared data rules

- `titles` belongs to the single group; `external_ids` stores TMDB, IMDb and
  TVDB identities so duplicate films cannot be created by title text.
- Watch status, watchlist, favourites, episode progress, personal ratings and
  reviews are per user (`user_title_status`, `user_episode_progress`,
  `reviews`). One member's change never edits another member's row.
- Public TMDB community reviews stay separate, live in provider cache, and are
  labelled **TMDB Community Review**. They are never stored as member reviews.
- Activity and notifications are written only for genuine server-confirmed
  operations and scoped to the recipient.
- Every mutation returns a fresh member-state snapshot from D1; the client
  replaces state with that response rather than trusting an optimistic copy.

## Metadata providers

Server-only credentials, read by `lib/server/metadata.ts`:

```sh
TMDB_API_KEY=...      # or TMDB_ACCESS_TOKEN
TVDB_API_KEY=...
OMDB_API_KEY=...
```

No provider key is present in the client bundle or fixtures. Verified endpoints:

- `GET /api/metadata/status`
- `GET /api/metadata/search?q=dune&kind=movie`
- `GET /api/metadata/search?q=severance&kind=series`
- `GET /api/metadata/search?q=severance&provider=tvdb`
- `GET /api/metadata/title/movie/438631`
- `GET /api/metadata/reviews?kind=movie&id=244786&page=1`

Provider caching is in-memory with TTLs (5 minutes search, 30 minutes
detail/credits/videos/images/reviews, 6 hours OMDb). A provider outage degrades
only the affected section; D1 reads remain available.

## Title detail experience

- **Header ratings** keep IMDb (OMDb), TMDB and CineVerseX separate. Vote counts
  are provider votes, never written-review totals. TMDB popularity is labelled
  as TMDB popularity; no IMDb rank is invented.
- **Hero** carries the original title, release date, title logo, provider
  ratings and a desktop trailer/stills preview. Missing logos fall back to
  typography.
- **Cast & Crew** uses TMDB movie credits or TV aggregate credits, with
  character names, billing order and a group-by-department crew view.
- **Person pages** at `/people/[id]` load TMDB biography, dates, place of birth,
  external IDs and combined credits.
- **External provider tabs** sit beside the title section strip and inside User
  Reviews. They open the official IMDb/TMDB pages in a new tab.
- **Reviews** are two independent sources: authenticated group reviews from D1
  and paginated TMDB public reviews. IMDb reviews are neither scraped nor
  fabricated.
- **Awards, Metascore and box office** use actual OMDb fields plus TMDB
  budget/revenue, kept separate and labelled.
- **Parents Guide** shows TMDB regional certifications. Community content notes
  are stored separately and never overwrite provider metadata.
- **Videos, Photos and Extras** load TMDB trailers, artwork and sourced data,
  with honest empty states for unlicensed trivia/goofs/quotes.
- **Ratings and external profiles** open with
  `target="_blank" rel="noopener noreferrer"`; local controls stay in-page.
- Provider payloads are fetched server-side; a failed credits, video, image or
  review request does not take down the detail page.

## Sakuga VFX integration

The original component files are untouched in `public/sakuga-vfx/` (verified by
comparing `git hash-object` against the committed blobs). They load as classic
scripts from the root layout and are wrapped by typed React components in
`components/sakuga/controls.tsx`:

- Properties are set through documented element APIs (`checked`, `value`,
  `selected`, `set()`).
- State changes come from native `change` / `input` / `sakuga:done` events.
- Listeners are removed on unmount; elements are assigned only after
  `customElements.whenDefined`.
- Styling uses exported CSS parts and `--sk-*` variables only.

## Cloudflare deployment

`wrangler.jsonc` pins the Worker name to `cneversex`, declares the `DB` D1
binding and sets `NODE_ENV=production`. The `NODE_ENV` var is required: without
it Next's Node runtime loads its development console extension inside workerd
and auth requests fail with a `fs` dynamic-require error.

- `npm run cf:build` → `.open-next/`
- `npm run preview` → workerd preview on `:8788`
- `npm run deploy` → build + deploy (not run as part of this stage)

The D1 database `cineversex-db` exists in the owner's Cloudflare account with
the actual ID configured in `wrangler.jsonc`; both committed migrations are
applied to it and every application table currently has 0 rows. Remote Worker
secrets and the first-owner step are still pending because the Worker has not
been deployed.

Production secrets (set once per Worker, never from `.env.local`):

```sh
npx wrangler secret put TMDB_API_KEY
npx wrangler secret put TVDB_API_KEY
npx wrangler secret put OMDB_API_KEY
npx wrangler secret put BETTER_AUTH_SECRET
npx wrangler secret put BETTER_AUTH_URL
npx wrangler secret put CINEX_BOOTSTRAP_SECRET
```

See [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md) for the exact checklist,
migration commands and backup/restore procedure.

## Backend documentation

[`docs/BACKEND.md`](docs/BACKEND.md) describes the schema, access-control rules,
route surface, provider behaviour and known limitations. D1 is authoritative;
there is no silent fallback to demo fixtures when the database is unavailable.

## Design notes

- Cinema-dark palette with a paper-and-ink Sakuga control layer.
- Real provider artwork, typographic fallbacks only when no image exists.
- Effects canvas sits below sticky headers, drawers and dialogs.
- `prefers-reduced-motion` is respected by both Sakuga core and page CSS.
