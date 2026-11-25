# Build plan — Trekking & Hiking

Stages 2+ are drafted from the brief only. After Phase 0, the plan is rewritten from `design/spec` (screens, components) before stage 2 starts.

1. **Foundation** — Next.js 16 + Tailwind v4 + shadcn (Radix), providers, env, query client, error/not-found pages, architecture tests, verify chain. *Done when:* `pnpm verify` is green.
2. **Phase 0: design** — export the Figma file into `design/`, pass the gate, generate the theme, write `components.md` and `screens.md`. *Done when:* the gate passes and the theme check is green.
3. **Primitives & shell** — shadcn primitives matched to the Figma components, header, navigation (every breakpoint), footer. *Done when:* `/dev/gallery` shows every variant and the shell matches the screenshots.
4. **Public pages** — every designed screen, plus pages the design lacks for complete journeys (Design gaps: designer). *Done when:* screenshot comparison is done and the journey check passes.
5. **Server backbone** — Postgres (`lib/db/`), single owner login, sessions, `proxy.ts`. *Done when:* the route handler tests pass (401/400/happy path).
6. **Puck page builder** — blocks from the built sections, seed page data from the design, save API, `/edit` behind login. *Done when:* the e2e "edit → publish → visible" test passes.
7. **Deploy-ready** — Dockerfile (standalone), `docs/app/deployment.md` for the Hostinger VPS recipe. *Done when:* the image builds and answers its health route.
