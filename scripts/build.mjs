// Builds js/bundle.js: the app's scripts and the Supabase library in one file, so a phone makes one
// request instead of 21 on every visit (the service worker fetches fresh each time there's signal).
// The Supabase library comes from node_modules at the exact version in package.json, not a CDN, so an
// outside release or outage can't change or break the app.
// Your own code stays readable, with a "// ==== js/file.js ====" line before each file, so an error
// report's bundle.js line number can be traced back to the right file. Only the library is minified.
//
// Run: node scripts/build.mjs   (scripts/bump-version.ps1 runs it for you before every release)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { transformSync } from "esbuild";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
export const SUPABASE = "node_modules/@supabase/supabase-js/dist/umd/supabase.js";

// Load order matters: errors.js first so it catches everything, then the library, then the app.
export const APP_FILES = [
  "js/errors.js",
  SUPABASE,
  "js/core.js",
  "js/offline.js",
  "js/data.js",
  "js/views.js",
  "js/finance.js",
  "js/features.js",
  "js/count.js",
  "js/product.js",
  "js/locations.js",
  "js/team.js",
  "js/push.js",
  "js/square.js",
  "js/monthend.js",
  "js/orders.js",
  "js/onboard.js",
  "js/demo.js",
  "js/help.js",
  "js/events.js",
  "js/auth.js",
];

export function buildBundle() {
  const version = JSON.parse(
    fs.readFileSync(path.join(root, "node_modules/@supabase/supabase-js/package.json"), "utf8"),
  ).version;
  const parts = APP_FILES.map((f) => {
    const src = fs.readFileSync(path.join(root, f), "utf8").replace(/\r\n/g, "\n");
    const code =
      f === SUPABASE ? transformSync(src, { minify: true, legalComments: "inline" }).code : src;
    const name = f === SUPABASE ? "supabase-js " + version : f;
    return "// ==== " + name + " ====\n" + code;
  });
  return "// Built by scripts/build.mjs. Edit the files in js/, not this one.\n" + parts.join("\n;\n") + "\n";
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const out = buildBundle();
  fs.writeFileSync(path.join(root, "js/bundle.js"), out);
  console.log("js/bundle.js written: " + Math.round(out.length / 1024) + " KB from " + APP_FILES.length + " files");
}
