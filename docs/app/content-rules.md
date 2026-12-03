# Content rules — where each piece of text comes from

| Content | Source of truth | Changed by |
|---|---|---|
| Home page: section order and every section's text (headings, paragraphs, labels, lists such as club stages, weekly sessions, facts, perks, rules, steps) | Saved page data (`pages` table, slug `home`) once the owner publishes; until then `features/page-builder/config/seed.ts`, which is the Figma H01 order and copy (`content/home.ts`) | The owner, in `/edit` (click the text on the canvas, or use the side panel) |
| Home page lists that are data, not copy: activities, products, trips, gallery photos | `/admin` (catalogue + gallery storage, see `data-plan.md`); the `content/*.ts` seeds until first saved | The owner, in `/admin` |
| Layout, colours, type, spacing on every page | Figma via `design/spec` and the generated tokens | A re-export from Figma (code) |
| Activities, products, gallery photos | `/admin` (Hikes & trips, Store, Gallery tabs) | The owner |
| Club photo set, nav, footer | `content/*.ts` | A code change + redeploy |
| All other pages' copy | The feature components (from the design) | A code change + redeploy |

- Ready-made sections expose only text (inline-editable on the canvas), the number and order of repeated items, the section photo (Hero, Go further, Gallery hero: a club photo or an upload, removable), and, for club-path stages, a link chosen from a fixed list of site pages.
- Everything optional is hidden when empty, together with its label, and the layout closes up. Never a placeholder such as "Price on request". Filter tabs show only when they have items and differ from All (`lib/tabs.ts`). No ready-made section field accepts a colour, size, font or free URL.
- Building blocks (Section, Columns, Stack, Spacer, Divider, Heading, Text, Image, Button, Card; owner's request, 2026-11-26) are free composition within the design system. Colours are palette tokens or a hex, type sizes come from the design scale, buttons use the design's variants, and fonts are never free. Links are site paths, `#anchors`, `https:`, `mailto:` or `tel:` only. Images are `content/photos.ts` keys or owner uploads (`DATA_DIR/media`). Rich text refuses scripts, event handlers and `javascript:`. A page has at most one H1 (the hero's), 60 top-level and 400 total blocks.
- Copy values reach the section components as strings on the site and as Puck inline-edit nodes in the editor, so components only render them: no string methods, no copy in `key`, `alt` or `aria-*`.
- A block saved before a field existed gets that field's design default when it's loaded (`page-data.schema.ts`).
- `content/home.ts` is both the components' default and the seed, so an unedited page matches Figma and the design comparison still applies.
- The editor route is excluded from the design comparison. Accessibility findings inside Puck's own UI are reported, not fixed.
