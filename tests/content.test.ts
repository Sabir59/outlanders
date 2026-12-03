import { describe, expect, it } from "vitest";
import { seedActivities as activities, datedActivities, upcomingActivities } from "@/content/activities";
import { clubDate } from "@/lib/today";
import { homeMoments, resolveMoments, seedMoments } from "@/content/moments";
import { seedProducts as products } from "@/content/products";
import { footerColumns, primaryNav } from "@/content/site";
import { dateParts, daysBetween, formatDay, formatRange, formatRupees } from "@/lib/format";

const unique = (values: string[]) => new Set(values).size === values.length;

describe("content", () => {
  it("has unique slugs and ids", () => {
    expect(unique(activities.map((item) => item.slug))).toBe(true);
    expect(unique(products.map((item) => item.slug))).toBe(true);
    expect(unique(seedMoments.map((item) => item.id))).toBe(true);
  });

  it("gives every activity either a date or a season", () => {
    for (const activity of activities) expect(Boolean(activity.date || activity.season), activity.slug).toBe(true);
  });

  it("keeps dated activities in date order", () => {
    const dates = datedActivities(activities).map((activity) => activity.date!);
    expect(dates).toEqual([...dates].sort());
  });

  it("gives every product an image, a price and valid options", () => {
    for (const product of products) {
      expect(product.images.length, product.slug).toBeGreaterThan(0);
      expect(product.price, product.slug).toBeGreaterThan(0);
      if (product.colours) expect(unique(product.colours.map((colour) => colour.name)), product.slug).toBe(true);
      for (const colour of product.colours ?? []) {
        if (colour.image) expect(product.images.map((image) => image.label), `${product.slug}: ${colour.name}`).toContain(colour.image);
      }
    }
  });

  it("resolves every seed photo and fills the home gallery's five cells", () => {
    expect(resolveMoments(seedMoments)).toHaveLength(seedMoments.length);
    expect(homeMoments(seedMoments).map((cell) => cell.height)).toEqual([620, 280, 460, 360, 300]);
  });

  it("links only to routes the site has", () => {
    const routes = ["/", "/hikes", "/store", "/help", "/gallery", "/bag"];
    const links = [...primaryNav, ...footerColumns.flatMap((column) => column.links)].map((link) => link.href.split(/[?#]/)[0]);
    for (const href of links) expect(routes, href).toContain(href);
  });
});

describe("upcomingActivities", () => {
  // Placeholder calendar: Wed 2 Dec … Thu 17–Sun 20 Dec 2026.
  it("drops past activities and keeps a trek that is still running", () => {
    expect(upcomingActivities(activities, "2026-12-06").map((a) => a.date)).toEqual(["2026-12-06", "2026-12-09", "2026-12-12", "2026-12-17"]);
    expect(upcomingActivities(activities, "2026-12-19").map((a) => a.date)).toEqual(["2026-12-17"]);
  });

  it("limits this week to Monday–Sunday and this weekend to Saturday–Sunday", () => {
    // Tue 1 Dec 2026
    expect(upcomingActivities(activities, "2026-12-01", "this-week").map((a) => a.date)).toEqual(["2026-12-02", "2026-12-05", "2026-12-06"]);
    expect(upcomingActivities(activities, "2026-12-01", "this-weekend").map((a) => a.date)).toEqual(["2026-12-05", "2026-12-06"]);
    // Sunday 6 Dec: the weekend is today only
    expect(upcomingActivities(activities, "2026-12-06", "this-weekend").map((a) => a.date)).toEqual(["2026-12-06"]);
  });

  it("filters by kind and adds seasonal trips to treks", () => {
    expect(upcomingActivities(activities, "2026-12-01", "training").every((a) => a.kind === "training")).toBe(true);
    expect(upcomingActivities(activities, "2026-12-01", "treks").map((a) => a.slug)).toEqual([
      "fairy-meadows-beyal-camp-2026-12-17",
      "rakaposhi-basecamp-2027",
      "k2-basecamp-concordia-2027",
    ]);
  });

  it("reads today in Pakistan time", () => {
    // 20:00 UTC on 1 Dec is already 2 Dec in Islamabad (UTC+5).
    expect(clubDate(new Date("2026-12-01T20:00:00Z"))).toBe("2026-12-02");
  });
});

describe("format", () => {
  it("formats rupees like the design", () => {
    expect(formatRupees(2800)).toBe("Rs 2,800");
    expect(formatRupees(42000)).toBe("Rs 42,000");
    expect(formatRupees(500)).toBe("Rs 500");
  });

  it("splits and formats dates without time-zone drift", () => {
    expect(dateParts("2026-10-07")).toEqual({ weekday: "Wed", day: 7, month: "Oct", year: 2026 });
    expect(formatDay("2026-10-10")).toBe("Sat 10 Oct");
    expect(formatDay("2026-10-10", true)).toBe("Sat 10 Oct 2026");
    expect(formatDay("2026-09-01")).toBe("Tue 1 Sep");
  });

  it("formats ranges", () => {
    expect(formatRange("2026-10-22", "2026-10-25")).toBe("22–25 Oct");
    expect(formatRange("2026-10-30", "2026-11-02")).toBe("30 Oct – 2 Nov");
  });

  it("counts days", () => {
    expect(daysBetween("2026-10-07", "2026-10-10")).toBe(3);
    expect(daysBetween("2026-10-10", "2026-10-07")).toBe(-3);
  });
});
