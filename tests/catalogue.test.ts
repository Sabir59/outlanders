import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { seedActivities } from "@/content/activities";
import { seedProducts } from "@/content/products";
import { suggestActivityCode, suggestProductCode, suggestSlug } from "@/features/admin/lib/suggest";
import { pageDataSchema } from "@/features/page-builder/schemas/page-data.schema";
import { activityRecordSchema, productRecordSchema } from "@/lib/catalogue";
import { SESSION_COOKIE, createToken } from "@/lib/session-token";

vi.mock("server-only", () => ({}));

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

const SECRET = "z".repeat(40);

const activity = {
  code: "HIKE-TRAIL-6-0110",
  slug: "trail-6-jan-10",
  status: "draft",
  kind: "community",
  kindLabel: "Community hike",
  title: "Trail 6 to Pir Sohawa",
  date: "2027-01-10",
  time: "6:30 am",
  place: "Margalla Hills",
  duration: "4 hours",
  meta: "Margalla Hills · Trail 6 · 4 hours",
  grade: "moderate",
  price: "",
  placesLeft: "",
};

const product = {
  code: "SHOP-BEANIE",
  slug: "club-beanie",
  status: "published",
  name: "Club Beanie",
  category: "clothing",
  price: "1800",
  meta: "Merino blend · One size",
  images: [{ ref: "photo:clubTee", alt: "The club beanie", label: "Front" }],
  colours: [{ name: "Forest", tone: "forest", image: "Front" }],
  sizes: "",
  inStock: true,
};

describe("catalogue records", () => {
  it("every seed item passes its schema", () => {
    for (const item of seedActivities) expect(activityRecordSchema.safeParse({ ...item, status: "published" }).success, item.code).toBe(true);
    for (const item of seedProducts) expect(productRecordSchema.safeParse({ ...item, status: "published" }).success, item.code).toBe(true);
  });

  it("codes are upper-case words joined by dashes, and typed lowercase is accepted", () => {
    expect(activityRecordSchema.parse({ ...activity, code: "hike-trail-6" }).code).toBe("HIKE-TRAIL-6");
    for (const code of ["HIKE TRAIL", "HIKE--6", "-HIKE", "HI", "HIKE_6"]) expect(activityRecordSchema.safeParse({ ...activity, code }).success, code).toBe(false);
  });

  it("an activity needs a date or a season, and ends on or after it starts", () => {
    expect(activityRecordSchema.safeParse({ ...activity, date: "" }).success).toBe(false);
    expect(activityRecordSchema.safeParse({ ...activity, date: "", season: "Spring 2027" }).success).toBe(true);
    expect(activityRecordSchema.safeParse({ ...activity, endDate: "2027-01-09" }).success).toBe(false);
    const parsed = activityRecordSchema.parse({ ...activity, price: "2500", placesLeft: "12" });
    expect(parsed.price).toBe(2500);
    expect(parsed.placesLeft).toBe(12);
    expect(activityRecordSchema.parse(activity).price).toBeUndefined();
  });

  it("an activity's place, length, grade and labels are optional (the site leaves them out)", () => {
    const bare = activityRecordSchema.parse({ ...activity, kindLabel: "", place: "", duration: "", meta: "", grade: "" });
    expect(bare.kindLabel).toBeUndefined();
    expect(bare.place).toBeUndefined();
    expect(bare.grade).toBeUndefined();
  });

  it("a product's photos are optional, but labels stay unique and colours point at a label", () => {
    expect(productRecordSchema.safeParse({ ...product, images: [], colours: [] }).success).toBe(true);
    expect(productRecordSchema.safeParse({ ...product, images: [] }).success).toBe(false);
    const twoFronts = [...product.images, { ref: "photo:poles", alt: "Back", label: "Front" }];
    expect(productRecordSchema.safeParse({ ...product, images: twoFronts }).success).toBe(false);
    expect(productRecordSchema.safeParse({ ...product, colours: [{ name: "Rust", tone: "primary", image: "Back" }] }).success).toBe(false);
    expect(productRecordSchema.safeParse({ ...product, images: [{ ...product.images[0], ref: "https://evil.example/x.jpg" }] }).success).toBe(false);
    expect(productRecordSchema.parse({ ...product, sizes: "S, M , L" }).sizes).toEqual(["S", "M", "L"]);
    expect(productRecordSchema.safeParse({ ...product, sizes: "S, S" }).success).toBe(false);
  });

  it("suggests readable codes and addresses", () => {
    expect(suggestActivityCode("community", "Trail 6 to Pir Sohawa", "2027-01-10")).toMatch(/^HIKE-[A-Z0-9-]+-0110$/);
    expect(suggestProductCode("Club Beanie")).toBe("SHOP-CLUB-BEANIE");
    expect(suggestSlug("Club Beanie")).toBe("club-beanie");
  });

  it("page blocks may point at a code that doesn't exist (they render nothing), but not at junk", () => {
    const inSection = (type: "Activity" | "Product", code: string) => ({ content: [{ type: "Section", props: { id: "s", content: [{ type, props: { id: "r", code } }] } }] });
    expect(pageDataSchema.safeParse(inSection("Activity", "HIKE-NOWHERE")).success).toBe(true);
    expect(pageDataSchema.safeParse(inSection("Product", "")).success).toBe(true);
    expect(pageDataSchema.safeParse(inSection("Activity", "<script>")).success).toBe(false);
  });
});

describe("POST /api/catalogue", () => {
  let dataDir: string;

  beforeAll(async () => {
    dataDir = await mkdtemp(path.join(tmpdir(), "outlanders-catalogue-"));
    vi.stubEnv("DATA_DIR", dataDir);
    vi.stubEnv("DATABASE_URL", "");
    vi.stubEnv("SESSION_SECRET", SECRET);
  });

  afterAll(async () => {
    vi.unstubAllEnvs();
    await rm(dataDir, { recursive: true, force: true });
  });

  beforeEach(() => {
    jar.clear();
    jar.set(SESSION_COOKIE, createToken(SECRET, Date.now()));
  });

  const post = (body: unknown, origin = "http://localhost") =>
    new Request("http://localhost/api/catalogue", {
      method: "POST",
      body: JSON.stringify(body),
      headers: { "content-type": "application/json", host: "localhost", origin },
    });

  it("refuses without a session, and from another site", async () => {
    const { POST } = await import("@/app/api/catalogue/route");
    jar.clear();
    expect((await POST(post({ type: "activity", mode: "create", item: activity }))).status).toBe(401);
    jar.set(SESSION_COOKIE, createToken(SECRET, Date.now()));
    expect((await POST(post({ type: "activity", mode: "create", item: activity }, "https://evil.example"))).status).toBe(403);
  });

  it("400 with field errors for bad data", async () => {
    const { POST } = await import("@/app/api/catalogue/route");
    const response = await POST(post({ type: "activity", mode: "create", item: { ...activity, title: "" } }));
    expect(response.status).toBe(400);
    expect((await response.json()).fieldErrors).toHaveProperty("title");
  });

  it("creates, refuses a duplicate code or address, updates, and keeps the address", async () => {
    const { POST } = await import("@/app/api/catalogue/route");
    const { readCatalogue, loadCatalogue } = await import("@/lib/server/catalogue");

    const created = await POST(post({ type: "activity", mode: "create", item: activity }));
    expect(created.status).toBe(200);
    expect(revalidated).toContain("catalogue");

    expect((await POST(post({ type: "activity", mode: "create", item: { ...activity, slug: "another" } }))).status).toBe(409);
    const takenSlug = await POST(post({ type: "activity", mode: "create", item: { ...activity, code: "HIKE-OTHER" } }));
    expect(takenSlug.status).toBe(409);
    expect((await takenSlug.json()).fieldErrors).toHaveProperty("slug");

    // Drafts are kept but never reach the site.
    expect((await readCatalogue()).activities.some((item) => item.code === activity.code)).toBe(true);
    expect((await loadCatalogue()).activities.some((item) => item.code === activity.code)).toBe(false);

    const updated = await POST(post({ type: "activity", mode: "update", item: { ...activity, status: "published", placesLeft: "8" } }));
    expect(updated.status).toBe(200);
    const live = (await loadCatalogue()).activities.find((item) => item.code === activity.code);
    expect(live?.placesLeft).toBe(8);

    expect((await POST(post({ type: "activity", mode: "update", item: { ...activity, slug: "moved" } }))).status).toBe(409);
    expect((await POST(post({ type: "activity", mode: "update", item: { ...activity, code: "HIKE-MISSING" } }))).status).toBe(404);

    const stored = JSON.parse(await readFile(path.join(dataDir, "catalogue.json"), "utf8")) as { code: string }[];
    expect(stored.some((row) => row.code === activity.code)).toBe(true);
    // The seed is written alongside, so the site's existing items survive the first save.
    expect(stored.some((row) => row.code === seedActivities[0]!.code)).toBe(true);
  });

  it("creates a product that the store then shows", async () => {
    const { POST } = await import("@/app/api/catalogue/route");
    const { loadProduct } = await import("@/lib/server/catalogue");
    expect((await POST(post({ type: "product", mode: "create", item: product }))).status).toBe(200);
    const shown = await loadProduct("club-beanie");
    expect(shown?.name).toBe("Club Beanie");
    expect(shown?.images).toHaveLength(1);
  });
});

describe("DELETE /api/catalogue/:code", () => {
  let dataDir: string;

  beforeAll(async () => {
    dataDir = await mkdtemp(path.join(tmpdir(), "outlanders-delete-"));
    vi.stubEnv("DATA_DIR", dataDir);
    vi.stubEnv("DATABASE_URL", "");
    vi.stubEnv("SESSION_SECRET", SECRET);
  });

  afterAll(async () => {
    vi.unstubAllEnvs();
    await rm(dataDir, { recursive: true, force: true });
  });

  beforeEach(() => {
    jar.clear();
    jar.set(SESSION_COOKIE, createToken(SECRET, Date.now()));
  });

  const remove = (code: string, origin = "http://localhost") =>
    [
      new Request(`http://localhost/api/catalogue/${code}`, { method: "DELETE", headers: { host: "localhost", origin } }),
      { params: Promise.resolve({ code }) },
    ] as const;

  it("refuses without a session, and from another site", async () => {
    const { DELETE } = await import("@/app/api/catalogue/[code]/route");
    jar.clear();
    expect((await DELETE(...remove(seedActivities[0]!.code))).status).toBe(401);
    jar.set(SESSION_COOKIE, createToken(SECRET, Date.now()));
    expect((await DELETE(...remove(seedActivities[0]!.code, "https://evil.example"))).status).toBe(403);
  });

  it("deletes for good, 404s the second time, and the seed doesn't come back", async () => {
    const { DELETE } = await import("@/app/api/catalogue/[code]/route");
    const { readCatalogue } = await import("@/lib/server/catalogue");
    const code = seedProducts[0]!.code;
    expect((await DELETE(...remove(code))).status).toBe(200);
    expect(revalidated).toContain("catalogue");
    expect((await readCatalogue()).products.some((item) => item.code === code)).toBe(false);
    expect((await DELETE(...remove(code))).status).toBe(404);
    expect((await DELETE(...remove("<script>"))).status).toBe(404);
  });

  it("emptying the catalogue keeps it empty (no re-seed)", async () => {
    const { DELETE } = await import("@/app/api/catalogue/[code]/route");
    const { readCatalogue } = await import("@/lib/server/catalogue");
    const all = await readCatalogue();
    for (const item of [...all.activities, ...all.products]) expect((await DELETE(...remove(item.code))).status).toBe(200);
    const after = await readCatalogue();
    expect(after.activities).toHaveLength(0);
    expect(after.products).toHaveLength(0);
  });
});
