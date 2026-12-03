import { readFileSync } from "node:fs";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { homeMoments, momentTabs, resolveMoments, seedMoments } from "@/content/moments";
import { gallerySchema } from "@/lib/gallery";
import { SESSION_COOKIE, createToken } from "@/lib/session-token";
import { usefulTabs } from "@/lib/tabs";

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

describe("useful tabs", () => {
  const tabs = [{ value: "all" }, { value: "daily" }, { value: "weekly" }, { value: "treks" }] as const;
  const counts = (map: Record<string, number>) => (value: string) => map[value] ?? 0;

  it("drops empty tabs and tabs that would show the same as All", () => {
    expect(usefulTabs(tabs, counts({ all: 5, daily: 3, weekly: 2 }), "all", "all").map((tab) => tab.value)).toEqual(["all", "daily", "weekly"]);
    expect(usefulTabs(tabs, counts({ all: 5, daily: 5 }), "all", "all")).toEqual([]);
    expect(usefulTabs(tabs, counts({}), "all", "all")).toEqual([]);
  });

  it("keeps the tab the visitor is on, even when it's empty", () => {
    expect(usefulTabs(tabs, counts({ all: 5, daily: 3, weekly: 2 }), "all", "treks").map((tab) => tab.value)).toContain("treks");
  });

  it("gallery tabs follow the photos", () => {
    const moments = resolveMoments(seedMoments.filter((moment) => moment.category === "treks"));
    expect(momentTabs(moments, "all")).toEqual([]);
  });
});

describe("gallery", () => {
  it("the seed passes the schema; ids are unique and photos must exist", () => {
    expect(gallerySchema.safeParse({ moments: seedMoments }).success).toBe(true);
    const first = seedMoments[0]!;
    expect(gallerySchema.safeParse({ moments: [first, first] }).success).toBe(false);
    expect(gallerySchema.safeParse({ moments: [{ ...first, image: "" }] }).success).toBe(false);
    expect(gallerySchema.safeParse({ moments: [{ ...first, image: "https://evil.example/x.jpg" }] }).success).toBe(false);
    expect(gallerySchema.parse({ moments: [{ ...first, caption: "  " }] }).moments[0]!.caption).toBeUndefined();
  });

  it("Home shows the ticked photos, or the first five when none are ticked", () => {
    expect(homeMoments(seedMoments).every(({ moment }) => seedMoments.find((record) => record.id === moment.id)?.onHome)).toBe(true);
    const unticked = seedMoments.map((moment) => ({ ...moment, onHome: false }));
    expect(homeMoments(unticked).map(({ moment }) => moment.id)).toEqual(unticked.slice(0, 5).map((moment) => moment.id));
    expect(homeMoments([])).toEqual([]);
  });
});

describe("PUT /api/gallery", () => {
  let dataDir: string;

  beforeAll(async () => {
    dataDir = await mkdtemp(path.join(tmpdir(), "outlanders-gallery-"));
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

  const put = (body: unknown, origin = "http://localhost") =>
    new Request("http://localhost/api/gallery", {
      method: "PUT",
      body: JSON.stringify(body),
      headers: { "content-type": "application/json", host: "localhost", origin },
    });

  it("refuses without a session, and from another site", async () => {
    const { PUT } = await import("@/app/api/gallery/route");
    jar.clear();
    expect((await PUT(put({ moments: [] }))).status).toBe(401);
    jar.set(SESSION_COOKIE, createToken(SECRET, Date.now()));
    expect((await PUT(put({ moments: [] }, "https://evil.example"))).status).toBe(403);
  });

  it("400 with the form's field names", async () => {
    const { PUT } = await import("@/app/api/gallery/route");
    const response = await PUT(put({ moments: [{ ...seedMoments[0]!, image: "" }] }));
    expect(response.status).toBe(400);
    expect((await response.json()).fieldErrors).toHaveProperty(["moments.0.image"]);
  });

  it("uploads: only a WebP (or JPEG) under 200 KB with a real image signature is stored, then served", async () => {
    const { POST } = await import("@/app/api/media/route");
    const { GET } = await import("@/app/media/[name]/route");
    const upload = (file: File) => {
      const body = new FormData();
      body.set("file", file);
      return POST(new Request("http://localhost/api/media", { method: "POST", body, headers: { host: "localhost", origin: "http://localhost" } }));
    };
    const webp = new File([readFileSync("assets/photos/summit-morning-miranjani.webp")], "s.webp", { type: "image/webp" });

    const stored = await upload(webp);
    expect(stored.status).toBe(201);
    const { src } = (await stored.json()) as { src: string };
    expect(src).toMatch(/^\/media\/[0-9a-f-]{36}\.webp$/);
    const name = src.split("/").pop()!;
    const served = await GET(new Request(`http://localhost${src}`), { params: Promise.resolve({ name }) });
    expect(served.headers.get("content-type")).toBe("image/webp");

    expect((await upload(new File([readFileSync("design/photos/gallery-hero@2x.jpg")], "big.jpg", { type: "image/jpeg" }))).status).toBe(400);
    expect((await upload(new File([readFileSync("design/photos/basecamp-rakaposhi@2x.jpg")], "x.png", { type: "image/png" }))).status).toBe(400);
    expect((await upload(new File([new Uint8Array(1000)], "fake.webp", { type: "image/webp" }))).status).toBe(400);
  });

  it("saves the order, and an empty gallery stays empty", async () => {
    const { PUT } = await import("@/app/api/gallery/route");
    const { readGallery } = await import("@/lib/server/gallery");
    const reversed = [...seedMoments].reverse();
    expect((await PUT(put({ moments: reversed }))).status).toBe(200);
    expect(revalidated).toContain("gallery");
    expect((await readGallery()).map((moment) => moment.id)).toEqual(reversed.map((moment) => moment.id));
    expect((await PUT(put({ moments: [] }))).status).toBe(200);
    expect(await readGallery()).toEqual([]);
  });
});
