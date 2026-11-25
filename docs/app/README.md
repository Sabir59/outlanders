# Trekking & Hiking (working name)

> Project brief: the only file written by hand for this project. ✏️ = still to fill in. Blank fields use the defaults in [PROJECT-BRIEF-TEMPLATE.md](../PROJECT-BRIEF-TEMPLATE.md).

## 1. Product

- **What it is:** ✏️ e.g. "A site for <company> presenting trekking and hiking tours, with tour details and an enquiry form."
- **Who uses it:** ✏️ visitors planning a trek; the owner, who edits pages in the visual editor.
- **Must-have pages / flows**, most important first: ✏️ e.g. home · tour list · tour detail · about · contact/enquiry
- **Out of scope:** ✏️ e.g. online payment, user accounts for visitors

## 2. Design

| Field | Value |
|---|---|
| Design source | figma |
| Figma file | ✏️ name · key · link |
| Pages / frames to build | |
| Exporter | Figma AI Bridge Executor |
| Themes | light only — but keep it dark-ready (see §6) |
| Breakpoints | desktop only in Figma — mobile and tablet are designed in code (see §6) |
| Design gaps | designer |

## 3. Stack

| Slot | Choice |
|---|---|
| Content / visual editor | Puck |
| Hosting | Hostinger VPS ✏️ change to `Hostinger Node.js app` or `Hostinger shared` if that's your plan (shared can't run Puck's save; see STACK-RECIPES §5) |
| Database | Postgres |
| Auth | single owner login |
| Backend transport | bff |
| Payments | none — orders go by WhatsApp message (see §6) |
| Email | ✏️ `none`, or a provider if the enquiry form should send email |
| Analytics | |
| Locales | ✏️ en |
| Package manager | pnpm |

## 4. Content

- **Text source:** the design first; the Puck editor after launch.
- **Images:** the design export.

## 5. Deployment

- **Domain:** ✏️
- **Environments:** production only

## 6. Notes

- **Your role:** act as a senior product designer as well as the engineer. Where the Figma file is missing a screen, state, section or step of a flow, design it yourself from the existing design system ([handoff §1.7](../FIGMA-DESIGN-HANDOFF.md)). The finished site must have no broken journeys: every link and button goes somewhere real, every page can be reached and left, and every form and list handles its loading, empty, success and error states.
- **Checkout = WhatsApp, no payment provider.** A product's buy button opens WhatsApp with a pre-filled message to the admin number, containing the full order: product name, chosen options (size, colour, date…), quantity, unit and total price, and the product page URL. Build it as a real link (`https://wa.me/<number>?text=<encoded message>`, opened in a new tab) so it works on phones (the app) and desktop (WhatsApp Web). Notes:
  - The admin number lives in `.env.example` as `NEXT_PUBLIC_WHATSAPP_NUMBER` (international format, digits only). It is public by nature, since it appears in the link.
  - Build the message in a pure, unit-tested helper (`features/checkout/lib/whatsapp-message.ts` or similar). Long or special-character text must survive encoding.
  - Required options are validated before the button is enabled, and the button is disabled for out-of-stock products.
  - After the tap, show a short confirmation ("Your order is ready in WhatsApp — press send to place it") so the journey doesn't end in a dead state.
  - No card data and no payment SDKs. Online payment stays out of scope.
- **Mobile and tablet are yours to design.** Figma has desktop frames only. Design the smaller breakpoints mobile-first from the desktop design and the design system: stacked layouts, a working mobile navigation, touch targets ≥ 44 px, and no horizontal scroll at 320 px. Log each layout decision as `Designed (not in Figma)`.
- **Light theme only, dark-ready.** Ship light only: no `.dark` block, and `next-themes` left out or forced to light. Every colour must still go through semantic tokens (no palette classes, no hex), so a future dark design is just a re-export plus `node scripts/generate-theme.mjs`, with no component changes.
