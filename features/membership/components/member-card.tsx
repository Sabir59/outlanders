import { QrCode } from "lucide-react";

/**
 * The sample member card from H01 (428×270, forest, 14 px radius). Sample details as drawn; the QR is a lucide
 * stand-in for the check-in code, shown as an illustration only.
 */
export function MemberCard() {
  return (
    <figure className="flex flex-col gap-3">
      <div
        role="img"
        aria-label="Sample member card: Ayesha Khan, weekly hiker, member number OL-0427, valid until October 2027, blood group B+, with a check-in code"
        className="flex aspect-[428/270] w-full max-w-107 flex-col justify-between rounded-[0.875rem] bg-forest p-5 text-forest-foreground md:p-6"
      >
        <div className="flex items-start justify-between">
          <div className="flex flex-col gap-0.5">
            <span className="text-wordmark-sm">OUTLANDERS</span>
            <span className="text-overline-sm text-on-dark-muted">Hiking &amp; Trekking Club</span>
          </div>
          <span className="text-overline-sm text-highlight">Weekly hiker</span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="flex size-12 items-center justify-center rounded-full bg-accent text-label-md text-accent-foreground">AK</span>
            <span className="flex flex-col">
              <span className="text-title-xs">Ayesha Khan</span>
              <span className="text-caption text-on-dark-muted">Member since Oct 2026</span>
            </span>
          </div>
          <span className="rounded-sm bg-card p-1 text-card-foreground">
            <QrCode aria-hidden="true" className="size-12" strokeWidth={1.5} />
          </span>
        </div>
        <dl className="flex gap-8">
          {[
            ["Member no.", "OL-0427"],
            ["Valid until", "Oct 2027"],
            ["Blood group", "B+"],
          ].map(([term, value]) => (
            <div key={term} className="flex flex-col gap-0.5">
              <dt className="text-overline-sm text-on-dark-muted">{term}</dt>
              <dd className="text-label-sm">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
      <figcaption className="text-caption text-muted-foreground">Your card carries your member number, blood group and check-in code.</figcaption>
    </figure>
  );
}
