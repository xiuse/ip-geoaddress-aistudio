import path from "path";
import { fileURLToPath } from "url";
import type { NextConfig } from "next";
import { PHASE_DEVELOPMENT_SERVER } from "next/constants";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default function nextConfig(phase: string): NextConfig {
  return {
    output: "standalone",
    distDir: phase === PHASE_DEVELOPMENT_SERVER ? ".next-dev" : ".next",
    webpack: (config, { isServer, webpack }) => {
      if (!isServer) {
        config.plugins.push(
          new webpack.NormalModuleReplacementPlugin(
            /^node:crypto$/,
            path.resolve(__dirname, "lib/crypto-shim.ts")
          )
        );
      }
      return config;
    },
  };
}
