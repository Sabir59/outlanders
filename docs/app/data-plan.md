# Data plan: admin + Postgres for products, hikes and events

Status: **BUILT 2026-12-02** (direction agreed 2026-11-26). The owner asked for the build to go ahead without a separate review. §9 records the decisions that answered the open questions. Revisit them if they're wrong.

## 1. The direction

- Products, hikes and events live in **our own admin + Postgres** (with a disk fallback for local dev). `content/*.ts` now only holds the **seed**.
- Every item has a **memorable code** that people can read, say and type (see §3).
- **Puck blocks reference items by code.** A block shows the item if the catalogue has it live. Otherwise the live site renders nothing, and the editor shows a clear note.
- Each reference block has **Show switches** (for example, hide the price) next to the Spacing tab.
- **Two roles, two tools:** editors arrange pages in Puck. The admin (`/admin`) is where items are created and kept up to date.

## 2. What moved and what stays

| Before | Now | Notes |
|---|---|---|
| `content/activities.ts` | `catalogue_items` (type `activity`) | `seedActivities` seeds the table/file on first use. The helpers (`upcomingActivities`, `bigTrips` …) take the list as an argument. |
| `content/products.ts` | `catalogue_items` (type `product`) | `seedProducts` are records with image **refs** (`photo:<key>` or `/media/<file>`). `resolveProduct` turns them into displayable images. Swatches keep mapping to theme roles (`tone`), never hex. |
| `content/moments.ts` | `site_documents["gallery"]` (2026-12-03, §12) | `seedMoments` is the fallback until the owner saves the gallery once. |
| `content/photos.ts` | stays in code | The "club photos" set in the admin image picker. |
| `content/home.ts`, `site.ts` | stay (Puck / code) | Page copy stays Puck's job. |
| `pages` table | unchanged | Puck data keeps only codes and switches, never copies of item data. |

## 3. Codes

- Format: a type prefix plus readable words, e.g. `HIKE-SUNDAY-1206`, `TRAIN-EVENING-1209`, `TREK-RAKAPOSHI-2027`, `SHOP-TRAIL-BOTTLE`. Uppercase, `A–Z 0–9` and single dashes, 3–32 characters, unique across all types (`CODE_PATTERN` in `lib/catalogue.ts`).
- The admin **suggests** a code from the type, title and date (`features/admin/lib/suggest.ts`) until the owner types their own.
- Codes and page addresses (slugs) are **fixed once saved**. Puck references and shared WhatsApp links never break, so no redirect system is needed. To change an address, create a new item and archive the old one.

## 4. Storage (migration `002_catalogue`, forward-only)

- One table, `catalogue_items`: `code` (primary key), `type` (`activity · product`), `slug` (unique per type), `status` (`draft · published · archived`), `data jsonb`, `updated_at`.
- Why jsonb instead of normalised tables: the record shape is owned by one Zod schema (`activityRecordSchema` / `productRecordSchema`), which is checked on every write **and on every read** (`parseRows` skips a row that no longer fits). Nothing queries inside a record, and images and options are always read whole with their product. When the club needs reports (e.g. places sold per trip), split the columns out then.
- Without `DATABASE_URL`, the same rows live in `DATA_DIR/catalogue.json` (atomic write; saves are queued within the process).
- Seed: the first time the table or file is read empty, it's filled from `seedActivities` + `seedProducts` (status `published`), so the site looks the same on day one. A marker (`site_documents["catalogue-seeded"]`, or the file existing) stops a re-seed, so deleting everything leaves it empty.

## 5. API and caching

- `loadCatalogue()` (`lib/server/catalogue.ts`): `"use cache"`, `cacheTag("catalogue")`, `cacheLife("minutes")`. It returns live items only, with products resolved. Every public reader uses it: What's on, the calendar, Next up, Go further, the store, hike and product pages, the bag, the sitemap and the reference blocks. If storage fails, it falls back to the seed so the site never goes blank.
- `POST /api/catalogue` (owner only: `verifySession` → same-origin → `saveCatalogueSchema`):
  - `{ type, mode: "create" | "update", item }`.
  - Errors: 401 / 403 / 400 (with `fieldErrors`) / 404 (unknown code on update) / 409 (code or address taken, or an address change on update).
  - Success: `revalidateTag("catalogue", { expire: 0 })`.
- `DELETE /api/catalogue/:code` (2026-12-03, owner's request): session → same origin → code pattern. 404 "That item was already deleted." Expires `catalogue`. Page blocks that pointed at the code render nothing. The admin forms offer it behind a confirm dialog that suggests Archived as the gentler choice.

## 6. Admin (`/admin`, behind the owner login)

- `/admin`: tabs for Hikes & trips and Store. One row per item with the title, the code (mono), when/price, and a status dot. Archived items sit under a collapsed "Archived (n)". The "New …" button follows the tab.
- `/admin/activities/new|<code>` and `/admin/products/new|<code>`: one form each, in titled sections (What / When / Where & details / Price & places / Publishing; Product / Photos / Options / Publishing), with a sticky Save bar.
- After a save, the form lands on the item's own URL with "Saved. The site shows it on the next page load."
- Photos: club photos or uploads (the same `/api/media` library as the page editor).
- The design comes from the site's own theme and primitives (Field, Input, NativeSelect, Checkbox, Button, PageIntro, TabsNav). It isn't in Figma; this follows `Design gaps: designer`.

## 7. Puck reference blocks (category "Hikes & store")

| Block | Picks | Show switches |
|---|---|---|
| Hike or trip (`Activity`) | one code, from a list of live items, then drafts and archived | date · grade · price · places left · Join button |
| Product (`Product`) | one code | price · details line · colours |

- They're nested blocks, so they go inside Section / Columns / Stack, which do the layout.
- Missing, draft or archived code: the editor preview shows a notice, and the live site renders nothing.
- The ready-made sections (What's on, Go further, Store) read the same catalogue.
- **Not built (no need yet):** "list" and "grid" reference blocks. The ready-made sections already cover lists. Add them if editors ask.

## 8. Tests

`tests/catalogue.test.ts`:
- every seed record passes its schema; code format; a date or season required; date order; number parsing
- photo labels unique; colours must point at a photo label; sizes parsing
- code suggestions; page data accepts reference blocks with unknown codes and rejects junk
- API: 401, 403, 400 with field errors; create → 409 on a duplicate code or address
- drafts never reach `loadCatalogue`; update → the live item changes; address change → 409; unknown code → 404; a product create shows in the store

## 9. Decisions (were open questions)

1. **Code format:** readable prefix + words (as §3). It's said aloud on WhatsApp, so it beats `H-0012`.
2. **Past activities:** not archived automatically. Past dates already drop off every public list (`upcomingActivities`); archive by hand to tidy the admin.
3. **Places left:** updated by hand in the admin as people confirm on WhatsApp. There's no booking system.
4. **Access:** the single owner login, unchanged. Adding editor accounts is a separate step.

## 10. Prisma (asked 2026-12-02)

Prisma isn't used yet. The installed CLI is `prisma@8.0.0-rc.36` (a pre-release with no `generate`), while `@prisma/client` / `@prisma/adapter-pg` are 7.10.1. To use Prisma, pin the CLI to match (`pnpm add -D prisma@7.10.1`), then swap `lib/db/*` (plain `pg` + `lib/db/migrations.ts`) for a Prisma schema and `prisma migrate`. The table above maps 1:1.

## 11. Pages the owner makes (migration `003_custom_pages`, 2026-12-02)

- `custom_pages (slug pk, title, description, created_at)`, or `DATA_DIR/custom-pages.json` without a database (`lib/server/custom-pages.ts`).
- A made page's blocks are saved in `pages` under `custom-<slug>`, so they can never collide with a site page. The first publish writes them, which is what makes the page live; deleting removes both rows in one transaction.
- Addresses: lowercase words and single hyphens, up to 60 characters, never one of `RESERVED_SLUGS` (the site's routes and the redirected old addresses). Fixed once made: to move a page, make a new one and delete the old.
- Caching: `loadCustomPage(slug)` is `"use cache"` with tags `custom-pages` + `page:custom-<slug>`; create, publish and delete expire them. The editor reads storage directly.
- API: `POST /api/pages/custom` (201; 400 with field errors; 409 when the address is taken), `DELETE /api/pages/custom/:slug` (404 when already gone), `POST /api/pages` (404 for a page that was never made). All need the owner session and the same origin.

## 12. Optional fields, the gallery and section photos (2026-12-03, owner's request)

- **Optional means hidden.** Owner: "if something not given just don't show on UI … make sure the layout adjusts". Activities: only code, address, type, title and a date or season are required. Type label, place, length, line under the title, grade, price and places are optional, and each disappears with its label (no "Price on request", no "Open to all"). Products: photos and the line under the name are optional; name, category and price stay required, because the bag and the WhatsApp order need them. Ready-made sections: every overline, heading, paragraph, button label and list may be empty, except the page's H1 (Hero, Page heading, Gallery hero).
- **Tabs only when they help** (`lib/tabs.ts`): a filter tab shows only if it has items and differs from All. If only All would be left, the tabs disappear. The tab the visitor is on always stays. This applies to the calendar, What's on, the store, the Home store categories and the gallery.
- **Gallery** (migration `004_site_documents`: `site_documents(key pk, data jsonb, updated_at)`, or `DATA_DIR/gallery.json`): the ordered list `{ id, image ref, category, caption?, alt?, onHome? }`, max 200, saved whole from `/admin?tab=gallery` by `PUT /api/gallery` (session → origin → `gallerySchema`, field errors keyed `moments.<i>.<field>`). It's checked on read too. `loadGallery()` is cached with tag `gallery`. Home shows the ticked photos (max 5), or the first five if none are ticked. Grid heights cycle the drawn ones.
- **Section photos:** Hero, Go further and Gallery hero have `image` (a club photo or an upload, picked in the editor) and `imageAlt`. An empty image removes the photo, and the band keeps its colour. A page saved before this change shows the design photo.
- Not built: deleting an uploaded file from the media library. Removing it from a block, product or gallery row is built. The file stays in `DATA_DIR/media`.
