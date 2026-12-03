import { connection, NextResponse } from "next/server";

/** GET /api/health — liveness for the container HEALTHCHECK and the reverse proxy. Rendered per request, never prebuilt. */
export async function GET() {
  await connection();
  return NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
}
