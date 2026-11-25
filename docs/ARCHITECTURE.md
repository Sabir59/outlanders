# 🏛️ Core Architecture & Development Standards — Web

This is a **Next.js (App Router) web application** built with TypeScript (strict), **shadcn/ui** (Radix primitives) on **Tailwind CSS v4**, **TanStack Query** for server state, **React Hook Form + Zod** for forms, `next-themes` for light/dark, and `lucide-react` for icons. Design values arrive from Figma as exported JSON and are compiled into the theme (see the handoff doc below). See [PROJECT-STRUCTURE.md](./PROJECT-STRUCTURE.md) for the canonical file tree and what each folder may import.

Product-specific facts — what the product is, its screens, build plan, content rules and the Figma-component map — live in `docs/app/`. Its entry point is the **project brief**, `docs/app/README.md`, copied from [PROJECT-BRIEF-TEMPLATE.md](./PROJECT-BRIEF-TEMPLATE.md): the only file a person writes per project. Everything else in `docs/` is universal and is copied unchanged from project to project.

**Scope.** These docs are universal for projects on *this* stack, not for every Next.js app. A project on the Pages Router, a different styling system (CSS Modules, styled-components), different server-state tooling (SWR, RTK Query, tRPC) or another component library needs its own contract set — don't apply these rules partially.

## Project profile

A few rules depend on what the product actually has. The brief declares them (§2–3), and the contracts read them instead of assuming:

| Switch | Values | What it changes |
|---|---|---|
| Design source | `figma` · `none` | `figma` → Phase 0, the design gate and the theme generator run; `none` → they are reported `n/a` |
| Themes | `light` · `light + dark` | taken from the design — dark is built (and then fully required) only when the design has it ([handoff §9](./FIGMA-DESIGN-HANDOFF.md)) |
| Design gaps | `strict` · `designer` | `designer` → the agent designs what Figma is missing as a senior product designer, under the rules in [handoff §1.7](./FIGMA-DESIGN-HANDOFF.md) |
| Locales | e.g. `en` · `en, ar (rtl)` | RTL e2e runs only when an RTL locale is listed; logical classes are required either way |
| Backend transport | `bff` (default) · `direct` · `server-actions` · `none` | how `api/[domain].ts` reaches the backend ([UMDA §4](./UMDA-architecture-contract.md)) |
| Payments | `none` · PSP name | turns on the fraud rules in [UMDA §6.iii](./UMDA-architecture-contract.md) |
| Add-ons (editor, hosting, database, auth…) | a name per slot | plugged in by its recipe in [STACK-RECIPES.md](./STACK-RECIPES.md) |

## The contracts

This repository strictly enforces these foundational contracts. All code generation, feature additions and refactoring MUST comply with them:

1. [UMDA Protocol](./UMDA-architecture-contract.md) → `app/api` (BFF) → `api/` → `hooks/api/[domain]/` → `context/` → `features/[feature]/` → `app/` layering, the server/client boundary, layered auth (proxy + DAL), readable naming, PSP fraud security. No `domains/` layer — keep the structure lean.
2. [State Management Protocol](./state-management-contract.md) → URL state, TanStack Query for server state, React Context + `useReducer` for app-wide singleton client state, Zustand reserved for future feature-local stores, server-rendering hydration safety.
3. [shadcn/ui Component Contract](./shadcn-component-contract.md) → Radix primitives + CVA variants, semantic tokens only, the copy-the-file-don't-patch-it rule for one-off tweaks, accessibility.
4. [Layout & Styling Contract](./layout-and-styling-contract.md) → flex/grid gap supremacy, zero physical margins, RTL via logical properties, mobile-first responsive rules.
5. [Form & Validation Contract](./form-and-validation-contract.md) → React Hook Form + Zod + `Controller` + shadcn `Field`, the `use-[x]-form.ts` + `[x]-form.tsx` split, one schema shared with the server.
6. [Comments & JSDoc Contract](./comments-and-jsdoc-contract.md) → comment only for genuine traps, JSDoc for exported functions, 2-line cap, sound human.

And these process documents:

7. [Verification Contract](./verification-contract.md) → what `verify` chains, the architecture tests, unit/e2e/a11y expectations, honest reporting.
8. [Figma Design Handoff](./FIGMA-DESIGN-HANDOFF.md) → how a Figma file is exported as a `design/` spec, how that spec is read, and how a build is checked against it.
9. [Autonomy, Permissions & Single-Flow Build](./CLAUD_PERMISSIONS.md) → what you may do without asking, the push/deploy prohibition, the one-continuous-run rule (all stages, verify + local commit after each, no stopping between them), the resume rule, the final report format.
10. [Design Gathering & Gate (Phase 0)](./DESIGN-GATHERING.md) → for design-driven projects, the full design is gathered first (local plugin, MCP as fallback) and certified by `scripts/check-design.mjs` **before development starts**, as the first part of the same run.
11. [Deployment Runbook template](./DEPLOYMENT-RUNBOOK.md) → what a project's own `docs/app/deployment.md` must cover. The agent writes it; only the owner runs it.
12. [Stack Recipes](./STACK-RECIPES.md) → how each per-project add-on (Puck, Hostinger, Postgres, owner login…) plugs into the architecture, the compatibility checks run at intake, and the rule for tools without a recipe yet.
13. [Project Brief template](./PROJECT-BRIEF-TEMPLATE.md) → the one file written per project, and the one prompt that starts the whole run.

## Order of authority

When sources disagree, the higher one wins, and the conflict is recorded under **Decisions made** in `docs/app/build-log.md` and the final report:

1. The exported design spec (`design/spec/*`) for **look, layout, tokens and component API** — and for text, unless `docs/app/content-rules.md` names another source for it.
2. `docs/app/*` for **product scope, behaviour, content sources and routing**.
3. The contracts above for **how the code is structured**.
4. Library defaults (shadcn registry output, Next.js defaults) only where nothing above speaks.

---

### Quick Task Prompt Template

**A new project, start to finish:** fill in `docs/app/README.md` from [PROJECT-BRIEF-TEMPLATE.md](./PROJECT-BRIEF-TEMPLATE.md), then send the prompt at the bottom of that template unchanged.

A single task (narrow slice):

> "Follow the standards in `docs/ARCHITECTURE.md` to implement [Task Name]. Work autonomously per `docs/CLAUD_PERMISSIONS.md`, run verify, commit locally and report."

Design-driven build once `design/` exists and passes the gate:

> "Follow `docs/FIGMA-DESIGN-HANDOFF.md`. Read `design/README.md` first, then build from `design/spec`, compare with `design/screens`, and report differences."
