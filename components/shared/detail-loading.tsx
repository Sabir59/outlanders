/** The brief stand-in for a hike or product page that wasn't prebuilt (added in /admin since the last build). */
export function DetailLoading() {
  return (
    <p role="status" className="min-h-dvh px-5 py-20 text-body-md text-muted-foreground md:px-10 xl:px-20">
      Loading…
    </p>
  );
}
