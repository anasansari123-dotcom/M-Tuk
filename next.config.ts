import path from "node:path";
import type { NextConfig } from "next";

// Every admin page renders per request with the signed-in admin's session, so Cache
// Components stays off: nothing here should ever land in a shared server cache.
const securityHeaders = [
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // camera=(self): the Become a partner page takes a live KYC photo. geolocation=(self): the
  // /book page can fill the pickup from GPS. Both stay blocked for other origins.
  { key: "Permissions-Policy", value: "camera=(self), microphone=(), geolocation=(self)" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  experimental: {
    serverActions: {
      bodySizeLimit: "20mb",
    },
  },
  turbopack: {
    // Keep Turbopack scoped to this standalone Next.js repository.
    root: path.join(__dirname),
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
};

export default nextConfig;
