# Deployment — Outlanders

Two ways to run it: **Vercel + Neon** for the client's trial (2026-12-03, owner's choice; next section), and the **Hostinger VPS with Docker** recipe for the live site (the rest of this file). Recipe: `docs/STACK-RECIPES.md` › Vercel / VPS, Postgres, single owner login, Puck. None of this has been run against a real server. This build never deployed anything or touched a hosted service.

## Vercel + Neon (client trial)

Everything (pages, admin, gallery, uploads, membership applications) lives in Postgres, because Vercel has no lasting disk. Nothing here has been run against Vercel or Neon from this repo. The owner does these steps.

**Before:** push the repo to GitHub (or GitLab/Bitbucket). Vercel deploys from there.

1. **Project:** vercel.com → Add New → Project → import the repo. Framework: Next.js (detected). Install and build commands: leave the defaults (`pnpm install`, `next build`; pnpm comes from `packageManager`).
2. **Database:** in the project, Storage → Create → **Neon** (Postgres, free plan) → connect it to all environments. That sets `DATABASE_URL`, the pooled connection, which is the one to use. Tables are created on the first request, and hikes and products are seeded from the design.
3. **Environment variables** (Settings → Environment Variables, Production + Preview):
   | Variable | Value |
   |---|---|
   | `OWNER_EMAIL` | the client's or your sign-in email |
   | `OWNER_PASSWORD_HASH` | output of `node scripts/hash-password.mjs "<password>"`. Paste as is: **no** `\$` escaping in Vercel's dashboard (that's only for `.env` files). Use a real password, not `admin`: the site is public. |
   | `SESSION_SECRET` | 32+ random characters, e.g. `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` |
   | `NEXT_PUBLIC_WHATSAPP_NUMBER` | the club's number, digits only (`923001234567`). Empty = WhatsApp buttons say "not available yet". |
   | `NEXT_PUBLIC_SITE_URL` | optional. Without it, the project's production address (`https://<project>.vercel.app`) is used; set it once a custom domain is added. |
4. **Deploy.** Then check:
   - `/api/health` → `{"ok":true}`
   - `/sign-in` → `/admin` lists the seeded hikes and products
   - upload a photo in `/admin?tab=gallery` and Save; reload; it's still there
   - publish a text change in `/edit`; it shows on the live page
5. **Changing a `NEXT_PUBLIC_*` value** needs a redeploy (Deployments → ⋯ → Redeploy). Server values (`OWNER_*`, `SESSION_SECRET`) apply to new requests after a redeploy too.

**Free-plan fit (re-check current limits on vercel.com/pricing and neon.com/pricing):**
- Images are served as stored (`images.unoptimized`), so Vercel's image-optimisation quota isn't used. Site photos are WebP ≤ 200 KB (`assets/photos`, 1.5 MB in total), and uploads are shrunk to WebP ≤ 200 KB in the browser. The server refuses anything larger, well under Vercel's 4.5 MB request limit.
- Neon free storage holds the uploads comfortably: 500 photos ≈ 100 MB at most.
- Vercel's Hobby plan is for non-commercial use. Fine for a few days of testing; move to Pro, or to the VPS below, before the club runs on it.
- The sign-in limit (5 tries per 15 min) is counted per server instance on Vercel, so it's looser there. Acceptable for a trial.

**What starts fresh:** content saved locally (`.data/`) doesn't move. The Vercel site starts from the design's pages, hikes, products and gallery.

**Leaving Vercel:** `pg_dump` the Neon database and restore it into the VPS's Postgres. Uploads and card photos come with it, because they're tables.

## What ships

| Piece | File |
|---|---|
| App image (standalone Next.js, non-root, `HEALTHCHECK` on `/api/health`) | `Dockerfile`, `.dockerignore` |
| App + Postgres 17 + Caddy (automatic HTTPS) | `docker-compose.yml`, `deploy/Caddyfile` |
| Liveness | `GET /api/health` → `{ "ok": true }` |
| Page editor | `/sign-in` → `/edit`. Not linked from the public site. |

## Environment

| Variable | When | Notes |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | **build arg** | The public origin, e.g. `https://outlanders.pk`. Used in the sitemap and in WhatsApp "Sent from" links. |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | **build arg** | The club's number, digits only, international format (`923001234567`). Empty = the WhatsApp buttons say "not available yet". It's public by nature, because it appears in every wa.me link. |
| `DATABASE_URL` | runtime, **required** | `postgres://outlanders:<password>@db:5432/outlanders`. Tables are created on first use (forward-only migrations in `lib/db/migrations.ts`). |
| `OWNER_EMAIL` | runtime, **required** | The one person who can sign in to the editor. |
| `OWNER_PASSWORD_HASH` | runtime, **required** | Output of `node scripts/hash-password.mjs "<password>"` (scrypt). Changing the password means generating a new hash and restarting. In a `.env*` file that Next loads (e.g. `.env.local`), escape every `$` as `\$`. Docker Compose v2 also interpolates `env_file` values, so in `.env.production` write each `$` as `$$`. Check with `docker compose config` before the first start. |
| `SESSION_SECRET` | runtime, **required** | 32+ random characters. Rotating it signs the owner out. |
| `DATA_DIR` | runtime | Only used without `DATABASE_URL` (local development). With a database, uploads (`media_files`) and card photos (`card_photos`, personal data) are tables, so the database backup covers them. Uploads are WebP ≤ 200 KB, shrunk in the browser. |

The server refuses to start in production if any **required** value is missing. `next build` doesn't need them.

`NEXT_PUBLIC_*` values are inlined into the browser bundle at build time, so changing them means rebuilding the image.

## First deploy

1. VPS: Ubuntu LTS, SSH keys only, a non-root sudo user, and a firewall open on 22/80/443 only. Install Docker and the compose plugin.
2. Point the domain's A/AAAA records at the VPS. Put the domain in `deploy/Caddyfile` in place of `example.org`.
3. Build the image. Do it on the VPS, or build locally and then run `docker save | ssh … docker load`:
   `docker build --build-arg NEXT_PUBLIC_SITE_URL=https://<domain> --build-arg NEXT_PUBLIC_WHATSAPP_NUMBER=<digits> -t outlanders:<git-sha> .`
4. Next to `docker-compose.yml`, create two files. Never commit them.
   - `.env.db`: `POSTGRES_USER=outlanders`, `POSTGRES_PASSWORD=<random>`, `POSTGRES_DB=outlanders`.
   - `.env.production`: `DATABASE_URL=postgres://outlanders:<same password>@db:5432/outlanders`, plus `OWNER_EMAIL`, `OWNER_PASSWORD_HASH` and `SESSION_SECRET`.
5. Run `APP_TAG=<git-sha> docker compose up -d`. Then check two things:
   - `curl https://<domain>/api/health` returns `{"ok":true}`.
   - `https://<domain>/sign-in` lets the owner in, `/edit` opens the editor, and `/admin` lists the seeded hikes and products.

## The page editor

- **Editable:** the Home page. The owner can reorder, duplicate, remove and re-add sections, and edit every section's text by clicking it on the canvas and typing (the side panel holds the same fields). Repeated items (club stages, weekly sessions, facts, perks, rules, steps) can be added, removed and reordered within limits.
- **Building blocks:** the owner can also compose new sections from Layout (Section, Columns, Stack, Spacer, Divider) and Basics (Heading, Text, Image, Button, Card) blocks. Each has a Style tab: colours from the design palette (or a hex), type sizes from the design scale, per-device spacing, alignment, radius and visibility. Images are a club photo or an upload (JPEG/PNG/WebP, checked by file signature). Links are site paths, `#anchors`, `https:`, `mailto:` or `tel:`. The save route refuses unsafe rich text and a second H1.
- **Not editable:** the ready-made sections' layout, colours and type, which come from the design.
- **Hikes & store blocks:** "Hike or trip" and "Product" show one admin item by its code, with Show switches (price, places, colours …). A draft, archived or unknown code shows a note in the editor and nothing on the live site.

## The admin (`/admin`)

- **Where:** behind the same owner sign-in. It holds hikes, training, day trips, treks, expeditions and store products: create, edit, set Draft / Live / Archived, or delete for good (with a confirm). A page block pointing at a deleted code shows nothing. The Gallery tab holds the gallery photos.
- **Codes and page addresses** are fixed once saved. Prices, places left, dates and photos can change any time.
- **When changes show:** a save refreshes the catalogue cache straight away (`revalidateTag("catalogue")`), so every list, page and block shows the change on the next page load.
- **Storage:** the `catalogue_items` table (migration `002_catalogue`, runs by itself on the first database call after deploy). On first use it's seeded from `content/activities.ts` and `content/products.ts`, so day one looks like the design.
- **Reading items:** `docker compose exec db psql -U outlanders -c "select code, type, status, updated_at from catalogue_items order by type, code"`.
- **Publishing:**
  - Saves to the `pages` table and refreshes the live page right away.
  - Without saved data, Home shows the design's seed (`features/page-builder/config/seed.ts`).
  - A new deploy refreshes the prebuilt Home within a minute.
- **Sign-in:**
  - One generic error for any mismatch, at most 5 attempts per 15 minutes per address.
  - An 8-hour `httpOnly` session cookie.

## Routine

- **Deploy:** build a new tag, then run `APP_TAG=<new> docker compose up -d`.
- **Rollback:** run `APP_TAG=<previous> docker compose up -d`. Migrations are forward-only, so an older image still reads the newer tables.
- **Logs:** `docker compose logs -f app` (or `db`).
- **Backups:**
  - Hostinger snapshots.
  - A nightly `docker compose exec -T db pg_dump -U outlanders outlanders | gzip > /backups/db-$(date +%F).sql.gz`.
  - Sync `/backups` off the server.
- **Reading submissions:** `docker compose exec db psql -U outlanders -c "select * from membership_applications order by received_at desc"` (also `email_signups`). Card photos are rows in `card_photos`, named by `photo_file`.

## Limits of this setup (swap points)

- **The rate limit is per-process memory** (`lib/server/rate-limit.ts`). That's fine for one container. With more than one instance, it needs a shared store.
- **Bot check:** a honeypot plus rate limiting. Cloudflare Turnstile needs an account and keys, so the owner has to set it up.
- **Email:** signups are stored, not sent anywhere. Pick an email provider, then forward from `app/api/updates/route.ts`.
- **One editor account.** More editors → a users table, behind the same `lib/auth/dal.ts`.

## Verify status

- `next build`: ✓ locally.
- Unit and route tests: ✓, including login, publish (401/400/200) and sign-out.
- e2e on a local dev server with the disk store: the editor journey ✓, the link crawl ✓, 320 px ✓. Accessibility ✗: colour contrast on two design tokens (see the build log).
- **Not run against Postgres:** no Postgres was available locally. The SQL in `lib/db/` is typechecked but has never executed. Run the e2e suite once with `DATABASE_URL` pointing at a test database before the first deploy.
- **Admin + catalogue (2026-12-02):** unit and route tests ✓. `next build`, the admin e2e journey and screenshots were not run in that session; run `pnpm build` and sign in to `/admin` once before deploying.
- **Not run:** `docker build` and the container health check. Docker couldn't be run in this session.
- **Vercel prep (2026-12-03):**
  - Passed: `next build` (production, own folder), tsc, eslint and vitest 148/148.
  - Browser check on a separate dev server: a 3.7 MB, 4032×3024 JPEG picked in `/admin?tab=gallery` arrived as a 177 KB, 1280×960 WebP; 0 console errors.
  - **Still not run against Postgres** (none available here; this session may not touch hosted services). The SQL was reviewed by hand, and migrations now take an advisory lock for instances starting together. The first real run is the Vercel deploy itself, so do the four checks in step 4 before handing it to the client.
