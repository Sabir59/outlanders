/** The club is in Islamabad: "today" for the calendar is the Pakistan date, whatever the server's time zone. */
export const CLUB_TIME_ZONE = "Asia/Karachi";

/** ISO yyyy-mm-dd for `now` in the club's time zone. Pure: pass the instant in. */
export function clubDate(now: Date) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: CLUB_TIME_ZONE, year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}
