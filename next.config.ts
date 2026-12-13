import type { NextConfig } from "next";
import { buildSync } from "esbuild";
import { mkdirSync, writeFileSync } from "node:fs";

// Deliver the page, styles, controls and animation together. Only the original
// font binaries need their own URLs so the browser can cache them across visits.
const { outputFiles } = buildSync({
  entryPoints: ["app/globals.css", "lib/playback.ts"],
  bundle: true,
  minify: true,
  write: false,
  outdir: "public/portfolio-assets",
  publicPath: "/portfolio-assets",
  loader: { ".woff2": "file" },
  target: ["es2020", "safari15"],
});
mkdirSync("public/portfolio-assets", { recursive: true });
for (const file of outputFiles) {
  if (file.path.endsWith(".woff2")) writeFileSync(file.path, file.contents);
}
const nextConfig: NextConfig = {
  compiler: {
    defineServer: {
      __PORTFOLIO_CSS__: outputFiles.find(file => file.path.endsWith(".css"))!.text,
      __PORTFOLIO_SCRIPT__: outputFiles.find(file => file.path.endsWith(".js"))!.text,
    },
  },
  async headers() {
    return [{
      source: "/portfolio-assets/:file*",
      headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
    }];
  },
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
