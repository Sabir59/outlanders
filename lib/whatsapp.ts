import { formatRupees } from "@/lib/format";

/**
 * WhatsApp checkout (brief §6): pure builders for the pre-filled message and the wa.me link.
 * The single-item layout follows the design's message template (S01 Product, implementation note):
 *
 *   Hi Outlanders! I'd like to order:
 *   — Outlanders Club Tee (Clothing)
 *   — Colour: Slate Green · Size: M · Qty: 1
 *   — Price: Rs 2,800
 *
 *   Sent from <product page URL>
 */

export type OrderOption = { label: string; value: string };

export type OrderLine = {
  name: string;
  category: string;
  options: OrderOption[];
  quantity: number;
  unitPrice: number;
  url: string;
};

export type JoinRequest = {
  title: string;
  kindLabel?: string;
  when: string;
  places: number;
  /** Per person; absent = price on request. */
  unitPrice?: number;
  url: string;
};

const GREETING = "Hi Outlanders!";

export function priceLine(unitPrice: number, quantity: number) {
  return quantity > 1
    ? `${formatRupees(unitPrice)} × ${quantity} = ${formatRupees(unitPrice * quantity)}`
    : formatRupees(unitPrice);
}

function optionsLine(options: OrderOption[], quantity: number, quantityLabel: string) {
  return [...options.map((option) => `${option.label}: ${option.value}`), `${quantityLabel}: ${quantity}`].join(" · ");
}

export function orderTotal(lines: Pick<OrderLine, "unitPrice" | "quantity">[]) {
  return lines.reduce((total, line) => total + line.unitPrice * line.quantity, 0);
}

/** One product (the product page) or several (the bag). `sentFrom` is the page the order was sent from. */
export function buildOrderMessage(lines: OrderLine[], sentFrom: string) {
  if (lines.length === 0) throw new Error("An order needs at least one line");

  if (lines.length === 1) {
    const [line] = lines;
    return [
      `${GREETING} I'd like to order:`,
      `— ${line.name} (${line.category})`,
      `— ${optionsLine(line.options, line.quantity, "Qty")}`,
      `— Price: ${priceLine(line.unitPrice, line.quantity)}`,
      "",
      `Sent from ${line.url}`,
    ].join("\n");
  }

  const blocks = lines.map((line, index) =>
    [
      `${index + 1}. ${line.name} (${line.category})`,
      `— ${optionsLine(line.options, line.quantity, "Qty")}`,
      `— Price: ${priceLine(line.unitPrice, line.quantity)}`,
      `— ${line.url}`,
    ].join("\n"),
  );
  return [`${GREETING} I'd like to order:`, "", blocks.join("\n\n"), "", `Total: ${formatRupees(orderTotal(lines))}`, "", `Sent from ${sentFrom}`].join(
    "\n",
  );
}

/** Joining a hike, trip or trek: same voice and layout as an order. */
export function buildJoinMessage(request: JoinRequest) {
  return [
    `${GREETING} I'd like to join:`,
    request.kindLabel ? `— ${request.title} (${request.kindLabel})` : `— ${request.title}`,
    ...(request.when ? [`— ${request.when}`] : []),
    `— Places: ${request.places}`,
    `— Price: ${request.unitPrice === undefined ? "please let me know" : priceLine(request.unitPrice, request.places)}`,
    "",
    `Sent from ${request.url}`,
  ].join("\n");
}

/** Digits only, international format without "+" (wa.me's rule). Returns null when the number can't be used. */
export function normaliseWhatsAppNumber(raw: string | undefined) {
  const digits = (raw ?? "").replace(/\D/g, "");
  return digits.length >= 8 && digits.length <= 15 ? digits : null;
}

/** The real link: opens the app on phones and WhatsApp Web on desktop. Null when no usable number is configured. */
export function whatsAppLink(number: string | undefined, message: string) {
  const digits = normaliseWhatsAppNumber(number);
  return digits ? `https://wa.me/${digits}?text=${encodeURIComponent(message)}` : null;
}

/** Absolute URL for a site path, for the "Sent from" line. */
export function siteUrl(base: string, path: string) {
  return `${base.replace(/\/$/, "")}${path}`;
}
