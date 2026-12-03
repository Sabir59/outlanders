import Image from "next/image";
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import type { SlotComponent } from "@puckeditor/core";
import { ImageIcon } from "lucide-react";
import { ArrowLink } from "@/components/ui/arrow-link";
import { Button, ButtonArrow } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type {
  ButtonProps,
  CardProps,
  ColumnsProps,
  DividerProps,
  HeadingProps,
  ImageProps,
  LinkValue,
  SectionProps,
  SpacerProps,
  StackProps,
  TextProps,
} from "./definitions";
import { resolveImage } from "./media";
import { cssColor, styleProps, typeClass } from "./style";

/**
 * Render-only components for the building blocks, shared by the public page (server) and the editor canvas.
 * Text props arrive as strings on the site and as Puck's inline-edit nodes in the editor, so they are only rendered,
 * never measured or transformed. Slots arrive as components that render their children.
 */

type WithSlots<Props, Keys extends keyof Props> = Omit<Props, Keys> & { [Key in Keys]: SlotComponent };
type Editing = { editing?: boolean };

/** Blocks that may sit inside a container: everything but sections and the ready-made sections. */
export const NESTED_BLOCKS = ["Columns", "Stack", "Spacer", "Divider", "Heading", "Text", "Image", "Button", "Card", "Activity", "Product"];

const isInternal = (href: LinkValue) => href.startsWith("/") || href.startsWith("#");

function SmartLink({ href, newTab, className, children }: { href: LinkValue; newTab: boolean; className?: string; children: ReactNode }) {
  const external = newTab ? { target: "_blank", rel: "noopener noreferrer" } : {};
  const newTabNote = newTab ? <span className="sr-only"> (opens in a new tab)</span> : null;
  if (isInternal(href)) {
    return (
      <Link href={href} className={className} {...external}>
        {children}
        {newTabNote}
      </Link>
    );
  }
  return (
    <a href={href} className={className} {...external}>
      {children}
      {newTabNote}
    </a>
  );
}

const focusPosition = { center: "object-center", top: "object-top", bottom: "object-bottom" } as const;

function EmptyImage({ label }: { label: string }) {
  return (
    <div className="flex aspect-[3/2] w-full flex-col items-center justify-center gap-2 border border-dashed border-border bg-muted text-body-sm text-muted-foreground">
      <ImageIcon aria-hidden="true" className="size-6" />
      {label}
    </div>
  );
}

/** A photo at a fixed aspect ratio (cropped to fill) or at its own proportions. */
function Picture({
  image,
  alt,
  aspect,
  fit = "cover",
  focus = "center",
  sizes,
  style,
  className,
}: {
  image: string;
  alt: string;
  aspect: string;
  fit?: "cover" | "contain";
  focus?: keyof typeof focusPosition;
  sizes: string;
  style?: CSSProperties;
  className?: string;
}) {
  const resolved = resolveImage(image);
  if (!resolved) return null;
  // An empty alt field falls back to the library photo's own description; an upload with no alt is decoration.
  const altText = alt || resolved.alt;
  if (aspect === "auto") {
    return (
      <Image
        src={resolved.src}
        alt={altText}
        sizes={sizes}
        unoptimized={resolved.uploaded}
        width={resolved.uploaded ? 0 : undefined}
        height={resolved.uploaded ? 0 : undefined}
        className={cn("h-auto w-full", className)}
        style={style}
      />
    );
  }
  return (
    <div className={cn("relative w-full overflow-hidden", className)} style={{ aspectRatio: aspect, ...style }}>
      <Image
        src={resolved.src}
        alt={altText}
        fill
        sizes={sizes}
        unoptimized={resolved.uploaded}
        className={cn(fit === "cover" ? "object-cover" : "object-contain", focusPosition[focus])}
      />
    </div>
  );
}

const sectionWidths = {
  page: "max-w-page px-5 md:px-10 xl:px-20",
  medium: "max-w-[60rem] px-5 md:px-10",
  prose: "max-w-[44rem] px-5 md:px-10",
  full: "max-w-none",
} as const;

const contentAlignClasses = { left: "items-stretch text-start", center: "items-center text-center", right: "items-end text-end" } as const;

export function SectionBlock({ content: Content, width, contentAlign, backgroundImage, overlay, anchor, ...style }: WithSlots<SectionProps, "content">) {
  const hasImage = Boolean(resolveImage(backgroundImage));
  // A dark overlay means light text, unless the owner picked a text colour.
  const box = styleProps({ ...style, gap: undefined, textColor: style.textColor || (hasImage && overlay === "dark" ? "background" : "") });
  const inner = styleProps({ gap: style.gap });
  return (
    <section id={anchor || undefined} className={cn("relative isolate flex flex-col items-center overflow-hidden", box.className)} style={box.style}>
      {hasImage ? (
        <>
          <Picture image={backgroundImage} alt="" aspect="auto" sizes="100vw" className="absolute inset-0 -z-10 h-full object-cover" />
          {overlay !== "none" ? <div aria-hidden="true" className={cn("absolute inset-0 -z-10", overlay === "dark" ? "bg-night/60" : "bg-background/70")} /> : null}
        </>
      ) : null}
      <Content
        className={cn("flex w-full flex-col", sectionWidths[width], contentAlignClasses[contentAlign], inner.className)}
        style={inner.style}
        allow={NESTED_BLOCKS}
        minEmptyHeight={160}
      />
    </section>
  );
}

const gridTemplates = {
  2: { equal: "repeat(2,minmax(0,1fr))", "wide-left": "minmax(0,2fr) minmax(0,1fr)", "wide-right": "minmax(0,1fr) minmax(0,2fr)" },
  3: "repeat(3,minmax(0,1fr))",
  4: "repeat(4,minmax(0,1fr))",
} as const;

const verticalAlignClasses = { start: "items-start", center: "items-center", end: "items-end", stretch: "items-stretch" } as const;

export function ColumnsBlock({
  column1,
  column2,
  column3,
  column4,
  count,
  ratio,
  tablet,
  mobile,
  verticalAlign,
  gap,
  ...spacing
}: WithSlots<ColumnsProps, "column1" | "column2" | "column3" | "column4">) {
  const desktop = count === 2 ? gridTemplates[2][ratio] : gridTemplates[count];
  const tabletTemplate = tablet === "columns" ? desktop : tablet === "two" ? gridTemplates[2].equal : "minmax(0,1fr)";
  const mobileTemplate = mobile === "two" ? gridTemplates[2].equal : "minmax(0,1fr)";
  const box = styleProps({ ...spacing, gap });
  const columns = [column1, column2, column3, column4].slice(0, count);
  const columnGap = styleProps({ gap: { desktop: 16, tablet: 16, mobile: 16 } });
  return (
    <div
      className={cn("grid w-full grid-cols-(--cols-m) md:grid-cols-(--cols-t) lg:grid-cols-(--cols-d)", verticalAlignClasses[verticalAlign], box.className)}
      style={{ ...box.style, "--cols-m": mobileTemplate, "--cols-t": tabletTemplate, "--cols-d": desktop } as CSSProperties}
    >
      {columns.map((Column, index) => (
        <Column key={index} className={cn("flex min-w-0 flex-col", columnGap.className)} style={columnGap.style} allow={NESTED_BLOCKS} minEmptyHeight={96} />
      ))}
    </div>
  );
}

const justifyClasses = { start: "justify-start", center: "justify-center", end: "justify-end", between: "justify-between" } as const;
const itemsClasses = { start: "items-start", center: "items-center", end: "items-end", stretch: "items-stretch" } as const;

export function StackBlock({ content: Content, direction, mobileDirection, alignItems, justify, wrap, ...style }: WithSlots<StackProps, "content">) {
  const box = styleProps(style);
  return (
    <Content
      className={cn(
        "flex w-full min-w-0",
        // Blocks fill their row by default; side by side, each takes only the width it needs.
        direction === "vertical" ? "flex-col" : "flex-row [&>*]:w-auto",
        direction === "horizontal" && wrap && "flex-wrap",
        direction === "horizontal" && mobileDirection === "vertical" && "max-md:flex-col",
        itemsClasses[alignItems],
        justifyClasses[justify],
        box.className,
      )}
      style={box.style}
      allow={NESTED_BLOCKS}
      minEmptyHeight={64}
    />
  );
}

export function SpacerBlock({ height, visibility, editing }: SpacerProps & Editing) {
  const box = styleProps({ visibility });
  return (
    <div
      aria-hidden="true"
      className={cn("h-(--h-m) w-full md:h-(--h-t) lg:h-(--h-d)", editing && "bg-[repeating-linear-gradient(45deg,transparent_0_6px,var(--border)_6px_7px)]", box.className)}
      style={{ "--h-m": `${height.mobile}px`, "--h-t": `${height.tablet}px`, "--h-d": `${height.desktop}px` } as CSSProperties}
    />
  );
}

export function DividerBlock({ color, thickness, ...spacing }: DividerProps) {
  const box = styleProps(spacing);
  return <hr className={cn("w-full border-0", box.className)} style={{ ...box.style, height: thickness, backgroundColor: cssColor(color) ?? "var(--border)" }} />;
}

export function HeadingBlock({ text, level, size, ...style }: HeadingProps) {
  const Tag = level;
  const box = styleProps(style);
  return (
    <Tag className={cn("whitespace-pre-line text-balance", typeClass(size), box.className)} style={box.style}>
      {text}
    </Tag>
  );
}

/** Rich text from the editor: paragraphs, lists, links, emphasis. */
export function TextBlock({ text, size, ...style }: TextProps) {
  const box = styleProps(style);
  return (
    <div
      className={cn(
        "min-w-0 [&_a]:underline [&_a]:underline-offset-4 [&_blockquote]:border-s-2 [&_blockquote]:border-current/30 [&_blockquote]:ps-4 [&_li+li]:mbs-1 [&_ol]:list-decimal [&_ol]:ps-6 [&_p:empty]:min-h-[1lh] [&_strong]:font-semibold [&_ul]:list-disc [&_ul]:ps-6 [&>*+*]:mbs-4 [&_.rich-text>*+*]:mbs-4",
        typeClass(size),
        box.className,
      )}
      style={box.style}
    >
      {text}
    </div>
  );
}

export function ImageBlock({ image, alt, caption, aspect, fit, focus, radius, align, maxWidth, editing, ...spacing }: ImageProps & Editing) {
  const box = styleProps({ ...spacing, align, maxWidth });
  const resolved = resolveImage(image);
  if (!resolved) return editing ? <EmptyImage label="Choose a photo in the panel on the right" /> : null;
  return (
    <figure className={cn("flex w-full flex-col", box.className)} style={box.style}>
      <Picture
        image={image}
        alt={alt}
        aspect={aspect}
        fit={fit}
        focus={focus}
        sizes="(min-width: 1024px) 60vw, 100vw"
        style={{ borderRadius: radius ? `${radius}px` : undefined }}
        className="overflow-hidden"
      />
      {/* Placed straight on the page the image runs edge to edge; its caption keeps to the page gutter. */}
      {caption || editing ? (
        <figcaption className="mbs-3 w-full max-w-page self-center px-5 text-caption opacity-80 md:px-10 xl:px-20 [section_&]:px-0">{caption}</figcaption>
      ) : null}
    </figure>
  );
}

const buttonAlign = { left: "justify-start", center: "justify-center", right: "justify-end" } as const;

export function ButtonBlock({ label, href, newTab, variant, size, arrow, align, fullWidthOnMobile, ...spacing }: ButtonProps) {
  const box = styleProps(spacing);
  return (
    <div className={cn("flex w-full", buttonAlign[align], box.className)} style={box.style}>
      <Button asChild variant={variant} size={size} className={cn(fullWidthOnMobile && "max-md:w-full")}>
        <SmartLink href={href} newTab={newTab}>
          {label}
          {arrow ? <ButtonArrow /> : null}
        </SmartLink>
      </Button>
    </div>
  );
}

export function CardBlock({ image, alt, aspect, overline, title, headingLevel, text, linkLabel, href, editing, ...style }: CardProps & Editing) {
  const Title = headingLevel;
  const { marginTop, marginBottom, visibility, paddingX, paddingY, ...surface } = style;
  const outer = styleProps({ ...surface, marginTop, marginBottom, visibility });
  const inner = styleProps({ paddingX, paddingY });
  const hasImage = Boolean(resolveImage(image));
  return (
    <article className={cn("flex h-full w-full flex-col overflow-hidden", outer.className)} style={outer.style}>
      {hasImage ? <Picture image={image} alt={alt} aspect={aspect} sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw" /> : null}
      <div className={cn("flex flex-1 flex-col gap-3", inner.className)} style={inner.style}>
        {overline || editing ? <p className="text-overline opacity-80">{overline}</p> : null}
        <Title className="text-title-md">{title}</Title>
        {text || editing ? <p className="text-body-md opacity-90">{text}</p> : null}
        {href && (linkLabel || editing) ? (
          <div className="mbs-auto pt-2">
            {isInternal(href) ? (
              <ArrowLink href={href} className="text-current">
                {linkLabel}
              </ArrowLink>
            ) : (
              <SmartLink href={href} newTab={false} className="inline-flex min-h-11 items-center py-3 text-button underline-offset-4 hover:underline">
                {linkLabel}
              </SmartLink>
            )}
          </div>
        ) : null}
      </div>
    </article>
  );
}
