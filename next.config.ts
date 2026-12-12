import { readdirSync } from "node:fs";
import type { NextConfig } from "next";

const portraits = readdirSync("public/images/bladers")
  .filter(file => /^[a-z0-9-]+\.(jpg|jpeg|png|webp)$/i.test(file))
  .map(file => [file.split(".")[0].toLowerCase(), file]);

const nextConfig: NextConfig = {
  ...(process.env.STATIC_EXPORT === "1" ? { output: "export" as const } : {}),
  env: { BLADER_PORTRAITS: JSON.stringify(Object.fromEntries(portraits)) },
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
