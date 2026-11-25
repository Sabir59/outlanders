# Build log — Trekking & Hiking

## Phase 0 — Design gathering: blocked
Source: none reachable. No Figma link in the brief, no `design/` folder, and the Figma connector isn't authorised in this session.
Gate: ✗ blocked: no design export
Continuing: stage 1 (foundation), which doesn't depend on the design (DESIGN-GATHERING §7).

## Stage 1 — Foundation: done
Built: Next.js 16.4.6 (Cache Components + Partial Prefetching, the scaffold defaults), Tailwind v4, shadcn on Radix (nova preset, RTL on), TanStack Query, RHF + Zod, next-themes. Providers (query, theme, direction), `Container`, shared `ErrorView`, `not-found`/`error`/`global-error`, robots, sitemap, security headers, `output: "standalone"`, env modules, architecture tests (37), and the verify chain.
Verify: typecheck ✓ · lint ✓ · tests ✓ (37) · design gate blocked: no design export · theme check blocked: no design export · build ✓ · e2e not configured yet
Decisions made:
- The theme in `styles/tokens.generated.css` is shadcn's neutral default, marked PLACEHOLDER. The first design export replaces it.
- The Geist font is a placeholder until the export names the real fonts.
- The home screen is a placeholder and gets rebuilt from the design.
- The error and placeholder screens use stock text sizes (`text-2xl`, `text-sm`) until the generated text styles exist.
- shadcn now ships its own `cn` package; `lib/utils.ts` re-exports it, and `clsx`/`tailwind-merge` were removed as unused.
- CSP is limited to `frame-ancestors 'none'` for now. A full script CSP comes with stage 6, once Puck's needs are known.
- `typecheck` runs `next typegen` first, because Next 16 generates `LayoutProps`/`PageProps`.
- The gate and generator scripts were not written blind; they get built against the first real export, or copied from your last project.
Needs from you:
- The Figma file link and key (brief §2), and how your Figma AI Bridge Executor plugin is reached from this machine, or the exported `design/` folder.
- The product facts in brief §1 (what the site is, its pages), the Hostinger plan type, the domain, and whether the enquiry form sends email.
- `scripts/check-design.mjs` and `scripts/generate-theme.mjs` from a previous project, if you have them.
