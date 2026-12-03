import type { NextConfig } from "next";

// HSTS only takes effect over HTTPS; browsers ignore it on plain http (local dev).
const securityHeaders = [
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
];

const nextConfig: NextConfig = {
  // Playwright runs its own dev server next to yours; a separate folder keeps them apart.
  distDir: process.env.NEXT_DIST_DIR || ".next",
  output: "standalone",
  poweredByHeader: false,
  // Every photo is already a WebP ≤ 200 KB (assets/photos, and uploads are shrunk in the browser), so they're served
  // as they are: no resizing on the host, which keeps Vercel's free image-optimisation quota untouched.
  images: { unoptimized: true },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  // These pages became sections of Home (2026-12-02); old links and shared messages land on the section instead.
  async redirects() {
    return [
      { source: "/training", destination: "/#training", permanent: false },
      { source: "/membership", destination: "/#membership", permanent: false },
      { source: "/expeditions", destination: "/#expeditions", permanent: false },
      { source: "/about", destination: "/#the-club", permanent: false },
    ];
  },
};

export default nextConfig;
