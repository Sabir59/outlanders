import { readFileSync } from "node:fs";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { membershipSchema, photoProblem } from "@/features/membership/schemas/membership.schema";
import { emailSignupSchema } from "@/features/updates/schemas/email-signup.schema";
import { ageOn, parseDayMonthYear } from "@/lib/validation";

vi.mock("server-only", () => ({}));

const TODAY = "2026-11-25";
const photo = (type = "image/jpeg", size = 200_000) => new File([new Uint8Array(size)], "me.jpg", { type });
/** What the form really sends: a small WebP (the browser shrinks the picked photo first). */
const sentPhoto = () => new File([readFileSync("assets/photos/basecamp-rakaposhi.webp")], "me.webp", { type: "image/webp" });

const validApplication = {
  fullName: "Ayesha Khan",
  dateOfBirth: "14 / 03 / 1996",
  mobile: "0300-1234567",
  email: "Ayesha@Example.com ",
  bloodGroup: "B+",
  photo: photo(),
  joinedTwoHikes: true,
  agreesToRules: true,
  website: "",
};

describe("shared field rules", () => {
  it("parses DD / MM / YYYY and rejects impossible dates", () => {
    expect(parseDayMonthYear("14 / 03 / 1996")).toBe("1996-03-14");
    expect(parseDayMonthYear("1/2/2000")).toBe("2000-02-01");
    expect(parseDayMonthYear("31 / 02 / 2000")).toBeNull();
    expect(parseDayMonthYear("2000-02-01")).toBeNull();
  });

  it("counts whole years", () => {
    expect(ageOn("2008-11-25", TODAY)).toBe(18);
    expect(ageOn("2008-11-26", TODAY)).toBe(17);
  });
});

describe("membership schema", () => {
  const schema = membershipSchema(TODAY);

  it("accepts a complete application and normalises it", () => {
    const result = schema.parse(validApplication);
    expect(result).toMatchObject({ dateOfBirth: "1996-03-14", mobile: "+923001234567", email: "ayesha@example.com" });
  });

  it.each([
    ["+92 300 1234567", "+923001234567"],
    ["3001234567", "+923001234567"],
    ["0092 321 7654321", "+923217654321"],
  ])("accepts mobile %s", (mobile, normalised) => {
    expect(schema.parse({ ...validApplication, mobile }).mobile).toBe(normalised);
  });

  it("rejects under-18s, landlines, missing confirmations and a missing photo", () => {
    const result = schema.safeParse({
      ...validApplication,
      dateOfBirth: "26/11/2008",
      mobile: "051 1234567",
      joinedTwoHikes: false,
      agreesToRules: false,
      bloodGroup: "",
      photo: null,
    });
    expect(result.success).toBe(false);
    const fields = new Set(result.error?.issues.map((issue) => issue.path[0]));
    expect(fields).toEqual(new Set(["dateOfBirth", "mobile", "joinedTwoHikes", "agreesToRules", "bloodGroup", "photo"]));
  });

  it("checks the photo type and size", () => {
    expect(photoProblem(photo("image/gif"))).toMatch(/JPG, PNG or WebP/);
    expect(photoProblem({ type: "image/png", size: 30 * 1024 * 1024 + 1 })).toMatch(/30 MB/);
    expect(photoProblem({ type: "image/jpeg", size: 12 * 1024 * 1024 })).toBeNull();
    expect(photoProblem(photo("image/webp"))).toBeNull();
  });
});

describe("email signup schema", () => {
  it("lower-cases the email and requires a known list", () => {
    expect(emailSignupSchema.parse({ email: " Me@Mail.PK ", list: "weekly-schedule" })).toEqual({
      email: "me@mail.pk",
      list: "weekly-schedule",
      website: "",
    });
    expect(emailSignupSchema.safeParse({ email: "me@mail.pk", list: "everything" }).success).toBe(false);
    expect(emailSignupSchema.safeParse({ email: "not-an-email", list: "healthy-range" }).success).toBe(false);
  });
});

describe("route handlers", () => {
  let dataDir: string;

  beforeAll(async () => {
    dataDir = await mkdtemp(path.join(tmpdir(), "outlanders-"));
    vi.stubEnv("DATA_DIR", dataDir);
  });

  afterAll(async () => {
    vi.unstubAllEnvs();
    await rm(dataDir, { recursive: true, force: true });
  });

  const multipart = (values: Record<string, string | File>, ip: string) => {
    const body = new FormData();
    for (const [key, value] of Object.entries(values)) body.set(key, value);
    return new Request("http://localhost/api/membership", { method: "POST", body, headers: { "x-forwarded-for": ip } });
  };

  it("membership: 400 with field errors, then 200 and a stored record", async () => {
    const { POST } = await import("@/app/api/membership/route");
    const text = { ...validApplication, photo: sentPhoto(), joinedTwoHikes: "true", agreesToRules: "true" } as Record<string, string | File>;

    const bad = await POST(multipart({ ...text, email: "nope" }, "10.0.0.1"));
    expect(bad.status).toBe(400);
    expect((await bad.json()).fieldErrors).toHaveProperty("email");

    // Only the small photo the form makes is stored: a big or fake file is refused.
    const big = await POST(multipart({ ...text, photo: photo("image/jpeg", 300_000) }, "10.0.0.5"));
    expect((await big.json()).fieldErrors).toHaveProperty("photo");
    const fake = await POST(multipart({ ...text, photo: photo("image/webp", 1000) }, "10.0.0.5"));
    expect((await fake.json()).fieldErrors).toHaveProperty("photo");

    const good = await POST(multipart(text, "10.0.0.1"));
    expect(good.status).toBe(200);
    expect((await good.json()).ok).toBe(true);

    const stored = (await readFile(path.join(dataDir, "membership-applications.jsonl"), "utf8")).trim().split("\n");
    expect(stored).toHaveLength(1);
    expect(JSON.parse(stored[0])).toMatchObject({ fullName: "Ayesha Khan", mobile: "+923001234567", bloodGroup: "B+" });
    expect(JSON.parse(stored[0]).photoFile).toMatch(/.webp$/);
  });

  it("membership: a filled honeypot looks like success but stores nothing", async () => {
    const { POST } = await import("@/app/api/membership/route");
    const text = { ...validApplication, joinedTwoHikes: "true", agreesToRules: "true", website: "spam.example" } as Record<string, string | File>;
    const response = await POST(multipart(text, "10.0.0.2"));
    expect(response.status).toBe(200);
    const stored = (await readFile(path.join(dataDir, "membership-applications.jsonl"), "utf8")).trim().split("\n");
    expect(stored).toHaveLength(1);
  });

  it("membership: rate-limits a busy connection", async () => {
    const { POST } = await import("@/app/api/membership/route");
    const statuses: number[] = [];
    for (let i = 0; i < 6; i++) statuses.push((await POST(multipart({ email: "x" }, "10.0.0.3"))).status);
    expect(statuses.slice(0, 5).every((status) => status === 400)).toBe(true);
    expect(statuses[5]).toBe(429);
  });

  it("updates: 400 on a bad email, then subscribes once per list", async () => {
    const { POST } = await import("@/app/api/updates/route");
    const request = (body: unknown) =>
      new Request("http://localhost/api/updates", {
        method: "POST",
        body: JSON.stringify(body),
        headers: { "content-type": "application/json", "x-forwarded-for": "10.0.0.4" },
      });

    expect((await POST(request({ email: "nope", list: "weekly-schedule" }))).status).toBe(400);
    expect(await (await POST(request({ email: "me@mail.pk", list: "weekly-schedule" }))).json()).toEqual({ ok: true, alreadySubscribed: false });
    expect(await (await POST(request({ email: "ME@mail.pk", list: "weekly-schedule" }))).json()).toEqual({ ok: true, alreadySubscribed: true });
    expect(await (await POST(request({ email: "me@mail.pk", list: "healthy-range" }))).json()).toEqual({ ok: true, alreadySubscribed: false });
  });
});
