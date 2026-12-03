# Build plan — Outlanders Hiking & Trekking Club

Rewritten from `design/spec` after Phase 0 (revision 1). Routes and gaps: `screens.md`; component map: `components.md`.

1. **Foundation** — done (stage 1).
2. **Phase 0: design** — export, gate, theme, intake docs. *Done when:* the gate passes and the theme check is green.
3. **Primitives & shell** — fonts, light-only providers, Button/ArrowLink/Grade/Input/NativeSelect/Checkbox/Field/Sheet/Dialog/QuantityStepper/TabsNav, header (desktop nav + mobile sheet), footer, `/dev/gallery`. *Done when:* every variant renders in `/dev/gallery` and the shell matches the screenshots.
4. **Content & checkout core** — typed content (`content/`: activities, products, moments, site), the WhatsApp message helper (`lib/whatsapp.ts`, unit-tested; moved from `features/checkout/lib` in stage 5), the bag context. *Done when:* helper tests pass (encoding, long text, multi-line bag).
5. **Public pages** — Home, Gallery + lightbox, Product; then the designed gaps: hikes calendar + activity page, training, membership, expeditions, store, bag, about, help, not-found. *Done when:* every link resolves (journey test) and the designed screens compare cleanly.
6. **Forms backbone** — membership application, weekly-schedule subscribe, coming-soon notify: shared Zod schemas, BFF route handlers, server-side store. *Done when:* route handler tests cover 400 and the happy path.
7. **Server backbone: Postgres + owner login** — `lib/db` (pg, forward-only migrations), disk fallback without `DATABASE_URL`, scrypt + signed `httpOnly` session, `verifySession()`, `proxy.ts`, sign-in page. *Done when:* the route tests cover a generic 401, the rate limit and a cross-origin 403.
8. **Puck page builder** — Home blocks (Figma section names) + seed + renderer, save API behind the session, `/edit`. *Done when:* the schema tests pass, the publish API returns 401/400/200, and e2e sign in → edit → publish → live passes.
9. **Deploy-ready** — Dockerfile (standalone, non-root, healthcheck), `/api/health`, `docs/app/deployment.md` (Hostinger VPS). *Done when:* the build passes; the image build is `blocked: no docker` if Docker isn't available.
