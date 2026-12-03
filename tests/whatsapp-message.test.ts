import { describe, expect, it } from "vitest";
import {
  buildJoinMessage,
  buildOrderMessage,
  normaliseWhatsAppNumber,
  orderTotal,
  whatsAppLink,
  type OrderLine,
} from "@/lib/whatsapp";

const tee: OrderLine = {
  name: "Outlanders Club Tee",
  category: "Clothing",
  options: [
    { label: "Colour", value: "Slate Green" },
    { label: "Size", value: "M" },
  ],
  quantity: 1,
  unitPrice: 2800,
  url: "https://outlanders.club/store/outlanders-club-tee",
};

const bottle: OrderLine = {
  name: "Outlanders Trail Bottle",
  category: "Bags & bottles",
  options: [{ label: "Colour", value: "Stone" }],
  quantity: 2,
  unitPrice: 3200,
  url: "https://outlanders.club/store/outlanders-trail-bottle",
};

describe("buildOrderMessage", () => {
  it("matches the design's message template for one item", () => {
    expect(buildOrderMessage([tee], tee.url)).toBe(
      [
        "Hi Outlanders! I'd like to order:",
        "— Outlanders Club Tee (Clothing)",
        "— Colour: Slate Green · Size: M · Qty: 1",
        "— Price: Rs 2,800",
        "",
        "Sent from https://outlanders.club/store/outlanders-club-tee",
      ].join("\n"),
    );
  });

  it("shows unit and total price when the quantity is above one", () => {
    expect(buildOrderMessage([{ ...tee, quantity: 3 }], tee.url)).toContain("— Price: Rs 2,800 × 3 = Rs 8,400");
  });

  it("numbers several lines, links each product and adds the total", () => {
    const message = buildOrderMessage([tee, bottle], "https://outlanders.club/bag");
    expect(message).toContain("1. Outlanders Club Tee (Clothing)");
    expect(message).toContain("2. Outlanders Trail Bottle (Bags & bottles)");
    expect(message).toContain("— Colour: Stone · Qty: 2");
    expect(message).toContain("— https://outlanders.club/store/outlanders-trail-bottle");
    expect(message).toContain("Total: Rs 9,200");
    expect(message.endsWith("Sent from https://outlanders.club/bag")).toBe(true);
  });

  it("refuses an empty order", () => {
    expect(() => buildOrderMessage([], "x")).toThrow();
  });

  it("totals lines", () => {
    expect(orderTotal([tee, bottle])).toBe(9200);
  });
});

describe("buildJoinMessage", () => {
  it("lists the activity, date, places and price", () => {
    expect(
      buildJoinMessage({
        title: "Mushkpuri Top",
        kindLabel: "One-day trip",
        when: "Sat 10 Oct 2026 · Departs Islamabad 6:00 am",
        places: 2,
        unitPrice: 4500,
        url: "https://outlanders.club/hikes/mushkpuri-top-2026-10-10",
      }),
    ).toBe(
      [
        "Hi Outlanders! I'd like to join:",
        "— Mushkpuri Top (One-day trip)",
        "— Sat 10 Oct 2026 · Departs Islamabad 6:00 am",
        "— Places: 2",
        "— Price: Rs 4,500 × 2 = Rs 9,000",
        "",
        "Sent from https://outlanders.club/hikes/mushkpuri-top-2026-10-10",
      ].join("\n"),
    );
  });

  it("asks for the price when there isn't one", () => {
    expect(buildJoinMessage({ title: "K2 Basecamp & Concordia", kindLabel: "Expedition", when: "June 2027", places: 1, url: "u" })).toContain(
      "— Price: please let me know",
    );
  });
});

describe("whatsAppLink", () => {
  it("normalises the number to digits", () => {
    expect(normaliseWhatsAppNumber("+92 300 123-4567")).toBe("923001234567");
    expect(normaliseWhatsAppNumber("")).toBeNull();
    expect(normaliseWhatsAppNumber(undefined)).toBeNull();
    expect(normaliseWhatsAppNumber("123")).toBeNull();
  });

  it("returns null without a usable number, so the UI can say so instead of opening a broken link", () => {
    expect(whatsAppLink(undefined, "hi")).toBeNull();
  });

  it("builds a wa.me link whose text survives encoding: new lines, dashes, ×, &, #, ? and emoji", () => {
    const message = buildOrderMessage([{ ...tee, name: "Tee & Cap #1? 50% off 🏔️", quantity: 2 }], tee.url);
    const link = whatsAppLink("923001234567", message)!;
    expect(link.startsWith("https://wa.me/923001234567?text=")).toBe(true);
    const encoded = link.slice("https://wa.me/923001234567?text=".length);
    // Nothing that would end the query or break the URL survives unencoded.
    expect(encoded).not.toMatch(/[\s#&?]/);
    expect(decodeURIComponent(encoded)).toBe(message);
    expect(new URL(link).searchParams.get("text")).toBe(message);
  });

  it("keeps long messages intact", () => {
    const lines = Array.from({ length: 25 }, (_, index) => ({ ...bottle, name: `Item ${index + 1} — ${"x".repeat(60)}` }));
    const message = buildOrderMessage(lines, "https://outlanders.club/bag");
    expect(new URL(whatsAppLink("923001234567", message)!).searchParams.get("text")).toBe(message);
  });
});
