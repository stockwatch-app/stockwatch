// The page loads one built file with a pinned Supabase library, and that file is never stale.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { root } from "./helpers.mjs";
import { buildBundle, APP_FILES } from "../scripts/build.mjs";

test("js/bundle.js matches the source files (run scripts/bump-version.ps1 or node scripts/build.mjs)", () => {
  const built = fs.readFileSync(path.join(root, "js/bundle.js"), "utf8").replace(/\r\n/g, "\n");
  assert.ok(built === buildBundle(), "js/bundle.js is out of date: rebuild it before releasing");
});

test("index.html loads only the bundle: no CDN, no separate app scripts", () => {
  const page = fs.readFileSync(path.join(root, "index.html"), "utf8");
  const srcs = [...page.matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(srcs.length, 1, "one script file, got " + srcs.join(", "));
  assert.match(srcs[0], /^js\/bundle\.js\?v=[\w-]+$/);
  assert.doesNotMatch(page, /cdn\.jsdelivr|unpkg/);
});

test("every app file is in the bundle, errors.js first, and Supabase is pinned exactly", () => {
  const bundle = fs.readFileSync(path.join(root, "js/bundle.js"), "utf8");
  const order = [...bundle.matchAll(/^\/\/ ==== (.+) ====$/gm)].map((m) => m[1]);
  assert.equal(order.length, APP_FILES.length);
  assert.equal(order[0], "js/errors.js");
  assert.match(order[1], /^supabase-js \d+\.\d+\.\d+$/);
  const pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
  assert.match(pkg.devDependencies["@supabase/supabase-js"], /^\d+\.\d+\.\d+$/, "exact version, no ^ or ~");
  const onDisk = fs.readdirSync(path.join(root, "js")).filter((f) => f.endsWith(".js") && f !== "bundle.js");
  for (const f of onDisk) assert.ok(APP_FILES.includes("js/" + f), "js/" + f + " is missing from the build list");
});

test("no two app files define the same top-level function (the later one would silently win)", () => {
  const seen = {};
  const dupes = [];
  for (const f of APP_FILES.filter((x) => x.startsWith("js/"))) {
    const src = fs.readFileSync(path.join(root, f), "utf8");
    for (const m of src.matchAll(/^(?:async\s+)?function\s+([\w$]+)\s*\(/gm)) {
      if (seen[m[1]] && seen[m[1]] !== f) dupes.push(m[1] + " in " + seen[m[1]] + " and " + f);
      else seen[m[1]] = f;
    }
  }
  assert.deepEqual(dupes, []);
});
