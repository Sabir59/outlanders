import { readMedia } from "@/lib/server/media";

/** GET /media/<name> — a photo uploaded in the page editor. Names are random and never reused, so it caches for good. */
export async function GET(_request: Request, { params }: RouteContext<"/media/[name]">) {
  const file = await readMedia((await params).name);
  if (!file) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(file.bytes), {
    headers: {
      "Content-Type": file.contentType,
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
