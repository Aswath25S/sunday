import { mkdir, copyFile } from "node:fs/promises";

const root = new URL("../", import.meta.url);
await mkdir(new URL("public/maplibre/", root), { recursive: true });
for (const file of ["maplibre-gl.mjs", "maplibre-gl-shared.mjs", "maplibre-gl-worker.mjs"]) {
  await copyFile(new URL(`node_modules/maplibre-gl/dist/${file}`, root), new URL(`public/maplibre/${file}`, root));
}
await copyFile(new URL("node_modules/maplibre-gl/LICENSE.txt", root), new URL("public/maplibre/LICENSE.txt", root));
