# Figma components → code

The Figma components are single components (no variant sets) named `O/<Group>/<Variant>`; the code keeps the group as the component and the last segment as its `variant`.

| Figma | Code | Props / variants | Used in |
|---|---|---|---|
| O/Button/Primary | `components/ui/button.tsx` `<Button variant="primary">` | `size: default · sm · icon` | hero, form submit, subscribe, header CTA (product), order |
| O/Button/Dark | `<Button variant="dark">` | | library only |
| O/Button/Outline | `<Button variant="outline">` | | notify me, choose photo, load more |
| O/Button/Join | `<Button variant="dark" size="sm">` | | activity rows |
| O/Button/Ghost light | `<Button variant="ghost-light">` | on forest/night | hero, go further, header on photo |
| O/Link/Arrow | `components/ui/arrow-link.tsx` `<ArrowLink>` | `tone: default · light` | section footers, product cards |
| O/Link/Arrow light | `<ArrowLink tone="light">` | | on dark |
| O/Grade | `components/shared/grade.tsx` `<Grade level>` | `easy · moderate · challenging` (meter 1–3) | activity rows, activity page |
| O/Field/Input | `components/ui/input.tsx` (+ `field.tsx`) | `tone="dark"` label on forest | subscribe |
| O/Field/Light Input | `<Input>` | | membership form |
| O/Field/Light Select | `components/ui/native-select.tsx` | | blood group |
| O/Field/Light Textarea | — | not used by any screen | — |
| O/Checkbox/On · Off | `components/ui/checkbox.tsx` | `checked` | membership confirm |

## Designed by agent

| Component | Why |
|---|---|
| `components/ui/sheet.tsx` (Radix Dialog) | mobile navigation |
| `components/ui/dialog.tsx` (Radix Dialog) | gallery lightbox, WhatsApp confirmation |
| `components/ui/field.tsx` | shadcn Field family per the form contract, styled like `O/Field` |
| `components/ui/quantity-stepper.tsx` | product/activity quantity; drawn on the product frame but not a Figma component |
| `components/shared/tabs-nav.tsx` | the numbered/underlined filter tabs (links, URL state) drawn in what's on, gallery, store |
| `components/shared/site-header.tsx`, `site-footer.tsx` | drawn per frame; extracted |
| `components/shared/smooth-link.tsx` | links to Home sections (`/#training`…): eased glide on Home, normal link elsewhere; nav, footer, hero buttons |
| `components/shared/page-main.tsx` | each public page's `<main>` in a React `<ViewTransition>`: fade-out / rise-in on route change (CSS in `globals.css`) |
| `components/shared/section-intro.tsx`, `page-intro.tsx` | the overline + display heading + aside pattern every H01 section repeats; `page-intro` is its h1 band for designed pages |
| `components/shared/whatsapp-button.tsx` (+ `lib/whatsapp.ts`) | the checkout action shared by product, hike detail and bag: wa.me link, disabled-with-reason, confirmation dialog |
| `features/membership/components/membership-form.tsx` | drawn as the H01 "Application" frame; photo dropzone, success state |
| `features/updates/components/email-signup-form.tsx`, `notify-dialog.tsx` | subscribe (forest) as drawn; the Notify me dialog is designed |
| `features/gallery/components/gallery-browser.tsx` | G01 grid + G02 lightbox (URL state) |
| `features/store/components/product-purchase.tsx` | S01 gallery + info; "Add to bag" is designed |
| `features/hikes/components/join-panel.tsx`, `activity-detail.tsx` | designed: the product order pattern applied to activities |
| `features/checkout/components/bag-view.tsx` | designed: the bag |
| `features/auth/components/sign-in-form.tsx` (+ `app/sign-in`) | designed: owner sign-in for the editor, from the membership form's fields and the primary button |
| `features/page-builder/components/page-editor.tsx` | Puck editor with our bar (live link, publish status, sign out); blocks = the H01 sections, configured in `app/_page-builder/`; every text field is `contentEditable` (click and type on the canvas) |
| `features/page-builder/blocks/` | building blocks for the editor (Builder.io-style): Section, Columns, Stack, Spacer, Divider, Heading, Text, Image, Button, Card. `components.tsx` renders them from the design tokens, type scale and `Button` variants; `editor-blocks.tsx` adds a Content / Style panel; `editor-fields.tsx` holds the colour, per-device, image and link pickers, styled with Puck's own colour variables |
| `features/admin/` (+ `app/admin`) | designed (not in Figma), from the site's own primitives: `admin-screens.tsx` (list with TabsNav + forms under PageIntro), `catalogue-list.tsx` (link rows: title, mono code, detail, `status-badge.tsx` dot), `activity-form.tsx` / `product-form.tsx` in `form-fields.tsx` sections (h2 + two-column grid), `image-picker.tsx` (club photos + uploads), `save-bar.tsx` (sticky Save), `admin-bar.tsx` (Edit pages · Sign out; the editor bar links back with "Hikes & store") |
| `features/page-builder/blocks/reference-fields.tsx`, `app/_page-builder/reference-blocks.tsx`, `editor-catalogue.tsx` | the "Hike or trip" / "Product" Puck blocks: item picker by code, Show switches, editor notices for missing/draft/archived codes; on the live site they reuse `ActivityRow` and `ProductCard` |
| `features/page-builder/config/pages.ts`, `app/_page-builder/site-editor.tsx` (+ `app/edit?page=`) | the editable pages (Home, Hikes & trips, Store, Gallery, Help, plus the owner's own); each site page's seed is in `config/seed.ts`, its copy in `content/pages.ts` |
| `features/page-builder/components/pages-menu.tsx`, `new-page-form.tsx` (+ `hooks/use-new-page-form.ts`) | designed (not in Figma), from `Dialog`, `Field`/`Input`/`Textarea` and `Button`: the editor bar's Pages button (current page + `ChevronDown`) opens a dialog listing Site pages and Your pages (title, mono address, Live/Not published dot, "Editing" marker, delete). New page swaps in the form; the address follows the title until edited. Switching asks before leaving unpublished changes. `editor-pages.tsx` gives the link picker a "Your pages" group |
| `app/[slug]/page.tsx` | renders a made page with the site's block config; blocking on purpose (`instant = false`) so unknown addresses answer 404 |
| Page blocks ("Page sections" category) | Page heading (`PageIntro`), Hikes calendar (live, `?type=`: `calendar-view.tsx` + `calendar-section.tsx`), Store products (live, `?category=`: `store-catalogue.tsx` view + `store-catalogue-live.tsx`), Coming soon band, Gallery hero, Gallery photos (`GalleryGridBand`), Help topics (`help-sections.tsx`: numbered topics with anchors, bullet lines, links + the WhatsApp contact). One H1 block per page (Hero, Page heading or Gallery hero) |
| `features/admin/components/delete-item.tsx`, `delete-catalogue-item.tsx` | designed (not in Figma): Delete (ghost, destructive) in the admin forms' save bar → confirm Dialog ("Keep it" / "Delete for good"), with Archived offered as the gentler choice |
| `features/admin/components/gallery-manager.tsx` (+ `hooks/use-gallery-form.ts`) | designed (not in Figma): the Gallery tab, a list of rows in the admin's form style (see screens.md) |
| `features/gallery/components/gallery-live.tsx` | the Moments section and gallery grid fed from the saved gallery (cached); the editor passes its own copy |
| `lib/tabs.ts` (`usefulTabs`) | hides filter tabs that are empty or equal to All; `TabsNav` renders nothing with fewer than two |
| `features/hikes/components/home-fallbacks.tsx` | the Next up / What's on loading states, client-safe so the editor can preview them |

## Icons

All icons are lucide-react (owner's instruction). The Figma file draws a few by hand; each maps to the closest lucide icon, stroke 1.5–2, colour from `currentColor`.

| Figma | lucide |
|---|---|
| "→" text glyph in O/Button, O/Link/Arrow, category rows | `ArrowRight` (mirrors with `rtl:-scale-x-100`) |
| Bag vector in the header (`design/icons/bag.svg`, kept as reference) | `ShoppingBag` |
| Select chevron (O/Field/Light Select) | `ChevronDown` |
| Checkbox tick (O/Checkbox/On) | `Check` |
| Stepper − / + | `Minus` / `Plus` |
| Lightbox × and ← → | `X`, `ArrowLeft`, `ArrowRight` |
| Menu (designed, not in Figma) | `Menu` |
| Editor bar: live link, sign out, publish status, Pages menu (page, open, new, delete) | `ExternalLink`, `LogOut`, `CircleCheck` / `CircleAlert`, `FileText`, `ChevronDown`, `Plus`, `Trash2` |
| Admin (designed): new item, remove/delete, row chevron, photo placeholder, upload, saving, save status, gallery move up/down | `Plus`, `Trash2`, `ChevronRight` (mirrors in RTL), `ImageIcon`, `Upload`, `Loader2`, `CircleCheck` / `CircleAlert`, `ArrowUp` / `ArrowDown` |
| Editor reference blocks: item picker, missing/draft notice; editor bar link to the admin | `Tag`, `TriangleAlert` |
| Admin bar: Edit pages, Sign out | `LayoutTemplate`, `LogOut` |
| Designed states: empty calendar, empty bag, empty category, success, photo avatar, remove, WhatsApp confirm | `CalendarX`, `ShoppingBag`, `PackageOpen`, `CircleCheck`, `UserRound`, `Trash2`, `MessageCircle` |
