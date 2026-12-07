# CineVerseX — backend contract and Cloudflare plan

The frontend in this repository is complete and interactive. It runs against a
clearly labelled **local demo store**; no screen claims that data was saved to a
server. This document is the contract for turning that store into the real
private-group backend without changing the UI components.

## What is real today

- All 19 routes, navigation, responsive layouts and the Sakuga control layer.
- Watch state, ratings, episode ticks, reviews, poll votes, recommendations,
  collections, notification read state, settings and avatar previews.
- Those mutations are stored in `localStorage` under
  `cineversex:demo-state:v4` and survive a reload **on the same browser only**.
- `Export as JSON` in Settings downloads the current demo state as a real file.
- The 20 seeded titles are enriched from TMDB, TVDB and OMDb by
  `scripts/sync-metadata.mjs`. Real posters, backdrops, logos, ratings, cast,
  seasons and TVDB episodes are committed in
  `lib/fixtures/metadata.generated.json` (public URLs only; no keys).
- Discover has a live TMDB search panel. A live result opens a server-rendered
  preview; adding it to the watchlist imports the full record into local demo
  state so it appears in the watchlist and library.
- Server-only metadata configuration reads `TMDB_API_KEY` (or
  `TMDB_ACCESS_TOKEN`), `TVDB_API_KEY` and `OMDB_API_KEY` in
  `lib/server/metadata.ts`. No request is made from the browser and no key is
  exposed.
- The verified metadata endpoints are `GET /api/metadata/status`,
  `GET /api/metadata/search`, `GET /api/metadata/title/:kind/:id` and
  `GET /api/metadata/reviews?kind=movie|series&id=:tmdbId&page=:page`.
  TMDB search/detail/credits/videos/images/reviews, TVDB series search and
  episodes, and OMDb ratings all return live data.
- Title detail pages load cast and crew (movie credits or TV aggregate
  credits), TMDB public reviews, videos and image galleries. Person pages at
  `/people/[id]` load TMDB biography and combined credits.
- Detail extras also include OMDb `Metascore`, `Awards` and `BoxOffice` values,
  TMDB budget/revenue, regional certifications, recommendations, keywords and
  network/status data for series. Missing values are shown as unavailable, not
  fabricated.
- Friends' reviews and TMDB public reviews are rendered as independent lists,
  with independent counts and source labels. Public reviews are paginated;
  friends' reviews remain in the local demo store.
- Parents Guide regional certificates come from TMDB. The CineVerseX community
  content guide, contributions and recently viewed titles are browser-local
  demo features and are explicitly separated from provider data.
- Every provider request is server-side and individually cached. A credits,
  video, gallery or reviews failure degrades only that section.
- External IMDb and TMDB tabs are server-side URL builders, not iframes or
  scraped content. They open official provider pages in a new tab and are
  shown in both the title-section header and the User Reviews header.

## What is not real yet

- Accounts, sessions, invitations and roles.
- Any persistence shared between Lucifer, Arpan and Kingsuk. A newly imported
  live title exists only in the current browser's demo state.
- Avatar upload to object storage.
- Web Push subscriptions and scheduled notifications.
- Realtime activity updates.
- IMDb public user reviews, IMDb Meter rank and popularity movement. OMDb
  supplies the IMDb rating and vote count only; IMDb review data is separately
  licensed and is neither scraped nor fabricated.
- TVDB people/character credits are not merged into the cast list. TMDB is the
  primary credits source; TVDB supplies series artwork and episode records.
  Season-level guest credits and episode ratings are not displayed because the
  configured aggregate payload does not label them reliably.
- Member trivia notes, community content-guide notes, contribution suggestions
  and recently viewed history are browser-local and explicitly labelled
  unverified/demo. They never overwrite provider metadata.
- Critic review articles, IMDb public reviews, IMDb Parents Guide, IMDb
  Trivia/Goofs/Quotes, IMDb Meters and Box Office Mojo datasets are separately
  licensed and are not connected. The UI links out to legitimate provider pages
  where a valid ID exists.

## Metadata sync and caching

```sh
node --env-file=.env.local scripts/sync-metadata.mjs
```

The script resolves each seeded title against a fixed TMDB id, fetches TMDB
details/images, TVDB series and episode records for series, and OMDb ratings by
IMDb id. It writes the public metadata file and never writes credentials.
Server routes keep an in-memory TTL cache (5 minutes for search, 30 minutes for
details, credits, videos, images and reviews, and 6 hours for OMDb) and return
`503` when a provider is not configured, `404` for an unknown title, `400` for
an invalid id and `502` for an upstream failure. The seeded shelf continues to
render from the committed file if a provider is unavailable; live search shows
an inline error and detail sections degrade independently.

## Cloudflare Free-first architecture

Keep this plan unless there is an explicit product decision to change it.

| Concern | Service | Notes |
| --- | --- | --- |
| App hosting | Cloudflare Workers (OpenNext) | Next.js App Router deployment, one Worker per environment. |
| Relational data | D1 | Single private group, small row counts. Free tier is sufficient. |
| Session store | Workers KV (or D1) | HttpOnly, Secure, SameSite=Lax signed session cookie. |
| Avatars | R2 | Signed PUT from a Worker route; 2 MB limit; content-type allowlist. |
| Metadata jobs | Cron Triggers | Refresh TMDB weekly; OMDb ratings daily for titles in the library. |
| Push | Web Push + D1 | Service worker subscription stored per member; VAPID keys server-side. |
| Rate limiting | Workers Rate Limiting API | Auth, invite redemption, metadata refresh. |

Do **not** introduce Firebase, MongoDB, Supabase, a paid queue, or a paid
database for this three-person product without approval.

## Planned HTTP surface

These routes do not exist yet. They are the intended shape of the Worker API;
every one is authenticated except `POST /auth/sign-in` and
`POST /auth/redeem-invite`.

| Method | Path | Purpose |
| --- | --- | --- |
| POST | `/api/auth/sign-in` | Email + password, sets session cookie. |
| POST | `/api/auth/redeem-invite` | Validates a single-use code, creates the member. |
| POST | `/api/auth/sign-out` | Clears the session. |
| GET | `/api/me` | Session, profile, role and group. |
| PATCH | `/api/me/profile` | Display name, bio, avatar reference. |
| GET | `/api/members` | The three group members. |
| GET | `/api/titles` | Library list with filters. |
| GET | `/api/titles/:id` | Title, seasons, episodes, aggregate ratings. |
| GET | `/api/titles/search?q=` | Catalogue search. |
| GET | `/api/library/:memberId` | Statuses, ratings, episode ticks. |
| PUT | `/api/library/watch` | Set watched / unwatched. |
| PUT | `/api/library/rating` | Set a 1–5 personal rating. |
| PUT | `/api/library/watchlist` | Add or remove from the queue. |
| PUT | `/api/library/episode` | Toggle one episode. |
| GET/POST | `/api/reviews` | List and create reviews. |
| GET/POST | `/api/recommendations` | Direct member-to-member recommendations. |
| POST | `/api/recommendations/:id/respond` | Accept or dismiss. |
| GET | `/api/notifications` | Feed for the current member. |
| POST | `/api/notifications/read` | Mark one or all read. |
| POST | `/api/push/subscribe` | Store a Web Push subscription. |
| GET/POST | `/api/polls` | Poll list and creation. |
| POST | `/api/polls/:id/vote` | One vote per member; server-enforced. |
| GET/POST | `/api/collections` | Shared collections. |
| PATCH/DELETE | `/api/collections/:id` | Update or remove a collection. |
| GET | `/api/admin/invites` | Owner-only invitation list. |
| POST | `/api/admin/invites` | Owner-only invitation creation. |
| PATCH | `/api/admin/members/:id` | Owner-only role and removal. |
| POST | `/api/metadata/refresh` | Cron-authenticated TMDB/OMDb refresh. |

## D1 schema sketch

```sql
create table groups (
  id text primary key,
  name text not null default 'CineVerseX',
  invite_only integer not null default 1,
  created_at text not null
);

create table members (
  id text primary key,
  group_id text not null references groups(id),
  email text not null unique,
  password_hash text not null,
  name text not null,
  role text not null check (role in ('owner', 'member')),
  avatar_key text,
  bio text,
  joined_at text not null
);

create table invites (
  code_hash text primary key,
  group_id text not null references groups(id),
  created_by text not null references members(id),
  email text,
  expires_at text,
  consumed_by text references members(id),
  consumed_at text
);

create table titles (
  id text primary key,
  tmdb_id integer unique,
  kind text not null check (kind in ('movie', 'series')),
  title text not null,
  year integer,
  overview text,
  imdb_rating real,
  tmdb_rating real,
  imdb_votes integer,
  payload json,
  refreshed_at text
);

create table seasons (
  title_id text not null references titles(id),
  number integer not null,
  year integer,
  primary key (title_id, number)
);

create table episodes (
  title_id text not null references titles(id),
  season integer not null,
  number integer not null,
  name text not null,
  runtime integer,
  air_date text,
  primary key (title_id, season, number)
);

create table member_titles (
  member_id text not null references members(id),
  title_id text not null references titles(id),
  status text not null check (status in ('watched', 'watching', 'watchlist', 'none')),
  rating integer check (rating between 1 and 5),
  favourite integer not null default 0,
  watched_at text,
  primary key (member_id, title_id)
);

create table member_episodes (
  member_id text not null references members(id),
  title_id text not null references titles(id),
  season integer not null,
  episode integer not null,
  watched_at text not null,
  primary key (member_id, title_id, season, episode)
);

create table reviews (
  id text primary key,
  member_id text not null references members(id),
  title_id text not null references titles(id),
  rating integer not null,
  body text not null,
  spoiler integer not null default 0,
  created_at text not null
);

create table recommendations (
  id text primary key,
  from_member text not null references members(id),
  to_member text not null references members(id),
  title_id text not null references titles(id),
  note text,
  status text not null default 'pending',
  created_at text not null
);

create table polls (
  id text primary key,
  question text not null,
  created_by text not null references members(id),
  closes_at text not null,
  created_at text not null
);

create table poll_options (
  id text primary key,
  poll_id text not null references polls(id),
  title_id text not null references titles(id)
);

create table poll_votes (
  poll_id text not null references polls(id),
  member_id text not null references members(id),
  option_id text not null references poll_options(id),
  primary key (poll_id, member_id)
);

create table collections (
  id text primary key,
  name text not null,
  description text,
  owner_id text not null references members(id),
  created_at text not null
);

create table collection_titles (
  collection_id text not null references collections(id),
  title_id text not null references titles(id),
  position integer not null,
  primary key (collection_id, title_id)
);

create table notifications (
  id text primary key,
  member_id text not null references members(id),
  kind text not null,
  title text not null,
  body text,
  href text,
  read integer not null default 0,
  created_at text not null
);

create table push_subscriptions (
  id text primary key,
  member_id text not null references members(id),
  endpoint text not null unique,
  keys json not null,
  created_at text not null
);
```

## Environment variables (server only)

| Name | Where | Purpose |
| --- | --- | --- |
| `TMDB_ACCESS_TOKEN` | Worker secret | TMDB v4 bearer token. |
| `OMDB_API_KEY` | Worker secret | OMDb ratings lookup. |
| `SESSION_SECRET` | Worker secret | Signed cookie / session token. |
| `VAPID_PUBLIC_KEY` / `VAPID_PRIVATE_KEY` | Worker secret | Web Push. Only the public key may reach the client. |
| `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET` | Worker secret | Avatar uploads. |

Never prefix a metadata key with `NEXT_PUBLIC_`. The browser bundle must not
contain any of these values.

## Security decisions already reflected in the UI

- One group, invitation-only; no public discovery or share pages.
- Roles: `owner` (Lucifer) sees Administration; members do not.
- Personal ratings and watch state are individual; the CineVerseX score is a
  derived average, never a shared mutable field.
- Episode ticks are member-scoped in the data model.
- Invitations are single-use and hashed at rest; the code shown in the demo is
  a fixture, not a secret.
- Votes are one per member per poll, enforced by the primary key.

## Replacing the demo store

1. Implement `lib/services/types.ts` against `fetch` calls to the Worker.
2. Add a `ServiceProvider` alongside (not inside) `DemoProvider`.
3. Switch the three data hooks (`useDemo` reads, mutations) to the service
   methods, keeping optimistic updates and the same toast copy.
4. Delete `lib/fixtures` from runtime imports once the D1 catalogue is seeded.
5. Keep the Sakuga wrappers untouched; they are presentation only.

## Known gaps in this preview

- Registration accepts the fixture code and does not create a real account.
- `Browser push` can request OS permission and send a test notification, but
  there is no subscription server.
- Export is local JSON; import is not implemented.
- Removing members, transferring ownership and editing group config are
  deliberately disabled until the backend exists.
