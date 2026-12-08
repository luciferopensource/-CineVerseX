# CineVerseX — deployment runbook

Status: **prepared, not deployed.** The OpenNext Worker build and local workerd
preview pass; the remote Worker, its secrets and the production first-owner
bootstrap do not exist yet.

Account verified with Wrangler on 2026-12-07. Do not run any deploy command in
this document without the owner's explicit approval.

## Resources

| Resource | Value |
| --- | --- |
| Worker name | `cneversex` |
| D1 database | `cineversex-db` |
| D1 ID | `94221420-e3a1-4589-87fa-1f734a16e1a3` |
| D1 binding | `DB` |
| Migrations | `0000_nebulous_swordsman.sql`, `0001_rare_victor_mancha.sql` |
| Local migration state | applied |
| Remote migration state | applied to the new empty database |
| R2 | not created / not configured |

Remote row counts immediately after migration (verified):

```
user=0 profiles=0 groups=0 group_members=0 invitations=0 titles=0
reviews=0 notifications=0 activity_events=0
```

## 1. Prerequisites

- Node.js 20+ and npm.
- `npx wrangler whoami` shows the intended Cloudflare account.
- The domain/origin that Better Auth will use is known.
- The owner has generated two random secrets privately:

```sh
node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"
```

Do not paste either secret into chat, Git, a URL or a screenshot.

## 2. Build checks

```sh
npx tsc --noEmit
npm run lint
npm run build
npm run cf:build
```

`npm run cf:build` creates `.open-next/worker.js` and `.open-next/assets/`.
The Worker config must keep:

```jsonc
"vars": { "NODE_ENV": "production" }
```

Without it, Better Auth POSTs fail in workerd with
`Dynamic require of "fs" is not supported` because Next loads its development
console extension.

## 3. Remote database

Inspect before acting:

```sh
npx wrangler d1 list
npx wrangler d1 migrations list cineversex-db --remote
```

Apply only to the verified database:

```sh
npx wrangler d1 migrations apply cineversex-db --remote
```

The schema migrations create empty tables only. Re-check the zero counts:

```sh
npx wrangler d1 execute cineversex-db --remote --json \
  --command "SELECT COUNT(*) AS n FROM titles;"
```

Do not reuse existing data without inspecting it. Do not delete a D1 database,
R2 bucket or Worker that has not been verified as CineVerseX property.

## 4. Worker secrets

Set after the first deploy creates the Worker (or via the dashboard):

```sh
npx wrangler secret put TMDB_API_KEY
npx wrangler secret put TVDB_API_KEY
npx wrangler secret put OMDB_API_KEY
npx wrangler secret put BETTER_AUTH_SECRET
npx wrangler secret put BETTER_AUTH_URL
npx wrangler secret put CINEX_BOOTSTRAP_SECRET
```

`BETTER_AUTH_URL` must be the public HTTPS origin, for example
`https://cineversex.example.com`, with no trailing slash. Locally it can be
omitted; the auth config allows `localhost:*` and `127.0.0.1:*` only for
development.

Do not set any of these as plaintext `vars` in Git.

## 5. Deploy

Only after explicit approval:

```sh
npm run deploy
```

Then verify, in this order:

1. `GET /api/setup/status` returns `{"complete":false}` (no owner yet).
2. Open `/setup/owner` and create the owner with the bootstrap secret.
3. `GET /api/setup/status` returns `{"complete":true}` and a second bootstrap
   attempt is rejected.
4. Sign in, create one invitation from Admin, register a second account in a
   clean browser, and confirm both see the same title after one member adds it.
5. Confirm the second account has independent watch status and cannot open
   `/admin` or another member's private state.
6. Check the D1 rows for the new users, profile, group membership, invitation
   redemption and title.

If any step fails, do not describe deployment as successful.

## 6. Database backup and restore

Before a production migration:

```sh
mkdir -p backups
npx wrangler d1 export cineversex-db --remote \
  --output "backups/cineversex-$(date +%Y%m%d-%H%M).sql"
```

- Keep backups private; they contain account and session rows.
- Do not commit backups.
- Restore into a separate database first, verify it, then follow the approved
  production procedure.
- Rolling back code does not roll back migrations. Keep migrations
  backward-compatible: add nullable columns, deploy code, backfill, then drop
  old columns only after a backup and approval.

## 7. Rollback notes

- A failed Worker deploy can be rolled back in the Cloudflare dashboard to the
  previous version, but the D1 schema may already be newer. Code must tolerate
  the newer schema, or restore the database only after an approved backup.
- Never run `wrangler d1 delete`, `git reset --hard`, `git clean -fd` or a
  database truncate as a troubleshooting shortcut.

## 8. Pending after deployment

- Create/bind R2 `cineversex-avatars` and implement validated avatar uploads.
- Configure an email provider before enabling verification or password reset.
- Configure Web Push/VAPID only if a real delivery service is added.
- Add rate limiting (Cloudflare Rate Limiting or Turnstile) around login,
  registration and invitation redemption.
