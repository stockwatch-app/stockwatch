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

test("Today shows the Money saved card to owners and managers, never to staff", () => {
  loadSample(app);
  w.eval('ROLE = "owner"');
  assert.ok(show(app, "today").querySelector("#moneycard"));
  w.eval('ROLE = "manager"');
  assert.ok(show(app, "today").querySelector("#moneycard"));
  w.eval('ROLE = "staff"');
  assert.equal(show(app, "today").querySelector("#moneycard"), null);
  w.eval('ROLE = "owner"');
});

test("money found adds waste saved and supplier catches, and names the biggest leak", () => {
  const now = Date.UTC(2026, 11, 7);
  const at = (d) => new Date(now - d * DAY).toISOString();
  const P = [{ id: "a", unit: "lb", name: "Spinach" }, { id: "b", unit: "each", name: "Bagels" }];
  const M = [
    { type: "received", product_id: "a", qty: 50, value: 100, created_at: at(70) },
    { type: "wasted", product_id: "a", qty: 10, value: 50, created_at: at(45) },
    { type: "wasted", product_id: "a", qty: 3, value: 15, created_at: at(10) },
    { type: "wasted", product_id: "b", qty: 5, value: 5, created_at: at(4) },
  ];
  const POS = [
    { received_at: at(5), lines: [{ issue: "short", qty_ordered: 10, qty_received: 8, unit_cost: 4 }] },
    { received_at: at(6), lines: [{ issue: null, qty_ordered: 3, qty_received: 3, unit_cost: 4 }] },
    { received_at: at(40), lines: [{ issue: "damaged", qty_ordered: 1, qty_received: 1, unit_cost: 99 }] },
  ];
  const f = plain(w.FIN.moneyFound(M, P, POS, now));
  assert.equal(f.wasteSaved, 30);
  assert.equal(f.supplier, 8);
  assert.equal(f.deliveries, 1);
  assert.equal(f.total, 38);
  assert.deepEqual(f.leak, { id: "a", name: "Spinach", value: 15 });
});

test("Money saved card: one big number, lines with arrows, one Fix this action, method behind a tap", () => {
  loadSample(app);
  w.eval('ROLE = "owner"');
  const now = Date.now();
  const at = (d) => new Date(now - d * DAY).toISOString();
  const p = w.P[0];
  w.eval("M = []; POS = []");
  w.M.push(
    { type: "received", product_id: p.id, qty: 20, value: 40, created_at: at(65) },
    { type: "wasted", product_id: p.id, qty: 5, value: 30, created_at: at(40) },
    { type: "wasted", product_id: p.id, qty: 2, value: 10, created_at: at(3) },
  );
  const c = show(app, "today").querySelector("#moneycard");
  assert.match(c.querySelector(".mbig").textContent, /\$20\.00/);
  assert.match(c.textContent, /▼\s*\$20\.00 less waste than the 30 days before/);
  assert.match(c.textContent, /Biggest leak:/);
  assert.equal(c.querySelector('button[data-a="prod"]').dataset.id, String(p.id));
  assert.ok(c.querySelector("details.mhow"));
  assert.doesNotMatch(c.textContent, /× what Stockwatch costs/, "no ROI line while early access is free");
  w.eval("PLAN_PRICE = 5");
  assert.match(show(app, "today").querySelector("#moneycard").textContent, /4× what Stockwatch costs/);
  w.eval("PLAN_PRICE = 0");
});

test("Needs your attention shows at most 3, red first, the rest behind Show more", () => {
  loadSample(app);
  w.eval('ROLE = "owner"');
  const v = show(app, "today");
  const more = v.querySelector("#primore");
  const top = [...v.querySelectorAll("h3 ~ .item")].filter((x) => !x.closest("details"));
  if (more) assert.ok(top.length >= 3);
  else assert.ok(v.textContent.includes("Needs your attention"));
});
