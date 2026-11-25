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
| Themes | |
| Breakpoints | |
| Design gaps | designer |

## 3. Stack

| Slot | Choice |
|---|---|
| Content / visual editor | Puck |
| Hosting | Hostinger VPS ✏️ change to `Hostinger Node.js app` or `Hostinger shared` if that's your plan (shared can't run Puck's save; see STACK-RECIPES §5) |
| Database | Postgres |
| Auth | single owner login |
| Backend transport | bff |
| Payments | none |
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
