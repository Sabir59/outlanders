import Image from "next/image";
import Link from "next/link";
import type { Moment } from "@/content/moments";
import { photoProps } from "@/content/products";
import { cn } from "@/lib/utils";

/** Index + rule + rust category, as drawn above every gallery cell. */
export function CellLabel({ index, label }: { index: number; label: React.ReactNode }) {
  return (
    <p className="flex items-center gap-2.5 text-overline-sm">
      <span className="text-subtle-foreground">{String(index).padStart(2, "0")}</span>
      <span aria-hidden="true" className="h-3 w-px bg-border" />
      <span className="text-primary">{label}</span>
    </p>
  );
}

type MomentCellProps = {
  moment: Moment;
  index: number;
  height?: number;
  /** Home cells link into the gallery; gallery cells open the lightbox. */
  href?: string;
  onOpen?: () => void;
  sizes?: string;
};

/** A gallery cell: label, then the photo with its caption on a gradient scrim (wraps instead of overflowing, unlike the drawing). No caption, no scrim. */
export function MomentCell({ moment, index, height = moment.height, href, onOpen, sizes = "(min-width: 1024px) 30vw, (min-width: 768px) 45vw, 100vw" }: MomentCellProps) {
  const body = (
    <>
      <Image
        src={moment.photo.src}
        alt={moment.photo.alt}
        fill
        {...photoProps(moment.photo.src)}
        sizes={sizes}
        className="object-cover transition-transform duration-500 group-hover/cell:scale-[1.03] motion-reduce:transition-none"
      />
      {moment.caption ? (
        <>
          <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-2/5 bg-linear-to-b from-transparent to-night/80" />
          <span className="absolute inset-x-0 bottom-0 p-4 text-start text-title-xs text-night-foreground md:p-5">{moment.caption}</span>
        </>
      ) : null}
    </>
  );
  const frameClass = cn("group/cell relative block w-full overflow-hidden bg-muted");
  const style = { aspectRatio: `411 / ${height}` };

  return (
    <figure className="flex break-inside-avoid flex-col gap-3 pb-8">
      <CellLabel index={index} label={moment.categoryLabel} />
      {href ? (
        <Link href={href} className={frameClass} style={style}>
          {body}
        </Link>
      ) : (
        <button type="button" onClick={onOpen} className={cn(frameClass, "cursor-zoom-in")} style={style} aria-haspopup="dialog">
          {body}
          <span className="sr-only">Open larger</span>
        </button>
      )}
    </figure>
  );
}
