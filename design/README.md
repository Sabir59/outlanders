# Design reference — Outlanders Hiking & Trekking Club (revision 1)

Exported 2026-11-25 from "trekking hiking" (key `CfCcFx7gB2w6bjjnSBOocW`), page **Home — Redesign** (`14008:573`), with the Figma AI Bridge Executor plugin through `node scripts/export-design.mjs`. The light file is the source of truth; there is no dark theme.
What changed since revision 0: first export.

| Folder | What's inside | Use it for |
|---|---|---|
| `spec/tokens.light.json` | the file's variables (5 collections, 125 variables) | reference only — see Notes |
| `spec/typography.json` | the file's text styles (21) | reference only — see Notes |
| `spec/tokens.json` | GENERATED role values (from `docs/app/theme.json`) | tests |
| `spec/components.json` | the 14 `O/…` components the screens instance | primitives |
| `spec/screens-01-04.json` | 4 desktop frames (1440) as node trees, text nodes carry `text.font` | screens |
| `spec/prototype.json` | flows and taps — none are wired in the file | — |
| `spec/icons.json` | icon components — none; arrows, ×, −/+ are text glyphs | — |
| `screens/light/desktop/` | 1× screenshots of the 4 frames | visual comparison |
| `photos/` + `photos.json` | 15 image fills, the original bytes as `@2x` | `next/image` sources |

## Notes

- **Variables and text styles belong to another product.** The file's Theme/Primitives (green/gold, Newsreader, Amiri, mobile layout tokens) and its 21 text styles are bound to no Outlanders layer. Every Outlanders layer uses raw values (G10: 17 colours, Bricolage Grotesque + Hanken Grotesk at raw sizes). The build maps those raw values to named roles and text styles in `docs/app/theme.json`; the gate fails if any role value stops appearing in the spec. Fix in Figma: bind the Outlanders colours and type to variables/styles, then re-export.
- **The older `Components` frame (14008:583)** (Bodoni Moda headings) is not instanced by any screen and is not exported.
- **Photos** ship as the original bytes (`@2x` only): no original is ≥ 3× its display size. `group-crossing-the-baltoro-glacier` is 512 px wide but shown full-bleed at 1440 — it will look soft; `home-hero` is 1200 px wide at 1440.
- **Compact trees omit some frame strokes** (e.g. `O/Field` boxes). Values read separately: field outline `#7d847e` 1 px, radius 2.
- **Contrast:** rust `#b4532a` text on the cream canvas `#f5f3ec` is 4.49:1 (AA needs 4.5). Kept as designed and flagged.
- **Desktop only.** Tablet and mobile are designed in code and logged in `docs/app/build-log.md` as `Designed (not in Figma)`.
- The product frame contains an `Implementation note — not part of the visible page` block: it is a spec for the WhatsApp message, not UI.

## Regenerating

Re-export with `node scripts/export-design.mjs` (plugin running in the file), then `node scripts/generate-theme.mjs`. `--check` (part of verify) fails when the theme is out of date.
