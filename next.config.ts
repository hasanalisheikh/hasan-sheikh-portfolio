import type { NextConfig } from "next";
import { buildSync } from "esbuild";

// Include only the still opening frame in the HTML. It shares the animation's
// drawing code, so even a long wait for hydration never swaps out the scene.
const opening = buildSync({
  entryPoints: ["lib/opening.ts"],
  bundle: true,
  write: false,
  minify: true,
  target: "es2020",
}).outputFiles[0].text;

const nextConfig: NextConfig = {
  experimental: { inlineCss: true },
  compiler: { defineServer: { __PORTFOLIO_OPENING__: opening } },
  devIndicators: false,
  outputFileTracingRoot: process.cwd(),
  images: {
    formats: ["image/avif", "image/webp"],
    deviceSizes: [640, 828, 1080, 1280, 1920],
    imageSizes: [16, 32, 64, 96, 128, 256, 384],
    minimumCacheTTL: 31536000,
  },
};

export default nextConfig;
