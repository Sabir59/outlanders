# 🚀 Deployment Runbook (universal template)

Every project gets its own runbook at `docs/app/deployment.md`, written from this template when the build plan reaches its deploy-ready stage. The agent **writes** it; it never **runs** a step that touches a hosted service ([CLAUD_PERMISSIONS.md](./CLAUD_PERMISSIONS.md) §5). Fill in what the project has and delete the sections it doesn't. Don't leave empty placeholders. The host-specific steps (server setup, TLS, deploy and rollback commands) come from the hosting recipe the brief names in [STACK-RECIPES.md](./STACK-RECIPES.md) §5.

## 1. What gets deployed

One row per deployable piece. Typical rows:

| Piece | Source | Notes |
| --- | --- | --- |
| Web app | `Dockerfile` (Next.js `output: "standalone"`, current LTS Node, non-root user, `HEALTHCHECK` on the health route) **or** the host's Next.js integration (Vercel, Netlify…) | Port, whether it's stateless and can scale horizontally |
| Database | `<migrations folder>` (forward only) | Engine and version, extensions or auth schema it relies on |
| Seed | `<seed file>` | Local and staging only, **never** production |
| Scheduled jobs | `POST /api/jobs/*` | Driven by any scheduler (§5) |

## 2. Environment

- `.env.example` documents every key. `lib/env.ts` (public) and `lib/env.server.ts` (secrets) validate them with Zod at start-up ([UMDA §6](./UMDA-architecture-contract.md)). An invalid environment logs one fatal line and exits non-zero. Say that here so the owner checks the log first when a container restarts in a loop.
- List **required in production** and **optional** keys separately. For each optional key, say what turns on when it's set.
- `NEXT_PUBLIC_*` values are inlined at **build** time: pass them as build arguments, and rebuild to change them.
- Name the one file that reads each high-privilege key (service-role keys, payment secrets), and the architecture test that enforces it. Such keys never get a `NEXT_PUBLIC_` prefix.
- Behind a load balancer or CDN: document how the real client IP is derived (trusted proxy hops), because rate limits and bot checks depend on it.

## 3. First deployment (the owner runs these)

1. **Local proof (no network):** install, `pnpm verify`, then run the production build locally (`next build && next start`, or the container) and open it.
2. **Local database** (if any): start it, apply migrations and the seed, point the app at it, and run the database tests.
3. **Hosted services** (owner): create the project or database, apply migrations from a trusted machine, and import real data instead of the seed.
4. **First admin / owner account** (if the app has roles): how it is created.
5. **Build and run:** the exact build and run commands, with the build arguments and env file.
6. **TLS and domain** at the host or CDN. The app sends HSTS, so serve it over HTTPS only.
7. **Smoke test:**
   - the health route returns 200, and the readiness route (if any) returns 200;
   - one critical user flow works end to end;
   - `/_next/image?url=<a real image>&w=828&q=75` returns `image/avif` or `image/webp`. The original JPEG/PNG means `sharp` is missing from the runtime image.

## 4. Third-party services (payments, email, webhooks)

Per service: which keys and flags enable it, test mode first, webhook URLs and the events to subscribe to, where the owner sees and reverses money or messages (refunds in the PSP dashboard, bounces in the email provider). Webhooks verify the vendor signature and are idempotent ([UMDA §6.iii](./UMDA-architecture-contract.md)).

## 5. Scheduled jobs

All are `POST` with `Authorization: Bearer $JOBS_SECRET`, idempotent and safe to overlap.

| Endpoint | Every | Does |
| --- | --- | --- |
| `/api/jobs/<name>` | `<interval>` | `<one line>` |

Example (any cron): `curl -fsS -X POST -H "Authorization: Bearer $JOBS_SECRET" https://<domain>/api/jobs/<name>`.

## 6. Operations

- **Logs:** where server errors go (`instrumentation.ts`). Users see the same error `digest` as a reference on the error page, so support can match the two.
- **Health:** liveness (the process is up) vs readiness (dependencies answer, 503 otherwise), and who polls each.
- **Backups:** what is backed up, how often, and confirmation that a restore was tested before launch.
- **Rotating secrets:** for each secret, what rotation breaks (rotating the session secret signs everyone out and invalidates signed links already sent).
- **Rollback:** redeploy the previous build or image. Migrations are forward-only, so undoing a schema change means writing a new migration.
- **Data requests** (if the app stores personal data): how a user exports and deletes their data.

## 7. Never

The project's hard rules, for example: run the seed on production; edit an applied migration; push a migration that disables row-level security; expose a service-role or payment secret; point a development machine at the production database.
