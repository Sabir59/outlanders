# Screens → routes

Breakpoints: Figma has one width, **desktop 1440** → `xl` and up, capped by `Container` (max 1440, 80 px gutters = `px-20`). Tablet (`md` 768) and mobile (base, from 320) are `Designed (not in Figma)`: multi-column → one column, side-by-side headers stack, the nav becomes a sheet, display type steps down the scale (`display/2xl` → `display/lg` on mobile).

| # | Figma frame | Route | Notes |
|---|---|---|---|
| 01 | Home / Desktop — 1440 | `/` | hero · what's on · the club · weekly training · gallery · membership (+ form) · go further · store · how to join · footer |
| 02 | Gallery / Desktop — 1440 | `/gallery?category=` | filter tabs are URL state |
| 03 | Gallery / Lightbox (interaction) | `/gallery` dialog state | opened from any photo on `/gallery` or the home gallery; ←/→, Esc |
| 04 | Product / Desktop — 1440 | `/store/[slug]` | the tee is drawn; the other products use the same template |

## Designed (not in Figma)

Built from the tokens, text styles and `O/…` components so every nav, footer and button target is real.

| Route | Reached from | Composition |
|---|---|---|
| `/hikes?type=` | nav "Hikes & trips", "See the full calendar", footer "Hikes & trips"/"Calendar" | the What's-on list, all activities, the same filter tabs |
| `/hikes/[slug]` | every "Join" row button, the hero "Next up" card, go-further rows | activity facts + places stepper + "Join on WhatsApp" (same pattern as the product page) |
| ~~`/training`, `/membership`, `/expeditions`, `/about`~~ | — | **Folded into Home (owner, 2026-12-02).** The nav and footer glide to `/#training`, `/#membership`, `/#expeditions`, `/#the-club` (also `/#whats-on`, `/#store`). The old addresses redirect there (307, `next.config.ts`). "Training times" / "All treks & expeditions" open the calendar filtered (`/hikes?type=training`, `?type=treks`). |
| `/store?category=` | nav "Store", "Visit the store", category rows, footer store links | store header + category tabs + product grid + coming-soon band |
| `/bag` | header "Bag (n)" | bag lines, quantities, total, "Order on WhatsApp", empty state |
| `/help` (+ `#how-joining-works`, `#what-to-bring`, `#safety`, `#contact`) | footer Help column | help sections written only from facts in the design copy |
| `not-found`, `error` | — | the shared error view in the Outlanders type |
| `/[slug]` (pages the owner makes) | links the owner adds with Button/Card blocks ("Your pages" in the link picker) | made in the editor's Pages menu → New page; starts as a page heading (overline "Outlanders", the title, the description) and is built from the editor's blocks. Live after the first publish; until then, and after delete, the address is a real 404. The site's own routes and old redirected addresses are reserved (`RESERVED_SLUGS`). |
| `/admin?tab=gallery` | the admin tabs | the gallery list: photo (pick/upload/remove), Belongs to, caption, description, Show on Home, move up/down, remove; Upload photos adds a row per file; one Save |
| `/edit?page=` | the editor bar's Pages menu | Pages dialog: Site pages (Home, Hikes & trips, Store, Gallery, Help), Your pages (Live / Not published, delete), New page form (title, address suggested from the title, optional description) |
