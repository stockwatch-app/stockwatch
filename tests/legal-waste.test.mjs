// Terms of Service and sign-up notice; the "Waste saved" card on Today.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadApp, loadSample, show, plain } from "./helpers.mjs";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const app = await loadApp();
const w = app.w;
const DAY = 864e5;

test("terms page exists and is linked from sign-in, the sign-up notice, Help and More", () => {
  const t = fs.readFileSync(path.join(root, "terms.html"), "utf8");
  assert.match(t, /not a food-safety system/i);
  assert.match(t, /not accounting, tax, legal or financial advice/i);
  assert.match(t, /AI can make mistakes/i);
  const auth = app.$("auth");
  assert.ok(auth.querySelector('a[href="terms.html"]'));
  assert.match(app.$("agree").textContent, /By creating an account, you agree/);
  assert.match(fs.readFileSync(path.join(root, "privacy.html"), "utf8"), /href="terms\.html"/);
  loadSample(app);
  assert.ok(show(app, "help").querySelector('a[href="terms.html"]'));
  assert.ok(show(app, "more").querySelector('a[href="terms.html"]'));
});

test("waste trend compares the last 30 days with the 30 before, weight only for weight units", () => {
  const now = Date.UTC(2026, 11, 7);
  const at = (d) => new Date(now - d * DAY).toISOString();
  const P = [
    { id: "a", unit: "lb" },
    { id: "b", unit: "oz" },
    { id: "c", unit: "each" },
  ];
  const M = [
    { type: "received", product_id: "a", qty: 50, value: 100, created_at: at(70) },
    { type: "wasted", product_id: "a", qty: 10, value: 30, created_at: at(45) },
    { type: "wasted", product_id: "c", qty: 5, value: 20, created_at: at(40) },
    { type: "wasted", product_id: "a", qty: 4, value: 12, created_at: at(10) },
    { type: "wasted", product_id: "b", qty: 16, value: 8, created_at: at(5) },
    { type: "sold", product_id: "a", qty: 99, value: 999, created_at: at(3) },
    { type: "wasted", product_id: "a", qty: 99, value: 999, created_at: at(90) }, // too old
  ];
  const r = plain(w.FIN.wasteTrend(M, P, now));
  assert.equal(r.ready, true);
  assert.deepEqual(r.prev, { value: 50, lb: 10 });
  assert.deepEqual(r.cur, { value: 20, lb: 5 });
  assert.equal(r.less, 30);
  assert.equal(r.lessLb, 5);
});

test("a new account isn't shown a saving before 30 days of history", () => {
  const now = Date.now();
  const M = [{ type: "wasted", product_id: "a", qty: 1, value: 5, created_at: new Date(now - 3 * DAY).toISOString() }];
  assert.equal(w.FIN.wasteTrend(M, [{ id: "a", unit: "lb" }], now).ready, false);
});

test("Today shows the waste card to owners and managers, never to staff", () => {
  loadSample(app);
  w.eval('ROLE = "owner"');
  assert.ok(show(app, "today").querySelector("#wastecard"));
  w.eval('ROLE = "manager"');
  assert.ok(show(app, "today").querySelector("#wastecard"));
  w.eval('ROLE = "staff"');
  assert.equal(show(app, "today").querySelector("#wastecard"), null);
  w.eval('ROLE = "owner"');
});
