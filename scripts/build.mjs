import * as esbuild from "esbuild";
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const distDir = resolve("dist");
mkdirSync(distDir, { recursive: true });

await esbuild.build({
  entryPoints: ["frontend/main.jsx"],
  bundle: true,
  outfile: resolve(distDir, "app.js"),
  format: "esm",
  jsx: "automatic",
  minify: process.env.NODE_ENV === "production",
  sourcemap: process.env.NODE_ENV !== "production",
});

writeFileSync(
  resolve(distDir, "index.html"),
  `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>NoticeNest</title>
</head>
<body>
  <div id="root"></div>
  <script type="module" src="/app.js"></script>
</body>
</html>
`,
  "utf8",
);

console.log("Built frontend to dist/");
