# 📋 Project Brief — template

**The only file you write per project.** Copy it to `docs/app/README.md`, fill in what you know, then send the prompt at the bottom. Leave a field blank and the agent uses the default shown, then records the choice under *Decisions made*. Everything else in `docs/` stays unchanged from project to project.

---

# <Product name>

## 1. Product

- **What it is** (2–3 sentences):
- **Who uses it:**
- **Must-have pages / flows**, most important first:
- **Out of scope** (things not to build):

## 2. Design

| Field | Value | Default if blank |
|---|---|---|
| Design source | | `none` (no Figma: build from this brief) |
| Figma file | name · key · link | listed under *Needs from you* |
| Pages / frames to build | | every frame in the file |
| Exporter | | Figma AI Bridge Executor, Figma MCP as fallback |
| Themes | | whatever the design has (`light` or `light + dark`) |
| Breakpoints | | the design's frame widths |
| Design gaps | | `strict`: a missing screen or state is built in its simplest form and logged. `designer`: the agent designs what's missing as a senior product designer ([handoff §1.7](../FIGMA-DESIGN-HANDOFF.md)) |

## 3. Stack — the part that changes per project

The core is fixed by [ARCHITECTURE.md](../ARCHITECTURE.md): Next.js App Router, TypeScript, Tailwind v4, shadcn/ui, TanStack Query, React Hook Form + Zod. Fill in only the add-ons. Each choice should have a recipe in [STACK-RECIPES.md](../STACK-RECIPES.md). If it doesn't, the agent researches the tool and writes one.

| Slot | Choice | Default if blank |
|---|---|---|
| Content / visual editor | | `none`: copy comes from the design and lives in `content/` |
| Hosting | | `any Docker host` |
| Database | | `none`, or `Postgres` if anything needs to save data |
| Auth | | `none`, or `single owner login` if an editor or admin exists |
| Backend transport | | `bff` |
| Payments | | `none` |
| Email | | `none` |
| Analytics | | `none` |
| Locales | | `en` (add `(rtl)` after an RTL locale, e.g. `ar (rtl)`) |
| Package manager | | `pnpm` |

## 4. Content

- **Text source:** design · editor · `content/` files. Default: the design first, then the editor once one exists.
- **Images:** from the design export · supplied by you. Default: the design export, with gaps listed under *Needs from you*.

## 5. Deployment

- **Domain:**
- **Environments:** production only · production + staging. Default: production only.
- The agent writes `docs/app/deployment.md`. **Only you deploy.**

## 6. Notes

Deadlines, must-use or must-avoid libraries, anything else the agent should know.

---

## The prompt (send it as is)

```text
Read docs/app/README.md (the project brief) and follow docs/ARCHITECTURE.md, docs/CLAUD_PERMISSIONS.md and docs/STACK-RECIPES.md.
Work in ONE continuous run without stopping between steps:
1. Intake: check every stack choice in the brief against STACK-RECIPES.md and its compatibility checks. For a choice with no
   recipe, read the tool's current official docs and write a recipe into docs/app/stack-notes.md. Fill blank fields with their
   defaults and log each one.
2. Phase 0: gather the design per docs/DESIGN-GATHERING.md and pass the gate (skip when Design source is none).
3. Write docs/app/build-plan.md from the brief, the design and the recipes, then build every stage in order, running verify and
   committing locally after each.
4. Write docs/app/deployment.md from docs/DEPLOYMENT-RUNBOOK.md and the hosting recipe.
5. Finish with the single final report.
Resume from docs/app/build-log.md if it exists. Do not push. Do not deploy.
```
