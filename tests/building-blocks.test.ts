import { describe, expect, it } from "vitest";
import { isImageRef, resolveImage } from "@/features/page-builder/blocks/media";
import { cssColor, isDarkColor, styleProps } from "@/features/page-builder/blocks/style";
import { pageDataSchema } from "@/features/page-builder/schemas/page-data.schema";

const section = (content: unknown[], props: Record<string, unknown> = {}) => ({ type: "Section", props: { id: "s", content, ...props } });
const parse = (content: unknown[]) => pageDataSchema.safeParse({ content });

describe("building blocks schema", () => {
  it("fills defaults into nested blocks, however deep", () => {
    const columns = { type: "Columns", props: { id: "c", column1: [{ type: "Heading", props: { id: "h" } }] } };
    const parsed = pageDataSchema.parse({ content: [section([columns])] });
    const heading = (parsed.content[0].props as { content: { props: { column1: { props: Record<string, unknown> }[] } }[] }).content[0].props.column1[0];
    expect(heading.props.level).toBe("h2");
    expect(heading.props.text).toBeTruthy();
  });

  it("keeps Sections and ready-made sections out of nested slots", () => {
    expect(parse([section([section([])])]).success).toBe(false);
    expect(parse([section([{ type: "Hero", props: { id: "hero" } }])]).success).toBe(false);
  });

  it("refuses unsafe rich text", () => {
    for (const text of ['<p onclick="x()">hi</p>', "<script>x()</script>", '<a href="javascript:x()">hi</a>', "<iframe></iframe>"]) {
      expect(parse([{ type: "Text", props: { id: "t", text } }]).success, text).toBe(false);
    }
    expect(parse([{ type: "Text", props: { id: "t", text: '<p>A <strong>bold</strong> <a href="/hikes">link</a></p>' } }]).success).toBe(true);
  });

  it("allows site paths, anchors, https, mailto and tel links only", () => {
    for (const href of ["/hikes", "#join", "https://wa.me/923001234567", "mailto:club@example.com", "tel:+923001234567"]) {
      expect(parse([{ type: "Button", props: { id: "b", href } }]).success, href).toBe(true);
    }
    for (const href of ["javascript:alert(1)", "http://insecure.example", "//evil.example", "data:text/html,x"]) {
      expect(parse([{ type: "Button", props: { id: "b", href } }]).success, href).toBe(false);
    }
  });

  it("allows one H1 per page", () => {
    expect(parse([{ type: "Heading", props: { id: "h", level: "h1" } }]).success).toBe(true);
    const twice = parse([{ type: "Hero", props: { id: "hero" } }, section([{ type: "Heading", props: { id: "h", level: "h1" } }])]);
    expect(twice.success).toBe(false);
    expect(twice.error?.issues[0].message).toContain("only one H1");
  });

  it("accepts colour tokens and hex only", () => {
    expect(parse([section([], { background: "forest" })]).success).toBe(true);
    expect(parse([section([], { background: "#1e3a2d" })]).success).toBe(true);
    expect(parse([section([], { background: "red; position:fixed" })]).success).toBe(false);
  });
});

describe("image references", () => {
  it("knows library photos and uploads, nothing else", () => {
    expect(isImageRef("photo:baltoro")).toBe(true);
    expect(isImageRef("/media/0b7c2a4e-1f3d-4c5b-9a8e-7d6c5b4a3f21.jpg")).toBe(true);
    expect(isImageRef("photo:nope")).toBe(false);
    expect(isImageRef("/media/../package.json")).toBe(false);
    expect(isImageRef("https://example.com/x.jpg")).toBe(false);
    expect(resolveImage("")).toBeNull();
  });
});

describe("style props", () => {
  it("turns tokens into variables and picks light text on dark backgrounds", () => {
    expect(cssColor("forest")).toBe("var(--forest)");
    expect(isDarkColor("forest")).toBe(true);
    expect(isDarkColor("background")).toBe(false);
    const { style } = styleProps({ background: "night" });
    expect(style.backgroundColor).toBe("var(--night)");
    expect(style.color).toBeTruthy();
  });
});
