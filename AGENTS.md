# Agent instructions

This is a Next.js web app built to a fixed set of standards in `docs/`. Before writing any code, read these in order:

1. `docs/app/README.md` — the project brief: what to build and the stack choices.
2. `docs/ARCHITECTURE.md` — the standards and the order of authority. It links to every contract; read each one before writing the code it covers.
3. `docs/CLAUD_PERMISSIONS.md` — how you work: autonomously, in one continuous run, without routine questions. It was written for Claude Code, but its rules apply to every agent.
4. `docs/STACK-RECIPES.md` — how each stack choice in the brief plugs into the architecture.

## When asked to build the project

Follow the prompt at the bottom of `docs/PROJECT-BRIEF-TEMPLATE.md`. In short: intake → Phase 0 design gathering (`docs/DESIGN-GATHERING.md`) → write `docs/app/build-plan.md` → build every stage, running verify and committing locally after each → write `docs/app/deployment.md` → one final report. If `docs/app/build-log.md` exists, resume from the first unfinished stage instead of starting over.

## When asked for a smaller task

Follow the same contracts for that slice only, run verify (`docs/verification-contract.md`), commit locally and report.

## Hard rules

- Never `git push`, never deploy, never touch a hosted service (hosting, databases, DNS, payment or email providers). Local commits only.
- Never invent the design. Everything in the UI traces back to `design/spec`, or to the brief when the design source is `none`. The one exception: when the brief sets `Design gaps: designer`, fill what's missing per `docs/FIGMA-DESIGN-HANDOFF.md` §1.7 — never against what Figma shows, never with invented facts, never leaving a broken journey.
- Never report a check as passed if it didn't run. Mark it `blocked: <reason>` instead.
- `docs/` (except `docs/app/`) is the shared standard. Don't edit it for one project; put project-specific facts in `docs/app/`.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
