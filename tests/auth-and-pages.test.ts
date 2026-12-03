import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { seedPages } from "@/features/page-builder/config/seed";
import { safeNextPath } from "@/features/auth/schemas/sign-in.schema";
import { newPageSchema, slugFromTitle } from "@/features/page-builder/schemas/custom-page.schema";
import { pageDataSchema } from "@/features/page-builder/schemas/page-data.schema";
import { SESSION_COOKIE, createToken, readToken } from "@/lib/session-token";

vi.mock("server-only", () => ({}));

// A cookie jar standing in for next/headers outside a request.
const jar = new Map<string, string>();
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => (jar.has(name) ? { name, value: jar.get(name)! } : undefined),
    set: (name: string, value: string) => void jar.set(name, value),
    delete: (name: string) => void jar.delete(name),
  }),
}));

vi.mock("next/server", async (importOriginal) => ({ ...(await importOriginal<typeof import("next/server")>()), connection: async () => undefined }));

const revalidated: string[] = [];
vi.mock("next/cache", () => ({
  cacheTag: () => undefined,
  cacheLife: () => undefined,
  revalidateTag: (tag: string) => void revalidated.push(tag),
}));

const SECRET = "x".repeat(40);
const PASSWORD = "correct horse battery staple";

describe("session token", () => {
  const now = Date.UTC(2026, 10, 26, 9);

  it("round-trips and expires after eight hours", () => {
    const token = createToken(SECRET, now);
    expect(readToken(token, SECRET, now)).toMatchObject({ sub: "owner" });
    expect(readToken(token, SECRET, now + 8 * 60 * 60 * 1000 + 1)).toBeNull();
  });

  it("rejects a tampered payload, another secret and junk", () => {
    const [, signature] = createToken(SECRET, now).split(".");
    const forged = `${Buffer.from(JSON.stringify({ sub: "owner", exp: 9e9 })).toString("base64url")}.${signature}`;
    expect(readToken(forged, SECRET, now)).toBeNull();
    expect(readToken(createToken(SECRET, now), "y".repeat(40), now)).toBeNull();
    expect(readToken("nonsense", SECRET, now)).toBeNull();
    expect(readToken(undefined, SECRET, now)).toBeNull();
  });
});

describe("sign-in redirect target", () => {
  it.each([
    ["/edit", "/edit"],
    [undefined, "/edit"],
    ["https://evil.example", "/edit"],
    ["//evil.example", "/edit"],
    ["/\\evil.example", "/edit"],
  ])("%s → %s", (next, expected) => expect(safeNextPath(next)).toBe(expected));
});

describe("page data schema", () => {
  it.each(Object.keys(seedPages) as (keyof typeof seedPages)[])("accepts the %s seed", (slug) => {
    const parsed = pageDataSchema.safeParse(seedPages[slug]);
    expect(parsed.success, JSON.stringify(parsed.error?.issues[0])).toBe(true);
  });

  it("allows one H1 block per page: a page heading after a hero is refused", () => {
    const [intro] = seedPages.hikes.content;
    expect(pageDataSchema.safeParse({ content: [seedPages.home.content[0], intro] }).success).toBe(false);
  });

  it("help topics: link names must be anchor-safe and links stay on the site", () => {
    const topic = { anchor: "Bad Name", title: "T", lines: [], links: [] };
    expect(pageDataSchema.safeParse({ content: [{ type: "HelpTopics", props: { id: "h", topics: [topic] } }] }).success).toBe(false);
    const offsite = { anchor: "ok", title: "T", lines: [], links: [{ label: "L", href: "https://evil.example" }] };
    expect(pageDataSchema.safeParse({ content: [{ type: "HelpTopics", props: { id: "h", topics: [offsite] } }] }).success).toBe(false);
  });

  it("maps a stage link saved before the pages moved into Home", () => {
    const stage = { title: "T", copy: "C", meta: "M", linkLabel: "L", href: "/training" };
    const parsed = pageDataSchema.parse({ content: [{ type: "ClubPath", props: { id: "a", stages: [stage] } }] });
    expect((parsed.content[0]!.props as { stages: { href: string }[] }).stages[0]!.href).toBe("/hikes?type=training");
  });

  it("rejects an unknown block, an empty heading and a second hero", () => {
    const home = seedPages.home;
    expect(pageDataSchema.safeParse({ ...home, content: [...home.content, { type: "Carousel", props: { id: "c" } }] }).success).toBe(false);
    const hero = home.content[0];
    expect(pageDataSchema.safeParse({ ...home, content: [{ ...hero, props: { ...hero.props, title: "  " } }] }).success).toBe(false);
    expect(pageDataSchema.safeParse({ ...home, content: [hero, hero] }).success).toBe(false);
  });

  it("section copy and photos are optional; empty lists are allowed; photos must be the club's own", () => {
    const hero = seedPages.home.content[0]!;
    const bare = { ...hero.props, overline: "", intro: "", image: "" };
    expect(pageDataSchema.safeParse({ content: [{ ...hero, props: bare }] }).success).toBe(true);
    const offsite = { ...hero.props, image: "https://evil.example/x.jpg" };
    expect(pageDataSchema.safeParse({ content: [{ ...hero, props: offsite }] }).success).toBe(false);
    expect(pageDataSchema.safeParse({ content: [{ type: "ClubPath", props: { id: "a", overline: "", title: "", stages: [] } }] }).success).toBe(true);
  });

  it("fills fields a block was saved without with the design's copy", () => {
    const parsed = pageDataSchema.parse({ content: [{ type: "ClubPath", props: { id: "old", title: "Edited heading" } }] });
    const props = parsed.content[0]!.props as Record<string, unknown>;
    expect(props.title).toBe("Edited heading");
    expect(props.overline).toBe("The club");
    expect(props.stages).toHaveLength(5);
  });

  it("rejects a link outside the site and two sessions on one day", () => {
    const stage = { title: "T", copy: "C", meta: "M", linkLabel: "L" };
    expect(pageDataSchema.safeParse({ content: [{ type: "ClubPath", props: { id: "a", stages: [{ ...stage, href: "https://evil.example" }] } }] }).success).toBe(false);
    const session = { dayLabel: "Wednesday", time: "5 pm", title: "T", detail: "D", note: "N" };
    const sessions = [{ ...session, day: "Wed" }, { ...session, day: "Wed" }];
    expect(pageDataSchema.safeParse({ content: [{ type: "WeeklyRhythm", props: { id: "w", sessions } }] }).success).toBe(false);
  });
});

describe("new page schema", () => {
  const page = { title: "Trail etiquette", slug: "trail-etiquette", description: "" };

  it("accepts a title, an address and an optional description", () => expect(newPageSchema.safeParse(page).success).toBe(true));

  it.each(["hikes", "store", "admin", "api", "about", "sign-in"])("refuses the site's own address /%s", (slug) => {
    expect(newPageSchema.safeParse({ ...page, slug }).success).toBe(false);
  });

  it.each(["Trail", "trail etiquette", "trail--etiquette", "-trail", "../x", ""])("refuses the malformed address %j", (slug) => {
    expect(newPageSchema.safeParse({ ...page, slug }).success).toBe(false);
  });

  it("suggests an address from the title", () => {
    expect(slugFromTitle("Trail etiquette & safety!")).toBe("trail-etiquette-safety");
    expect(slugFromTitle("  Café hikes — Margalla  ")).toBe("cafe-hikes-margalla");
  });
});

describe("owner login and publishing", () => {
  let dataDir: string;

  beforeAll(async () => {
    dataDir = await mkdtemp(path.join(tmpdir(), "outlanders-auth-"));
    const { hashPassword } = await import("@/lib/auth/password");
    vi.stubEnv("DATA_DIR", dataDir);
    vi.stubEnv("DATABASE_URL", "");
    vi.stubEnv("OWNER_EMAIL", "Owner@Outlanders.pk");
    vi.stubEnv("OWNER_PASSWORD_HASH", await hashPassword(PASSWORD));
    vi.stubEnv("SESSION_SECRET", SECRET);
  });

  afterAll(async () => {
    vi.unstubAllEnvs();
    await rm(dataDir, { recursive: true, force: true });
  });

  beforeEach(() => jar.clear());

  const json = (url: string, body: unknown, { ip = "10.1.0.1", origin = "http://localhost" } = {}) =>
    new Request(url, {
      method: "POST",
      body: JSON.stringify(body),
      headers: { "content-type": "application/json", host: "localhost", origin, "x-forwarded-for": ip },
    });

  it("hashes with scrypt and verifies only the right password", async () => {
    const { hashPassword, verifyPassword } = await import("@/lib/auth/password");
    const hash = await hashPassword(PASSWORD);
    expect(hash).toMatch(/^scrypt\$32768\$8\$1\$/);
    expect(await verifyPassword(PASSWORD, hash)).toBe(true);
    expect(await verifyPassword("wrong", hash)).toBe(false);
    expect(await verifyPassword(PASSWORD, "scrypt$broken")).toBe(false);
  });

  it("sign-in: the same generic 401 for a wrong password or email, no cookie", async () => {
    const { POST } = await import("@/app/api/auth/sign-in/route");
    const wrongPassword = await POST(json("http://localhost/api/auth/sign-in", { email: "owner@outlanders.pk", password: "nope" }, { ip: "10.1.0.2" }));
    const wrongEmail = await POST(json("http://localhost/api/auth/sign-in", { email: "someone@else.pk", password: PASSWORD }, { ip: "10.1.0.2" }));
    expect(wrongPassword.status).toBe(401);
    expect(wrongEmail.status).toBe(401);
    expect((await wrongPassword.json()).message).toBe((await wrongEmail.json()).message);
    expect(jar.has(SESSION_COOKIE)).toBe(false);
  });

  it("sign-in: refuses another origin, and rate-limits after five attempts", async () => {
    const { POST } = await import("@/app/api/auth/sign-in/route");
    const crossSite = await POST(json("http://localhost/api/auth/sign-in", { email: "owner@outlanders.pk", password: PASSWORD }, { origin: "https://evil.example" }));
    expect(crossSite.status).toBe(403);

    const statuses: number[] = [];
    for (let attempt = 0; attempt < 6; attempt += 1) {
      statuses.push((await POST(json("http://localhost/api/auth/sign-in", { email: "owner@outlanders.pk", password: "nope" }, { ip: "10.1.0.3" }))).status);
    }
    expect(statuses).toEqual([401, 401, 401, 401, 401, 429]);
  });

  it("publish: 401 without a session, 400 for bad data, then 200 and the home page reads it back", async () => {
    const { POST: signIn } = await import("@/app/api/auth/sign-in/route");
    const { POST: publish } = await import("@/app/api/pages/route");
    const { loadPage } = await import("@/features/page-builder/lib/load-page");
    const edited = structuredClone(seedPages.home);
    const hero = edited.content[0];
    if (hero.type === "Hero") hero.props.highlight = "Belong here.";

    expect((await publish(json("http://localhost/api/pages", { slug: "home", data: edited }))).status).toBe(401);

    const signedIn = await signIn(json("http://localhost/api/auth/sign-in", { email: "OWNER@outlanders.pk", password: PASSWORD }, { ip: "10.1.0.4" }));
    expect(signedIn.status).toBe(200);
    expect(jar.has(SESSION_COOKIE)).toBe(true);

    expect((await publish(json("http://localhost/api/pages", { slug: "home", data: { content: [{ type: "Script", props: { id: "x" } }] } }))).status).toBe(400);
    // Not a site page and never made in the editor: nothing to publish to.
    expect((await publish(json("http://localhost/api/pages", { slug: "admin", data: edited }))).status).toBe(404);
    expect((await publish(json("http://localhost/api/pages", { slug: "../home", data: edited }))).status).toBe(400);

    const ok = await publish(json("http://localhost/api/pages", { slug: "home", data: edited }));
    expect(ok.status).toBe(200);
    expect(revalidated).toContain("page:home");
    expect(JSON.parse(await readFile(path.join(dataDir, "pages", "home.json"), "utf8")).content[0].props.highlight).toBe("Belong here.");
    const loaded = await loadPage("home");
    expect(loaded.content[0].type === "Hero" && loaded.content[0].props.highlight).toBe("Belong here.");

    // Another page publishes on its own: its own file and cache tag, Home untouched.
    const store = structuredClone(seedPages.store);
    const intro = store.content[0];
    if (intro.type === "PageIntro") intro.props.title = "Kit we trust.";
    expect((await publish(json("http://localhost/api/pages", { slug: "store", data: store }))).status).toBe(200);
    expect(revalidated).toContain("page:store");
    const loadedStore = await loadPage("store");
    expect(loadedStore.content[0].type === "PageIntro" && loadedStore.content[0].props.title).toBe("Kit we trust.");
    expect((await loadPage("home")).content[0].type).toBe("Hero");
  });

  it("made pages: create, refuse a taken address, live only after publish, then delete", async () => {
    const { POST: signIn } = await import("@/app/api/auth/sign-in/route");
    const { POST: create } = await import("@/app/api/pages/custom/route");
    const { DELETE: remove } = await import("@/app/api/pages/custom/[slug]/route");
    const { POST: publish } = await import("@/app/api/pages/route");
    const { loadCustomPage, loadLiveCustomPages, readCustomPageDraft } = await import("@/features/page-builder/lib/load-page");
    const { readCustomPage } = await import("@/lib/server/custom-pages");
    const page = { title: "Trail etiquette", slug: "trail-etiquette", description: "How we share the Margalla trails." };
    const removeRequest = (slug: string) => new Request(`http://localhost/api/pages/custom/${slug}`, { method: "DELETE", headers: { host: "localhost", origin: "http://localhost" } });
    const params = (slug: string) => ({ params: Promise.resolve({ slug }) });

    expect((await create(json("http://localhost/api/pages/custom", page))).status).toBe(401);
    await signIn(json("http://localhost/api/auth/sign-in", { email: "owner@outlanders.pk", password: PASSWORD }, { ip: "10.1.0.6" }));

    const created = await create(json("http://localhost/api/pages/custom", page));
    expect(created.status).toBe(201);
    expect(revalidated).toContain("custom-pages");
    const taken = await create(json("http://localhost/api/pages/custom", { ...page, title: "Again" }));
    expect(taken.status).toBe(409);
    expect((await taken.json()).fieldErrors.slug).toBeTruthy();
    const reserved = await create(json("http://localhost/api/pages/custom", { ...page, slug: "store" }));
    expect(reserved.status).toBe(400);
    expect((await reserved.json()).fieldErrors.slug).toBeTruthy();

    // Not live until published; the editor starts it with a page heading from the title and description.
    expect(await loadCustomPage("trail-etiquette")).toBeNull();
    const record = (await readCustomPage("trail-etiquette"))!;
    const draft = await readCustomPageDraft(record);
    expect(draft.content[0]).toMatchObject({ type: "PageIntro", props: { title: "Trail etiquette", aside: "How we share the Margalla trails." } });
    expect(pageDataSchema.safeParse(draft).success).toBe(true);

    expect((await publish(json("http://localhost/api/pages", { slug: "trail-etiquette", data: draft }))).status).toBe(200);
    expect(revalidated).toContain("page:custom-trail-etiquette");
    expect((await loadCustomPage("trail-etiquette"))?.data.content[0]?.type).toBe("PageIntro");
    expect((await loadLiveCustomPages()).map((item) => item.slug)).toEqual(["trail-etiquette"]);
    // A page that was never made can't be published into existence.
    expect((await publish(json("http://localhost/api/pages", { slug: "never-made", data: draft }))).status).toBe(404);

    expect((await remove(removeRequest("trail-etiquette"), params("trail-etiquette"))).status).toBe(200);
    expect(await loadCustomPage("trail-etiquette")).toBeNull();
    expect(await readPageFile("custom-trail-etiquette")).toBeNull();
    expect((await remove(removeRequest("trail-etiquette"), params("trail-etiquette"))).status).toBe(404);
  });

  const readPageFile = (key: string) => readFile(path.join(dataDir, "pages", `${key}.json`), "utf8").catch(() => null);

  it("sign-out clears the session, and publishing is refused again", async () => {
    const { POST: signIn } = await import("@/app/api/auth/sign-in/route");
    const { POST: signOut } = await import("@/app/api/auth/sign-out/route");
    const { POST: publish } = await import("@/app/api/pages/route");
    await signIn(json("http://localhost/api/auth/sign-in", { email: "owner@outlanders.pk", password: PASSWORD }, { ip: "10.1.0.5" }));
    expect(jar.has(SESSION_COOKIE)).toBe(true);
    expect((await signOut(json("http://localhost/api/auth/sign-out", {}))).status).toBe(200);
    expect(jar.has(SESSION_COOKIE)).toBe(false);
    expect((await publish(json("http://localhost/api/pages", { slug: "home", data: seedPages.home }))).status).toBe(401);
  });
});

describe("plain OWNER_PASSWORD, no SESSION_SECRET (the simple setup)", () => {
  beforeAll(() => {
    vi.resetModules();
    vi.stubEnv("OWNER_EMAIL", "owner@outlanders.pk");
    vi.stubEnv("OWNER_PASSWORD", PASSWORD);
    vi.stubEnv("OWNER_PASSWORD_HASH", "");
    vi.stubEnv("SESSION_SECRET", "");
  });

  afterAll(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it("signs in with the typed password only", async () => {
    const { checkOwnerCredentials } = await import("@/lib/auth/dal");
    expect(await checkOwnerCredentials("owner@outlanders.pk", PASSWORD)).toBe(true);
    expect(await checkOwnerCredentials("owner@outlanders.pk", `${PASSWORD} `)).toBe(false);
    expect(await checkOwnerCredentials("someone@else.pk", PASSWORD)).toBe(false);
  });

  it("derives a stable session key that changes with the password", async () => {
    const { sessionSecret } = await import("@/lib/auth/secret");
    const key = sessionSecret()!;
    expect(key).toMatch(/^[\w-]{43}$/);
    expect(sessionSecret()).toBe(key);
    const token = createToken(key, Date.now());
    expect(readToken(token, key, Date.now())).toMatchObject({ sub: "owner" });

    vi.resetModules();
    vi.stubEnv("OWNER_PASSWORD", "a different password");
    const { sessionSecret: changed } = await import("@/lib/auth/secret");
    expect(readToken(token, changed()!, Date.now())).toBeNull();
  });

  it("production needs a password, but not a hash or SESSION_SECRET", async () => {
    vi.resetModules();
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("DATABASE_URL", "postgres://u:p@localhost:5432/db");
    await expect(import("@/lib/env.server")).resolves.toBeDefined();
    vi.resetModules();
    vi.stubEnv("OWNER_PASSWORD", "");
    await expect(import("@/lib/env.server")).rejects.toThrow(/OWNER_PASSWORD is required/);
  });
});
