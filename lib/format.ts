/** Pure display formatters in the design's style ("Rs 2,800", "Wed 7 Oct"). Dates are ISO yyyy-mm-dd, read as calendar days. */

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] as const;

export function formatRupees(amount: number) {
  return `Rs ${Math.round(amount).toLocaleString("en-US")}`;
}

/** Splits an ISO date into the parts the date column draws: weekday, day number, month. */
export function dateParts(iso: string) {
  const [year, month, day] = iso.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return { weekday: WEEKDAYS[date.getUTCDay()], day, month: MONTHS[month - 1], year };
}

/** "Wed 7 Oct", or "Wed 7 Oct 2026" with the year. */
export function formatDay(iso: string, withYear = false) {
  const { weekday, day, month, year } = dateParts(iso);
  return `${weekday} ${day} ${month}${withYear ? ` ${year}` : ""}`;
}

/** "22–25 Oct" for a range in one month, "30 Oct – 2 Nov" across months. */
export function formatRange(startIso: string, endIso: string) {
  const start = dateParts(startIso);
  const end = dateParts(endIso);
  return start.month === end.month ? `${start.day}–${end.day} ${end.month}` : `${start.day} ${start.month} – ${end.day} ${end.month}`;
}

/** Whole days from one ISO date to another (negative when `to` is earlier). */
export function daysBetween(fromIso: string, toIso: string) {
  const toUtc = (iso: string) => {
    const [y, m, d] = iso.split("-").map(Number);
    return Date.UTC(y, m - 1, d);
  };
  return Math.round((toUtc(toIso) - toUtc(fromIso)) / 86_400_000);
}
