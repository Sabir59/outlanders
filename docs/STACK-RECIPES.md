# 🧩 Stack Recipes — the add-ons that change per project

The core stack is fixed ([ARCHITECTURE.md](./ARCHITECTURE.md)). Add-ons — visual editor, hosting, database, auth — are picked per project in the brief (`docs/app/README.md` §3). A recipe says **where an add-on plugs into the architecture** so every contract still holds. This file grows: each new tool you use once becomes a recipe you reuse.

## 1. Recipe shape

Every recipe has the same sections, so the agent can turn it into build stages and deployment steps mechanically:

- **For** — what the product gets from it.
- **Needs** — runtime, storage or other add-ons it requires.
- **Where it lives** — files and folders, in [PROJECT-STRUCTURE.md](./PROJECT-STRUCTURE.md) terms.
- **Contract adjustments** — how the existing rules apply to it (never a silent exception).
- **Build stages** — what it adds to `docs/app/build-plan.md`.
- **Deployment** — what it adds to `docs/app/deployment.md`.
- **Verify** — tests it adds.
- **Re-check before use** — version-sensitive facts to confirm in the official docs at intake, not from memory.

## 2. Rules

1. **Unknown tool → write the recipe first.** If the brief names a tool with no recipe here, read its current official docs, write a recipe in the shape above into `docs/app/stack-notes.md`, build with it, and list it in the final report under *Decisions made* as "new recipe — promote to STACK-RECIPES.md".
2. **Installed version wins.** Package names, APIs and config keys change. Read what is installed (`package.json`, the package's types) before following a snippet.
3. **Run the compatibility checks (§3) at intake.** A conflict is not a reason to stop: pick the closest working option, log it, and list what you need from the owner.

## 3. Compatibility checks (intake)

| If the brief has… | It needs… | Conflict |
|---|---|---|
| An editor/CMS that saves content, auth, forms that post, payments | a **server runtime** (route handlers) + storage | static-only hosting |
| Payments, webhooks | the app reachable over **HTTPS** at a stable URL | — |
| Static export (`output: 'export'`) | — | no route handlers, Server Actions, `proxy.ts`, ISR or built-in image optimisation |
| File-based storage (JSON on disk) | a **persistent disk** | serverless and most managed hosts (the filesystem resets on deploy) |
| More than one editor/admin | a users table (database) | the `single owner login` recipe |

---

## 4. Visual editors & content

### Puck — visual page builder

- **For:** the owner edits pages by dragging blocks made from **our own** components. No developer needed for copy, images or section order.
- **Needs:** server runtime · storage for page data (Database recipe, or a file on a persistent disk) · an owner login (Auth recipe).
- **Where it lives:**

```
features/page-builder/
├── config/puck.config.tsx        one block per editable Figma section/component, same names as Figma
├── components/editor.tsx         "use client" — the Puck editor; onPublish → usePublishPage()
├── components/page-renderer.tsx  renders saved page data with the same config
├── hooks/use-publish-page.ts
├── schemas/page-data.schema.ts   Zod shape of a saved page (validated again on the server)
└── types/index.ts
api/pages.ts → hooks/api/pages/ → app/api/pages/route.ts   (verifySession → validate → write)
app/(site)/[[...slug]]/page.tsx        loads page data on the server, renders page-renderer; notFound() when none
app/(editor)/edit/[[...slug]]/page.tsx verifySession() first, then the editor
```

- **Contract adjustments:**
  - **Blocks wrap existing components.** A block's `render` composes `components/shared` and feature components. Its field names are the Figma prop names.
  - **Tokens still rule.** No field accepts a raw colour, pixel size or font. Style choices are `select`/`radio` fields whose options are variant or token names (`variant: default | outline`, `background: card | muted`). Text and images are free fields.
  - **Content authority:** Figma defines the blocks, layout, tokens and the *first* version of the content. After launch, saved page data is the source for text and images on editable pages. Write this into `docs/app/content-rules.md`.
  - **Seed from the design.** The first page data is generated from the design's screens, so the first render matches Figma and the screenshot comparison still applies.
  - **Third-party UI:** Puck's editor CSS is imported only in the editor route. The editor route is excluded from the design comparison, and axe findings inside Puck's own UI are reported, not fixed.
- **Build stages:** (1) blocks for every editable section + renderer + seed data · (2) save API + storage · (3) editor route behind login.
- **Deployment:** the storage (table or path), the editor URL, how the owner account is created.
- **Verify:** schema unit tests (valid, invalid, unknown block) · route handler: no session → 401, bad data → 400 · e2e: log in → change a heading → publish → the public page shows it.
- **Re-check before use:** the current package name and version (it has been published as `@measured/puck` and later under the `@puckeditor` scope); the server-render entry point; the data shape (`content`, `root`, zones/slots).

### None (content from the design)

Copy and data live in `content/` as typed modules (pure data, typed loaders). Changing text means a code change and redeploy. This is the default.

---

## 5. Hosting

### Hostinger

Hostinger sells several products and they don't fit Next.js equally well. **Name the plan type in the brief**: `Hostinger VPS` · `Hostinger Node.js app` · `Hostinger shared`. With just `Hostinger`, the agent assumes VPS and logs it.

| Plan type | Works with this stack? | How |
|---|---|---|
| **VPS** (default) | Yes, fully | Standalone Docker image (or Node + PM2) behind a reverse proxy (Nginx or Caddy) with Let's Encrypt TLS; database on the same VPS or managed |
| **Managed Node.js app** (on plans whose hPanel offers it) | Usually | The host builds and starts the app from Git (`next build` / `next start`). Check Node version, env vars, persistent storage and cron support first |
| **Shared web hosting** (no Node) | Static export only | `output: 'export'` → no route handlers. That rules out saving from Puck, logins and posting forms (§3) |

- **Where it lives:** `Dockerfile` (`output: "standalone"`, non-root, `HEALTHCHECK`), `docker-compose.yml` (app + database when self-hosted), `deploy/` (reverse-proxy config, example cron lines).
- **Contract adjustments:** one reverse proxy in front → `TRUSTED_PROXY_HOPS=1`. HSTS is sent only once TLS works.
- **Deployment (VPS):** Ubuntu LTS · SSH keys only, non-root user · firewall open on 22/80/443 only · Docker + compose · reverse proxy + certificate auto-renewal · env file on the server (never in the repo) · deploy = build the image, ship it, `docker compose up -d` · rollback = previous image tag · backups = Hostinger snapshots **plus** scheduled database dumps copied off the server · scheduled jobs = system cron calling `/api/jobs/*` with the jobs secret · logs = `docker compose logs`.
- **Verify:** `docker build` succeeds locally and the container answers `/api/health` (in `verify` only when Docker is available, otherwise `blocked: no docker`).
- **Re-check before use:** current Hostinger plan features: which plans run Node.js apps, the Node versions offered, Docker templates on VPS.

### Any Docker host (default)

Same `Dockerfile` as the Hostinger VPS recipe. [DEPLOYMENT-RUNBOOK.md](./DEPLOYMENT-RUNBOOK.md) covers the rest.

### Vercel

No Dockerfile. Route handlers run as functions, so there's no persistent disk: storage must be a database or blob store (§3). Scheduled jobs use the platform's cron config. Env vars are set per environment in the dashboard.

---

## 6. Data & auth

### Postgres (default database)

- **Where it lives:** `lib/db/` (`server-only`): the client, queries and migrations folder. The connection string is read only in `lib/env.server.ts`.
- **Contract adjustments:** only `lib/db/` (and `lib/auth/`) touch the database; route handlers and Server Components go through it. Migrations are forward-only. The seed never runs in production.
- **Re-check before use:** pick the client or ORM at intake (log the choice) and follow its current migration workflow.

### Single owner login (default auth when an editor exists)

- **For:** one person edits the site. No sign-up, no user table.
- **Where it lives:** `lib/auth/` per [UMDA §4.vii](./UMDA-architecture-contract.md): an `httpOnly` session cookie, `verifySession()` in the DAL, `proxy.ts` for optimistic redirects. A sign-in form follows the form contract.
- **Credentials:** `OWNER_EMAIL` and `OWNER_PASSWORD_HASH` (a slow hash such as argon2 or bcrypt) in server env, plus `SESSION_SECRET`.
- **Upgrade path:** more than one editor → a users table in the database, same DAL.
- **Verify:** wrong password → generic error · sign-in is rate-limited · the editor and save API return 401 without a session.
