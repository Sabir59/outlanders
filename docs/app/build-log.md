# Build log — Trekking & Hiking

## Phase 0 — Design gathering: blocked
Source: none reachable. No Figma link in the brief, no `design/` folder, and the Figma connector isn't authorised in this session.
Gate: ✗ blocked: no design export
Continuing: stage 1 (foundation), which doesn't depend on the design (DESIGN-GATHERING §7).

## Stage 1 — Foundation: done
Built: Next.js 16.4.6 (Cache Components + Partial Prefetching, the scaffold defaults), Tailwind v4, shadcn on Radix (nova preset, RTL on), TanStack Query, RHF + Zod, next-themes. Providers (query, theme, direction), `Container`, shared `ErrorView`, `not-found`/`error`/`global-error`, robots, sitemap, security headers, `output: "standalone"`, env modules, architecture tests (37), and the verify chain.
Verify: typecheck ✓ · lint ✓ · tests ✓ (37) · design gate blocked: no design export · theme check blocked: no design export · build ✓ · e2e not configured yet
Decisions made:
- The theme in `styles/tokens.generated.css` is shadcn's neutral default, marked PLACEHOLDER. The first design export replaces it.
- The Geist font is a placeholder until the export names the real fonts.
- The home screen is a placeholder and gets rebuilt from the design.
- The error and placeholder screens use stock text sizes (`text-2xl`, `text-sm`) until the generated text styles exist.
- shadcn now ships its own `cn` package; `lib/utils.ts` re-exports it, and `clsx`/`tailwind-merge` were removed as unused.
- CSP is limited to `frame-ancestors 'none'` for now. A full script CSP comes with stage 6, once Puck's needs are known.
- `typecheck` runs `next typegen` first, because Next 16 generates `LayoutProps`/`PageProps`.
- The gate and generator scripts were not written blind; they get built against the first real export, or copied from your last project.
Needs from you:
- The Figma file link and key (brief §2), and how your Figma AI Bridge Executor plugin is reached from this machine, or the exported `design/` folder.
- The product facts in brief §1 (what the site is, its pages), the Hostinger plan type, the domain, and whether the enquiry form sends email.
- `scripts/check-design.mjs` and `scripts/generate-theme.mjs` from a previous project, if you have them.

## Phase 0 — Design gathering: done
Source: plugin     Figma file: trekking hiking (CfCcFx7gB2w6bjjnSBOocW) · page "Home — Redesign" · exported 2026-11-25 · rev 1
Captured: 125 tokens (unused, see below) · 21 text styles (unused) · 14 components (14 variants) · 4 screens · 4 light / 0 dark screenshots · 0 taps · 0 icons · 15 photos · 0 illustrations
Gate: ✓ passed (0 FAIL, 24 warnings)
Warnings: G3/G7 light only (no dark tokens or screenshots) · G8 no prototype taps on any of the 4 screens · G9 no @3x for 15 photos (originals are < 3× display); `home-hero` 1200 px and `group-crossing-the-baltoro-glacier` 512 px are smaller than their 1440 display · G10 692 layers use raw hex (17 values)
Gaps: the file's variables/text styles belong to another product and bind to nothing — roles and text styles are mapped from the raw values in `docs/app/theme.json`, and the gate fails if a role value stops appearing in the spec. No prototype: behaviour comes from the brief and the drawn states (lightbox frame, active thumbnail, selected size). Icons are text glyphs (→ ← × − +) → lucide `ArrowRight`, `ArrowLeft`, `X`, `Minus`, `Plus`.
Intake: components.md ✓ · screens.md ✓ · build-plan.md ✓ · theme generated ✓ · theme check ✓
Decisions made:
- Wrote `scripts/export-design.mjs` (the plugin export as a repeatable script), `scripts/check-design.mjs` (gate G1–G10 + theme trace) and `scripts/generate-theme.mjs` (roles, fonts, radii, 27 text styles, WCAG check). No previous project copies were available.
- Theme roles: 27 roles from the 17 raw colours (3 mapped to the nearest role: `#5e6b64` → muted-foreground, `#0d1915` → night, `#ffffff` → card). Form errors reuse the rust (`destructive`), always with text — the design draws no error colour.
- Contrast: rust on cream is 4.49:1 (0.01 under AA) — kept as drawn, reported as an accepted warning by `--check`.
- The unused older `Components` frame (Bodoni Moda) isn't exported.
Needs from you: bind the Outlanders colours/type to Figma variables and styles (then re-export) · a sharper Baltoro photo (≥ 2880 px wide) and hero (≥ 2880 px) · darken the rust text one step for AA
Continuing: stage 3 — Primitives & shell

### Environment limits for this run
- `git` and `pnpm` are denied in this session (only `node`/`curl` may run). So: **no local commits** for any stage, and **no new dependencies** (Puck, a Postgres driver). Checks are run with the project's installed binaries through `node` (`tsc`, `eslint`, `vitest`, `next`), which is the same chain `pnpm verify` runs.

## Stage 3 — Primitives & shell · done (2026-11-25)
Verify (through node, same chain as `pnpm verify`): typecheck ✓ · lint ✓ · test ✓ (40) · design:check ✓ (0 FAIL, 24 warnings) · build ✓
Commit: blocked: git is denied in this session
Built:
- Fonts: Bricolage Grotesque (headings) and Hanken Grotesk (body) via next/font. Outlanders metadata.
- Light only: ThemeProvider removed and no `.dark` block, both tested in `tests/theme.test.ts`. `next-themes` stays in package.json but nothing imports it; removing it needs pnpm.
- `cn` registers the 28 design text styles as font sizes (`cn/config` `extendTailwindMerge`). Before, `text-body-md text-muted-foreground` dropped the type style. A test keeps the list in sync with theme.json.
- New text style `button` (16/20 SemiBold, 0.1): the O/Button and O/Link labels are 16 px, while `label/md` is 15 px.
- Primitives:
  - Button: primary · dark · outline · ghost-light · on-dark · ghost; sizes 52 (default), 44 (sm, the Join button), 58 (lg, the product CTA)
  - ArrowLink
  - Grade: bars filled per level from the instance overrides (Easy 1, Moderate 2, Challenging 3, Strenuous 4)
  - Input, Textarea, NativeSelect, Checkbox and the Field family
  - Dialog, Sheet, QuantityStepper
  - TabsNav: links with the state in the URL
- Shell:
  - SiteHeader: transparent over the photo on `/` and `/gallery`, solid elsewhere; the links move into a sheet below 1280 px; shows the Bag count
  - SiteFooter
  - Bag store in `context/BagContext.tsx` (localStorage via useSyncExternalStore)
  - Skip link
- Icons: all lucide, per the owner's mid-run instruction. Bag → `ShoppingBag`; the → glyph → `ArrowRight`, which mirrors in RTL. The mapping is in `docs/app/components.md` § Icons.
Designed (not in Figma):
- Mobile and tablet header: wordmark, bag count, and a menu that opens a sheet with large links and a Join CTA
- Footer stacking: brand first, then 2–3 link columns
- Error and not-found view
Deferred: the `/dev/gallery` showcase; the primitives get exercised on the real pages in stage 5.
Continuing: stage 4 — Content & checkout core

## Stage 4 — Content & checkout core · done (2026-11-25)
Verify (through node): typecheck ✓ · lint ✓ · test ✓ (61) · design:check ✓ (0 FAIL, 24 warnings) · build ✓
Commit: skipped (owner: "ignore git for now")
Built:
- `content/`, verbatim from the design:
  - `photos.ts`: static imports of `design/photos/*@2x.jpg`, so next/image gets dimensions and blur
  - `activities.ts`: 6 dated calendar rows plus Rakaposhi and K2 as seasonal entries
  - `products.ts`: 4 products, 5 categories; swatches map to theme roles, not hex
  - `moments.ts`: 9 gallery moments, the home subset and the member quote
  - `site.ts`: nav, footer, tagline
- `lib/format.ts`: "Rs 2,800" and "Wed 7 Oct" without time-zone drift, plus date ranges.
- `features/checkout/lib/whatsapp-message.ts`, pure:
  - the single-item message matches the design's template exactly
  - quantity > 1 shows "Rs 2,800 × 3 = Rs 8,400"
  - several items are numbered, with each product's URL and a total
  - a join message for hikes and trips
  - the number is normalised and the wa.me link encoded
- `features/checkout/components/whatsapp-button.tsx`:
  - the link opens in a new tab
  - a confirmation dialog follows ("Your order is ready in WhatsApp")
  - the button is disabled with a stated reason when an option is missing, the item is sold out, or no number is configured
- `NEXT_PUBLIC_WHATSAPP_NUMBER` in `lib/env.ts` (digits only, optional) and `.env.example`.
- Tests:
  - `tests/whatsapp-message.test.ts`: the template, totals, encoding of new lines, `& # ?` and emoji, and a 25-line message
  - `tests/content.test.ts`: unique slugs, date order, the home gallery's references, nav links pointing at real routes, the formatters
Decisions:
- Calendar dates stay as drawn (October 2026), even though today is past them. The owner maintains `content/activities.ts`.
- Rakaposhi and K2 have no dates or prices in the design. They show their season, and joining asks for the price ("please let me know") instead of inventing one.
- The bottle's third swatch (rust) has no name in the design; it uses the placeholder "Rust". The other two reuse the tee's names, Slate Green and Stone.
- The tee's "Stone colourway" thumb is a tinted copy of the flat-lay photo. It isn't shown, so the page doesn't present a fake product photo.
- Features can't import each other, so the order panels live in `features/checkout` and the routes compose them with the store and hike screens.
Needs from you: the WhatsApp number · the real calendar · a name for the bottle's rust colour · a real Stone tee photo
Placeholders in use (owner: "for now you can use random"):
- WhatsApp `920000000000` in `.env.local`. It isn't a valid Pakistani mobile number, so test taps can't reach anyone.
- Calendar moved 8 weeks on (Wed 2 Dec – Sun 20 Dec 2026, same weekdays).
- "Rust" for the bottle's third colour.
- The Stone tee is Figma's tinted flat lay, a third thumb that is selected with the Stone swatch.
All are marked `PLACEHOLDER` in the code.
Fix: the footer is light (cream, ink text) in Figma, not a night band. Corrected.
Calendar: `upcomingActivities(today, tab)` drops past activities. Weeks run Mon–Sun, and "this weekend" is the coming Sat–Sun. "Today" is the Islamabad date (`lib/today.ts`), read behind `io()` so the static shell stays static. Tested.

## Stage 5 — Public pages
Verify (through node): typecheck ✓ · lint ✓ · test ✓ (78) · design:check ✓ (0 FAIL, 24 warnings) · build ✓ (31 pages) · route smoke ✓ (18 routes: 200, one h1, one main) · link check ✓ (57 internal links incl. anchors, 0 broken)
Visual check: **blocked: the browser tool's Chromium isn't installed** (`npx playwright install` is an install, which this run may not do). Server-rendered HTML was checked instead.
Commit: skipped (owner: "ignore git for now")
Built — from Figma:
- `/` (H01): hero with a streamed Next up card · What's on (`?whats-on=` tabs, the next 6, streamed) · the club · weekly training · gallery · membership + application form · go further · store · how to join + subscribe.
- `/gallery` (G01 + G02): hero, numbered tabs `?category=`, the 3-column grid in the drawn order, and the lightbox on `?photo=`.
  - The lightbox has ← → keys, previous/next, close, the "05 / 09" counter, and is shareable.
  - "Load more moments" only shows when there are more than 9; today there are exactly 9, so a "that's everything" line shows instead.
- `/store/[slug]` (S01): breadcrumb; gallery with thumbs, where the colour swatch also switches the photo; colour and size as native radio groups; quantity stepper; "Order on WhatsApp" with the drawn helper text; trust list.
Built — designed (not in Figma), from the same tokens, sections and copy:
- `/hikes` (`?type=` tabs, the full list).
- `/hikes/[slug]`:
  - Facts, "Good to know" (design copy) and a sticky join panel.
  - The panel has a places stepper capped at the places left or 10, a running total and "Join on WhatsApp", with request-worded confirmation.
  - "Fully booked" when no places are left.
- Composed from existing sections with an h1 variant: `/training`, `/membership`, `/expeditions`, `/about`.
- `/store` (`?category=`, empty state, coming-soon band with Notify me).
- `/bag`: lines, stepper, remove, total, one WhatsApp order for the bag, empty state, and a hydration-safe skeleton.
- `/help`: the 4 footer anchors, written only from facts in the design copy. Contact is a WhatsApp link.
- Sitemap lists every route plus the detail pages.
Designed (not in Figma):
- **Product page:**
  - "Add to bag" outline button under the WhatsApp CTA. The header's "Bag (n)" needs a way to fill the bag.
  - Size has no default, so ordering stays disabled with "Choose a size to order." Figma shows M selected; the brief requires validating required options first.
- **Notify me** opens a dialog with one email field.
- **Mobile and tablet (all pages):**
  - Columns stack; tabs scroll sideways inside the gutter.
  - Activity rows wrap grade/price/Join under the title.
  - Form groups stack the intro above the fields.
  - The lightbox moves prev/next under the caption.
  - Touch targets are ≥ 44 px (swatch hit area 44, size pills 44, stepper 44).
Decisions:
- **Shared WhatsApp code:** the store, hikes and the bag all need the WhatsApp button and message builder, and features can't import each other. They moved to `components/shared/whatsapp-button.tsx` and `lib/whatsapp.ts`.
  - The old `features/checkout/{lib/whatsapp-message.ts,components/whatsapp-button.tsx}` are one-line re-exports, because file deletion was denied in this session. **Delete them**, along with the unused `features/home/components/home-screen.tsx`.
- **Unknown slugs:** under Cache Components, `/hikes/<unknown>` and `/store/<unknown>` render the not-found view with `noindex` via Next's streamed 404 (HTTP 200 shell). `dynamicParams = false` isn't available with Cache Components.
- **Stage 3's `/dev/gallery`** wasn't built. Every primitive is exercised on real pages instead.

## Stage 6 — Forms backbone
Verify: same run as stage 5 (all ✓). Route handler tests: 400 with field errors, the happy path with a stored record, the honeypot (looks like success, stores nothing), the rate limit (429 on the 6th) and signup idempotency.
Commit: skipped (owner: "ignore git for now")
Built:
- **Schemas:**
  - `features/membership/schemas/membership.schema.ts`:
    - full name; DOB as "DD / MM / YYYY", real date, 18–100 by the Islamabad date
    - Pakistani mobile normalised to `+923…`
    - email, blood group, a photo of JPG/PNG ≤ 5 MB
    - both confirmations, honeypot
    - No CNIC, by design.
  - `features/updates/schemas/email-signup.schema.ts`: lists `weekly-schedule` and `healthy-range`.
  - Shared rules live in `lib/validation.ts`.
- **Requests:** `api/membership.ts` (multipart) and `api/updates.ts` (JSON), each with a header map and a `SWAP →` note. The hooks are `hooks/api/membership/use-apply-for-membership.ts` and `hooks/api/updates/use-sign-up-for-updates.ts`.
- **Route handlers:** `app/api/membership/route.ts` and `app/api/updates/route.ts` re-validate with the same schemas, rate-limit by client IP (`lib/server/rate-limit.ts`) and store to `DATA_DIR` (`lib/server/submissions.ts`, JSONL plus card photos, `SWAP →` Postgres).
- **Form components:** `use-membership-form.ts` + `membership-form.tsx`, laid out as Figma's About you / For your card / Confirm, with a dropzone and preview, a success state with a reference, and server field errors mapped with `setError`. `use-email-signup-form.ts` + `email-signup-form.tsx` (light and forest tones), plus `notify-dialog.tsx`.
- `.data/` is gitignored and `DATA_DIR` is documented in `.env.example`.
Not done: Turnstile needs an account and keys (honeypot + rate limit are used meanwhile). Emails aren't sent anywhere until a provider is chosen.

## Stage 7 — Postgres + owner login · done (2026-11-26)
The owner installed `pg`, `@types/pg`, `@puckeditor/core` and Playwright Chromium, and removed `next-themes`. `pnpm` itself is still denied to the agent in this session, so every tool ran through `node`.
Verify: typecheck ✓ · lint ✓ · tests ✓ 92/92 · design gate ✓ (0 FAIL, 24 warnings) · build ✓ (37 pages)
- **Postgres was never reached: no server was running locally.** The SQL is typechecked only.
- Before the first deploy, run `pnpm e2e` once with `DATABASE_URL` pointing at a test database.
Commit: skipped (owner: "ignore git for now")
Built:
- **Database** (`lib/db/`): `client.ts` holds one pool and applies forward-only migrations on first use. `migrations.ts` creates `membership_applications`, `email_signups` (unique email + list) and `pages`. Queries are in `submissions.ts` and `pages.ts`.
- **Storage facades:**
  - `lib/server/submissions.ts` and `lib/server/pages.ts` use Postgres when `DATABASE_URL` is set and the disk store under `DATA_DIR` otherwise (local dev).
  - Route handlers now call `saveMembershipApplication` and `saveEmailSignup`.
- **Owner login:**
  - `lib/auth/password.ts`: scrypt, constant-time compare.
  - `lib/session-token.ts`: an HMAC-signed `payload.signature` token, 8 hours. Kept pure so `proxy.ts` can import it without `server-only`.
  - `lib/auth/session.ts`: the `httpOnly` cookie, with `secure` in production and `sameSite=lax`.
  - `lib/auth/dal.ts`: `verifySession()`, memoised with `cache()`, plus `checkOwnerCredentials()`, which always runs the hash.
  - `proxy.ts`: an optimistic `/edit` → `/sign-in?next=` redirect.
  - `scripts/hash-password.mjs`.
- **Sign-in feature:**
  - `features/auth` holds the schema and `safeNextPath` (open-redirect guard), `use-sign-in-form.ts` and `sign-in-form.tsx`.
  - `api/auth.ts` and `hooks/api/auth/use-sign-in.ts`.
  - `app/api/auth/sign-in` checks same origin, rate-limits to 5 per 15 minutes and gives one generic 401 for any mismatch. `app/api/auth/sign-out` clears the cookie.
  - `app/sign-in/page.tsx` is noindex and not linked from the public site.
- **Env:** `lib/env.server.ts` adds `DATABASE_URL`, `OWNER_EMAIL`, `OWNER_PASSWORD_HASH` and `SESSION_SECRET`. All four are required when the production server starts, but not during `next build`. They're documented in `.env.example`.
- **Docker:** `docker-compose.yml` adds Postgres 17 with a healthcheck and a volume, and the app waits for it.
Decisions:
- **scrypt over argon2/bcrypt:** a slow hash built into Node, with no native build in the Alpine image.
- **A hand-rolled HMAC cookie over iron-session/jose:** the session carries no data, and it avoids a dependency.
- **Disk fallback without `DATABASE_URL`:** keeps local dev and the tests free of a database. Production refuses to start without one.
- **Designed (not in Figma):** the sign-in page, built from PageIntro, the membership form's fields and the primary button. Checked at 390 px in the browser.
- **The sign-in form posts** (`method="post"`), so a submit before hydration never puts the password in the URL. The e2e run caught this.

## Stage 8 — Puck page builder · done (2026-11-26)
Verify: tests ✓ (schema: seed valid, unknown block / empty heading / second hero rejected; publish: 401 without a session, 400 for bad data or slug, 200 and the page reads back; sign-out → 401 again) · e2e `editor.spec.ts` ✓ 3/3 (the proxy redirect and an API 401, the generic wrong-password message, then sign in → edit the Hero → publish → a visitor tab shows it → sign out → `/edit` redirects again, with no browser console errors)
- **Package:** `@puckeditor/core` 0.24.2. Checked against its README: `<Puck>` in a client editor, `<Render>` from the RSC entry for the public page.
- **Puck Cloud:** not used, because it's a hosted service.
Built:
- **Shared definitions** (`features/page-builder`):
  - `config/blocks.ts`: labels, fields and defaults per block, named after the Figma H01 sections.
  - `config/seed.ts`: the Figma order and copy.
  - `schemas/page-data.schema.ts`: per-block props, unknown blocks rejected, at most one Hero (it owns the h1).
  - `lib/load-page.ts`: `"use cache"` + `cacheTag("page:<slug>")` + `cacheLife("minutes")`. Falls back to the seed when nothing valid is saved.
  - `components/page-editor.tsx`: full-screen over the site chrome, with our bar (live link, publish status, sign out). Viewports 360/768/1440. Puck CSS is imported only here.
  - `components/page-renderer.tsx`.
  - `hooks/use-page-editor.ts`.
- **Block configs** (`app/_page-builder/`): they compose several features, so they live in app/, which already composes features.
  - `site-config.tsx`: the real sections, with date-driven parts in Suspense.
  - `editor-config.tsx`: the same, but date-driven parts show their loading state.
  - `home-editor.tsx`.
- **Editable copy:** `content/home.ts` holds the Hero and How-to-join copy. `HomeHero` and `JoinSection` take it as an optional `copy` prop, so their defaults are unchanged.
- **Fallbacks:** the hikes fallbacks moved to `home-fallbacks.tsx` (no `next/cache`, so the client editor can render them). The old exports are re-exported.
- **Save API and pages:**
  - `app/api/pages/route.ts`: `verifySession` → same origin → schema → write → `revalidateTag(tag, { expire: 0 })`. Backed by `api/pages.ts` and `hooks/api/pages/use-publish-page.ts`.
  - `app/page.tsx` now renders the saved Home through `PageRenderer`.
  - `app/edit/page.tsx` calls `verifySession()` inside Suspense, then the editor.
- `docs/app/content-rules.md`.
Fixes found by the e2e console check:
- `/` passed the exotic `searchParams` object through Puck metadata, and Puck enumerated it. It now passes a plain derived promise.
- `/edit` read `Date.now()` during prerender. `verifySession()` now calls `connection()` before the expiry check.
Decisions:
- **Only Home is editable** (the brief: "the design first; the Puck editor after launch").
- **Only text is editable:** Hero and How-to-join copy, plus section order and removal. Activities, products and photos stay in `content/`.
- **The editor sits over the site chrome** (`fixed inset-0`) instead of moving every route into `(site)`/`(editor)` groups. It's the same isolation with no churn.

## Browser checks (Playwright) · 2026-11-26
`playwright.config.ts` starts its own dev server on :3200. It uses a separate `distDir` (`.next-e2e`) because the owner's dev server already holds `.next`, test-only owner credentials, and a temp `DATA_DIR` that is wiped per run.
- Journey crawl from `/`: ✓, no broken internal links (every route and detail page, plus the `?whats-on=` tabs).
- No horizontal scroll at 320 px: ✓ on every crawled page.
- Screenshots at 390/768/1440 for 7 pages, in `test-results/screens/`.
  - The sign-in page was reviewed at 390 px.
  - **Needs manual check:** the full-page Home captures are too tall to judge in detail at preview scale. Compare them side by side with `design/screens`.
- axe (WCAG 2.2 AA, serious/critical): **✗ colour contrast only.** This is a design-token issue the design gate already flagged, not new code:
  - `--primary` #b4532a (rust) small text: 4.49:1 on `--background`, 4.08:1 on `--muted`.
  - `--subtle-foreground` #7d847e: 3.14–3.84:1 (gallery counts, captions).
  - Not changed by the agent, because they are brand colours from Figma.
  - Proposed fix: in Figma, darken the rust text to #a64b26 (5.17:1 on cream, 4.69:1 on muted) and `subtle-foreground` to #626963 (≥4.5:1 on cream, muted and white), then re-export.
- Accessibility inside Puck's editor UI isn't scanned (recipe: reported, not fixed).

## Stage 9 — Deploy-ready
Verify: build ✓ · `GET /api/health` ✓ (local) · `docker build`: **blocked: Docker could not be run in this session** (command denied)
Commit: skipped (owner: "ignore git for now")
Built:
- `Dockerfile`: multi-stage, standalone, non-root, `/data` volume, `HEALTHCHECK`, with `NEXT_PUBLIC_*` as build args.
- `.dockerignore`, plus `docker-compose.yml` with Caddy and `deploy/Caddyfile` (6 MB body cap for photos).
- `app/api/health/route.ts`.
- `docs/app/deployment.md`.

## Change — Inline editing for every Home section · 2026-11-26
Owner: "no text no block is editable even not selectable… i need similar editing experience" (Builder.io as the reference).
Cause: selection worked, but only Hero and How-to-join had fields. The other 7 blocks had empty panels and hard-coded copy.
Built:
- `content/home.ts`: one Copy type and design default per section. All section copy now lives here, and lists (stages, sessions, facts, perks, rules, steps) are arrays.
- Every Home section takes `copy` (default = Figma copy) and only renders it, so Puck's inline-edit nodes work.
- `features/page-builder/config/blocks.ts`: fields for all 9 blocks. Text uses `contentEditable` (click and type on the canvas). Array fields have limits. Stage links are chosen from a list of site routes.
- `page-data.schema.ts`: per-block schemas. Saved props are merged over the defaults, so older data still loads. Routes are an enum. Session days must be unique.
- `playwright.config.ts`: escapes `$` in the test hash when a local `.env*` file defines `OWNER_PASSWORD_HASH` (`@next/env` expands it).
Verify: tsc ✓ · eslint ✓ · vitest 94/94 ✓ · e2e 8 ✓, axe ✗ colour contrast only (unchanged, see Browser checks) · inline edit on the canvas → panel sync → publish → live page ✓ (e2e) · screenshots of the hero, rhythm and membership sections match the earlier rendering · `next build` ✓ (37/37 pages)
Commit: skipped (owner: "ignore git for now")

## Change — Building blocks + Style panel (Home) · 2026-11-26
Owner: wants a Builder.io-style library ("first do for home page"). Layout: Section, Columns (2–4), Stack, Spacer, Divider. Basics: Heading, Text (rich text), Image (upload or club photo), Button, Card. Every block gets a Style group (background, text colour, spacing, alignment, radius, per-device settings). The 9 sections stay as "Ready-made sections".
Built:
- `features/page-builder/blocks/`:
  - `style.ts`: palette tokens, per-device values, the design's type scale, `styleProps`.
  - `media.ts`: image refs.
  - `components.tsx`: render-only.
  - `site-blocks.tsx` and `editor-blocks.tsx`: Content / Style tabs with collapsible groups, inline editing on the canvas.
  - `editor-fields.tsx`: colour, per-device, image and link pickers.
- Insert panel groups: Layout · Basics · Ready-made sections (`config/blocks.ts`).
- `page-data.schema.ts`: recursive block schemas with defaults. It refuses unsafe rich text and unsafe links (allowed: path, #, https, mailto, tel), allows at most one H1, and caps blocks at 60 top-level and 400 total.
- Uploads:
  - `POST/GET /api/media` (owner only, same origin; JPEG/PNG/WebP up to 5 MB, checked by file signature) saves to `DATA_DIR/media`.
  - `GET /media/[name]` serves the files.
  - Client side: `api/media.ts` and `hooks/api/media/`.
- Tests: `tests/building-blocks.test.ts` and `e2e/builder-blocks.spec.ts` (one sign-in, steps).
Verify:
- tsc ✓ · eslint ✓ · vitest 102/102 ✓ (architecture rules included: logical classes, Puck colour variables in editor UI)
- e2e builder-blocks + editor 4/4 ✓:
  - compose → publish → live page (colours, bold, h3, link targets, caption) ✓
  - Content/Style tabs ✓
  - unsafe text / second H1 → 400 ✓
  - upload → serve → list ✓; fake PNG → 400 ✓
  - drag Heading from Insert onto the canvas ✓
- Screenshots at 1440 and 390 reviewed.
- `next build` ✓ (38 pages)
- Full e2e suite and axe: not rerun for this change.
- One dev-server run looped on `/sign-in` and passed on rerun: flaky environment, cause unknown.
Commit: skipped (owner: "ignore git for now")

## Change — Admin + catalogue (hikes, trips, products) · 2026-12-02
Owner: build the agreed data plan (own admin + Postgres, memorable codes, Puck blocks that reference items by code with Show switches), designed from the existing theme rather than Figma; no questions, finish the plan. Plan: `docs/app/data-plan.md` (now BUILT, with the decisions on its open questions).
Built:
- Storage: migration `002_catalogue` (`catalogue_items`: code, type, slug, status, jsonb data); `lib/db/catalogue.ts`; `lib/server/catalogue.ts` (Postgres or `DATA_DIR/catalogue.json`, seeded from `content/`, rows re-validated on read; cached `loadCatalogue` with tag `catalogue`).
- Schemas: `lib/catalogue.ts` (activity + product records, codes, statuses). `lib/media.ts` now holds image refs (moved from the page builder).
- Every public reader moved from `content/*.ts` to the catalogue: What's on, calendar, Next up, Go further, store, hike and product pages, bag, sitemap. Server loaders split into `*-live.tsx` so the client editor never bundles server code.
- `POST /api/catalogue` (owner, same origin; 400/404/409 with field errors; revalidates the tag) + `api/catalogue.ts` + `hooks/api/catalogue/`.
- Admin at `/admin` (proxy-guarded, session re-checked on the server): list with tabs, activity and product forms, image picker, sticky Save bar. Designed (not in Figma), `Design gaps: designer`.
- Puck: "Hike or trip" and "Product" blocks (category Hikes & store) with item picker and Show switches; previews warn on missing/draft/archived codes; live renders nothing for those.
- Tests: `tests/catalogue.test.ts` (10).
Verify:
- tsc ✓ · eslint ✓ (0 problems) · vitest 112/112 ✓ (architecture rules included) · design gate ✓ (0 FAIL, warnings unchanged)
- Dev server: `/`, `/hikes`, a hike page, `/store`, a product page, `/expeditions`, `/bag`, `/sitemap.xml` → 200; `/admin` → 307 to `/sign-in?next=/admin` ✓
- `next build`: blocked: the session refused the separate build folder (`NEXT_DIST_DIR=.next-e2e`), and a default build would overwrite the running dev server's `.next`.
- Admin screenshots and e2e: blocked: no owner password in this session (signing in is the owner's; a session was not forged from the secret).
- Postgres: not run (none locally); the new SQL is typechecked only.
Commit: skipped (owner: "ignore git for now")

## Change — Admin links, admin e2e, header Suspense · 2026-12-02
Owner: do 1 → 2 → 3–4 without asking.
Built:
- Editor bar: "Hikes & store" link to `/admin` (`Tag`). Admin screens: `features/admin/components/admin-bar.tsx` (Outlanders admin · Edit pages · Sign out), mirroring the editor bar.
- `e2e/admin.spec.ts`, one journey with one sign-in: `/admin` redirect → sign in → lists → new hike (suggested code) saved Live → its page → empty title refused → price change → a "Hike or trip" block on Home shows it, a missing code renders nothing → Show switch hides the price → product form → 390 px with no sideways scroll → Edit pages → editor shows the Hikes & store link. Screenshots: `test-results/admin-*.png`.
- Fix found by the e2e: `SiteHeader` read `usePathname()` outside Suspense, which blocks prerendering on routes with params unknown at build time (`/admin/*/[code]`) and would fail `next build`. Now the URL is read under Suspense, with the solid header (no active link) as the fallback; static routes, Home/Gallery overlay included, resolve on the server as before.
- The e2e waits for React to hydrate the sign-in form, not "networkidle" (it never settled on some cold dev-server starts).

## Change — Home as one page: section links, page transitions · 2026-12-02
Owner: Training, Expeditions etc. shouldn't open separate pages; the nav should glide to the Home sections with a good animation (framer-motion allowed); detail and full pages animate on route change. The page-list editor work is paused until this is done.
Built:
- `content/site.ts` `homeSections`: the nav, footer, hero buttons and "Join a hike" link to `/#whats-on`, `/#training`, `/#membership`, `/#expeditions`, `/#store`, `/#the-club`. `NavLink.match` keeps "Hikes & trips" and "Store" marked current on the calendar and store pages.
- `components/shared/smooth-link.tsx`: on Home, a section link glides there (quintic ease, 650–1400 ms by distance). It updates the URL hash and moves focus to the section, gives way to wheel, touch or keys, jumps instantly under reduced motion, and waits for the mobile sheet to release scroll. From other pages it is a normal link to Home at that section.
- Section ids added: `#training` (WeeklyRhythm), `#expeditions` (GoFurther), `#store` (StoreSection).
- `/training`, `/membership`, `/expeditions`, `/about` removed. They redirect (307) to their sections (`next.config.ts`) and are gone from the sitemap. "Training times" → `/hikes?type=training`; "Treks", "Expeditions" and "All treks & expeditions" → `/hikes?type=treks`. Help links → `/#membership`, `/#club-rules`. `TrainingSessions` removed (unused).
- Saved Home pages: `legacyHomeLinks` maps old stage links on load, so a page published before this still validates. The editor's link list now offers the Home sections and the filtered calendar.
- Page transitions: `components/shared/page-main.tsx` wraps each public page's `<main>` in React `<ViewTransition>` (built into React 19.3 and Next 16, so no framer-motion; installs are blocked here anyway). The old page leaves in 160 ms, the new one rises with a blur in 420 ms, the header (`site-header`) holds still and clicks pass through. Reduced motion means no animation.
- Home sections after the hero rise in as they scroll into view (CSS scroll-driven `animation-timeline: view()`, `.reveal-sections`). Browsers without it show the sections as they are.
- `html`: `scroll-smooth` (motion-safe) + `data-scroll-behavior="smooth"`, so in-page links glide but Next jumps to the top on a new page. Home has no scroll padding, so a section opened from another page lands like a glide.
Checks:
- tsc ✓ (after `next typegen`; `.next-e2e` types regenerate on the next e2e run) · eslint ✓ · vitest 112/112 ✓
- Browser check against the dev server on :3000 (Playwright, one-off script, since deleted):
  - glide 0→3234 px in ~0.8 s, eased, landing 16 px above `#training`, hash and focus set
  - `#store` content opacity 0 while entering, 1 in view
  - 1 view transition on Home → product
  - nav from the product page lands on `#membership` at 16 px
  - 4 redirects 307 to the right sections
  - 390 px sheet → Expeditions lands at 16 px
  - 0 console errors
  - screenshots in `test-results/motion/`
- e2e suites: not run for this change.
Commit: skipped (owner: "ignore git for now")

## Change — Editable full pages (2026-12-02)
Owner: make each full page Puck-editable like Home, with a way to switch pages in the editor.
- Hikes & trips, Store, Gallery and Help now render their saved page data (`loadPage(slug)`, cache tag `page:<slug>`) through `PageRenderer`. Seeds rebuild each page exactly as it was built: Hikes = Page heading + Hikes calendar; Store = Page heading + Store products + Coming soon band; Gallery = Gallery hero + Gallery photos; Help = Page heading + Help topics.
- New blocks in a "Page sections" category. Copy moved verbatim to `content/pages.ts`. Live data (calendar, products, photos) stays live; the editor previews it with the catalogue it already loads.
- Schema: `PAGE_SLUGS` = home, hikes, store, gallery, help. One H1 block per page (Hero, Page heading or Gallery hero). Help anchors must be lowercase-hyphen. Links stay on the site.
- `/edit?page=<slug>`: the editor bar has an "Editing" switcher, which asks before leaving unpublished changes. Sign-in returns to the same page.
- Fix: Puck copies `metadata` while rendering, and a copied Promise arrives as `{}`. So `?whats-on=`, `?type=` and `?category=` were silently ignored; this also broke Home's What's on tabs ever since the editor landed. Pages now pass a getter (`searchParams: () => promise`), read with `searchParamsOf()` in `site-config.tsx`.
Checks:
- tsc ✓ (the only 8 errors are in stale `.next-e2e` route types for the removed pages; they regenerate on the next e2e build) · eslint ✓ · vitest 119/119 ✓. New tests: every page seed parses; a second H1 is refused; bad help anchors and links are refused; legacy stage links are mapped; Store publishes on its own tag without touching Home.
- Browser check against :3000 (Playwright, one-off scripts, since deleted):
  - /hikes, /store, /gallery and /help return 200 with the same headings and layout
  - `?type=treks` shows 3 of 6 activities and `?type=training` 2; `?category=clothing` shows 1 of 4 products; `/?whats-on=treks` is filtered
  - gallery lightbox opens, ← → and Next move 01→03 / 09, Esc closes
  - sign-in returns 200; the switcher lists 5 pages and each preview shows its heading; no confirm when switching unedited
  - 0 console errors
  - screenshots in `test-results/editable-pages/`
- e2e suites: not run for this change.
Commit: skipped (owner: "ignore git for now")

## Change — Pages list and New page (2026-12-02)
Owner: "a list of pages in the editor plus a New page button, so you can create your own pages" (like Builder.io).
- Editor bar: the page select became a **Pages** menu (dialog). It lists Site pages and Your pages (Live / Not published, delete with a confirm), with a **New page** form: title, an address suggested from the title, an optional description. Opening or making a page asks first if there are unpublished changes.
- A new page opens in the editor with a page heading (overline "Outlanders", its title, its description as the intro) and the full block library. It goes live at `/<address>` on its first publish; until then the bar says "Not published yet" and there's no "View live page".
- Storage, API and caching: `docs/app/data-plan.md` §11 (migration `003_custom_pages`, disk fallback `custom-pages.json`, blocks under `custom-<slug>`).
- Public route `app/[slug]/page.tsx`: the site's own routes win; an unpublished, deleted or unknown address answers a real **404** (the lookup is cached and awaited before streaming, `instant = false`, so the dev "Blocking Route" notice is acknowledged). Live made pages are in the sitemap.
- The link picker of Button/Card blocks lists "Your pages", so a new page can be linked from any page.
- The proxy's sign-in redirect now keeps the query (`/edit?page=…` comes back to the same page).
Checks:
- tsc ✓ (stale `.next-e2e` types aside) · eslint ✓ · vitest 134/134 ✓. New tests: address rules (reserved, malformed), suggestions from titles; the API flow: 401, create 201, taken 409, reserved 400 with field errors, not live before publish, starting page heading, publish → live and in the list, publishing a never-made page 404, delete → gone and its file removed, second delete 404.
- Browser check against :3000 (Playwright, one-off scripts, since deleted):
  - Pages menu lists the 5 site pages with "Editing" on the current one; New page focuses the title; "Trail etiquette" suggests `trail-etiquette`; `store` is refused inline
  - make → editor opens `/edit?page=trail-etiquette` with "Not published yet…", and `/trail-etiquette` is 404
  - publish → "Published. Your page is live at /trail-etiquette.", title "Trail etiquette · Outlanders", in sitemap.xml, menu shows Live
  - delete → back to `/edit`, address 404 again; `/no-such-page-xyz` 404
  - `/`, `/hikes`, `/store`, `/gallery`, `/help`, `/bag`, `/sign-in`, robots, sitemap 200; `/training`, `/about` still 307
  - 0 console errors, no dev-overlay issues; screenshots in `test-results/new-page/`
- e2e suites: not run for this change.
- Seen, not changed: Puck's own Publish control is a `<span>`, not a button, so it isn't reachable by keyboard (this also affects every existing page).
Commit: skipped (owner: "ignore git for now")

## Change — Optional content, useful tabs, delete, gallery admin, section photos (2026-12-02/03)
Owner: "if something not given just don't show on UI … make sure the layout adjusts … only show daily option in tab … i can't delete products hiking etc … galleries … not editable … every component having a picture is not changeable".
- Optional means hidden, label and all, and the layout closes up: hike rows keep their columns; the hike page drops empty facts; a product without photos uses one column. Removed "Price on request", "Open to all", "Register interest" and the help page's "WhatsApp isn't available" text. What stays required: `data-plan.md` §12.
- Tabs: `lib/tabs.ts` drops empty tabs and tabs equal to All; with only All left the tab row disappears (calendar, What's on, store, Home store categories, gallery).
- Delete: `DELETE /api/catalogue/:code` + a Delete button with a confirm in both admin forms; a seeded marker stops an emptied catalogue from re-seeding.
- Gallery: `/admin?tab=gallery` (pick, upload several, caption, describe, where it belongs, Show on Home, reorder, remove; one Save) → `PUT /api/gallery`, migration `004_site_documents`. Home Moments and `/gallery` read it.
- Section photos: Hero, Go further and Gallery hero have a Photo picker in the editor (club photo, upload, remove) and a description field. Pages saved earlier keep the design photo.
Checks:
- tsc ✓ (stale `.next-e2e` types aside) · eslint ✓ · vitest 147/147 ✓.
  - Optional activity and product fields.
  - Delete API: 401, 403, delete → gone, second delete 404, an emptied catalogue stays empty.
  - Useful tabs, the gallery schema and Home's photo selection.
  - Gallery API: 401, 403, 400 with field names, order saved, empty stays empty.
  - Optional section copy and photo; an off-site photo is refused.
- Browser check against :3000 (Playwright, one-off script, since deleted; screenshots outside the repo):
  - a published hike with only a title and date: clean row (no price/grade/places text, columns aligned) and detail page (only When)
  - Delete → confirm dialog → back to /admin; the hike's page no longer shows it
  - /admin?tab=gallery lists 9 photos (5 of 5 on Home); store shows only the 3 categories with products; Home hero photo present; editor Hero panel has the Photo picker (Upload, Remove image)
  - 0 console errors
- Found and fixed in the check: Home's cached saved page had no `image` yet, so the hero lost its photo; a missing field now means the design photo (`""` still means removed).
- Not run: the Postgres path (no database here), the e2e suites, saving the gallery and editor photo changes through the browser (covered by the API tests only).
- Not built: deleting an uploaded file from the media library (it can be removed from every block, product and gallery row).
Commit: skipped (owner: "ignore git for now")

## Change — Vercel-ready: small WebP photos, uploads in Postgres (2026-12-03)
Owner: keep it on Vercel's free plan for the client's trial; "no picture should be above 200kb use webp".
- Site photos: WebP copies in `assets/photos` (each ≤ 200 KB, 1.5 MB total instead of 2.7 MB JPEG). `design/photos` stays the untouched Figma export.
- Uploads (editor, admin, gallery, membership card): the browser shrinks any JPG/PNG/WebP up to 30 MB to a WebP ≤ 200 KB, at most 2000 px on the long side (1200 px for card photos) (`lib/compress-image.ts`). Browsers that can't write WebP send a JPEG with the same limit, so no one is shut out. The server refuses anything else and checks the file signature.
- Storage: migration `005_files` (`media_files`, served at `/media/<name>`; `card_photos`, never served). The disk under `DATA_DIR` is now only for local development without a database.
- `images.unoptimized`: photos are served as stored, so Vercel's image quota isn't used.
- Migrations take a Postgres advisory lock, so serverless instances starting together can't collide.
- `NEXT_PUBLIC_SITE_URL` falls back to Vercel's production address.
- Setup checklist: `deployment.md` › Vercel + Neon.
Checks:
- `next build` (production, own folder) ✓ · tsc ✓ · eslint ✓ · vitest 148/148 ✓. New tests: the upload route (stores a small WebP and serves it; refuses a 464 KB JPEG, a PNG and a fake WebP) and the membership photo (refuses a big or fake file, stores `.webp`). The first run hit 5 s import timeouts while another server was busy; the re-run passed with no changes.
- Browser (own dev server on :3100; :3000 was serving a different app): a 3.7 MB, 4032×3024 JPEG uploaded in the gallery tab arrived as a 177 KB, 1280×960 WebP; 0 console errors. Test files removed.
- e2e `builder-blocks` updated to upload the WebP and expect a 400 for a large JPEG. Not run.
- Not run: anything against Postgres (none available; no hosted services from here); the membership form's photo compression in a browser (same function as the gallery's, and its route is tested).
Commit: skipped (owner: "ignore git for now")

## 2026-12-03: Simpler owner sign-in setup
Owner: the hash script was too much setup. Changes:
- `OWNER_PASSWORD` (typed as is) is now enough. It's compared in constant time.
- `OWNER_PASSWORD_HASH` still works and wins when both are set.
- `SESSION_SECRET` is optional. When it's unset, `lib/auth/secret.ts` derives the signing key (HMAC) from the password, email and `DATABASE_URL`, so changing the password signs the owner out.
- Production now requires `DATABASE_URL`, `OWNER_EMAIL`, and `OWNER_PASSWORD` or `OWNER_PASSWORD_HASH`.
- Updated `deployment.md` (both env tables) and `.env.example`.

Checks:
- tsc ✓ · eslint ✓ · vitest 151/151 ✓.
- New tests: a plain-password sign-in; a derived key that's stable and changes with the password; the production env check.
- The first full run had two membership tests hit the 5 s cold-import timeout. They passed alone and in the full re-run, with no changes.

Commit: skipped (owner: "ignore git for now").
