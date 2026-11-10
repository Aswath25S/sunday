import type { NextConfig } from "next";
import path from "node:path";
const config: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  poweredByHeader: false,
  devIndicators: false,
  webpack(config) {
    config.resolve.alias["@duckdb/duckdb-wasm$"] = path.resolve(
      process.cwd(),
      "node_modules/@duckdb/duckdb-wasm/dist/duckdb-browser.mjs",
    );
    return config;
  },
};
export default config;
