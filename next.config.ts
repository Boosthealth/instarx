import type { NextConfig } from "next";

// Short launch slug -> public/ed/<file>.html. Ported as-is from
// instarx-ed-lp (PRO-847) and numbered in the order the client reviewed them;
// the React ED treatment v2 and v3 pages continue the sequence at
// app/(pages)/ed8 and app/(pages)/ed9. /ed1 (lander-a-quad) is not here: it
// redirects, see redirects() below. Like everything in public/, each file is
// also reachable at /ed/<file>.html, so its CTAs still point at the ED intake.
const ED_LANDERS: Record<string, string> = {
  "/ed2": "lander-b-prequiz",
  "/ed3": "lander-c-braverx",
  "/ed4": "instaready",
  "/ed5": "primed",
  "/ed6": "instaready-comparison",
  "/ed7": "instaready-listicle",
};

const nextConfig: NextConfig = {
  // gzip is on by default; the production host (CDN) adds brotli on top.
  compress: true,
  // /ed1 sent ED visitors into the GLP-1 intake (INS-748), so it now hands off
  // to the ED lander at ready.instarx.com instead of serving lander-a-quad.
  // Next passes the incoming query string (utm_*, fbclid, gclid) through to
  // the destination unchanged. Temporary (307) so browsers don't cache it for
  // good if /ed1 is ever brought back.
  async redirects() {
    return [
      {
        source: "/ed1",
        destination: "https://ready.instarx.com/",
        permanent: false,
      },
    ];
  },
  async rewrites() {
    return Object.entries(ED_LANDERS).map(([source, file]) => ({
      source,
      destination: `/ed/${file}.html`,
    }));
  },
  images: {
    // Prefer modern formats from the optimizer — AVIF first (smallest), WebP
    // fallback — for any image still passed through next/image.
    formats: ["image/avif", "image/webp"],
    // Default deviceSizes starts at 640, so a sub-640px `sizes` target (e.g.
    // the /glp2-v3 hero at 480px on desktop) always serves an oversized
    // srcset candidate. Add a breakpoint below the default range (384 is
    // already covered by the default imageSizes list).
    deviceSizes: [480, 640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    remotePatterns: [
      { protocol: "https", hostname: "img.youtube.com" },
      { protocol: "https", hostname: "vumbnail.com" },
    ],
  },
};

export default nextConfig;
