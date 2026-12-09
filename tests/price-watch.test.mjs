// Price watch on Suppliers: rises vs ~90 days ago and cheaper recent suppliers, ranked by monthly dollars.
import { test } from "node:test";
import assert from "node:assert/strict";
import { loadApp, loadSample, show, plain } from "./helpers.mjs";

const app = await loadApp();
const w = app.w;
const D = 864e5;
const NOW = Date.parse("2026-12-01T12:00:00Z");
const at = (days) => new Date(NOW - days * D).toISOString();
const rec = (pid, days, qty, value, sup) => ({ product_id: pid, type: "received", qty, value, reason: sup, created_at: at(days) });
const used = (pid, days, qty) => ({ product_id: pid, type: "used", qty, value: 0, created_at: at(days) });
const watch = (P, M) => plain(w.FIN.priceWatch(P, M, NOW));

test("a rise is measured against about 90 days ago and priced by monthly usage", () => {
  const P = [{ id: "a", name: "Beef", unit: "lb" }];
  const M = [rec("a", 120, 10, 50, "Sysco"), rec("a", 95, 10, 50, "Sysco"), rec("a", 40, 10, 55, "Sysco"), rec("a", 3, 10, 60, "Sysco"), used("a", 10, 40)];
  const r = watch(P, M);
  assert.equal(r.rises.length, 1);
  assert.equal(r.rises[0].from, 5);
  assert.equal(r.rises[0].to, 6);
  assert.equal(r.rises[0].pct, 20);
  assert.equal(r.rises[0].monthly, 40); // $1/lb more x 40 lb used
});

test("small changes and stale-only histories are not flagged", () => {
  const P = [{ id: "a", name: "Rice", unit: "lb" }, { id: "b", name: "Old", unit: "lb" }];
  const M = [rec("a", 100, 10, 20, "Sysco"), rec("a", 2, 10, 20.6, "Sysco"), rec("b", 300, 1, 1, "X"), rec("b", 200, 1, 2, "X")];
  assert.equal(watch(P, M).rises.length, 0);
});

test("cheaper elsewhere uses each supplier's latest price from the last 90 days", () => {
  const P = [{ id: "a", name: "Salmon", unit: "lb" }];
  const M = [
    rec("a", 80, 10, 80, "Metro"), // Metro was cheaper...
    rec("a", 30, 10, 95, "Metro"), // ...but its latest price is not
    rec("a", 2, 10, 100, "Sysco"),
    rec("a", 200, 10, 50, "Cheapo"), // too old to count
    used("a", 5, 20),
  ];
  const r = watch(P, M);
  assert.equal(r.switches.length, 1);
  assert.equal(r.switches[0].supplier, "Metro");
  assert.equal(r.switches[0].price, 9.5);
  assert.equal(r.switches[0].monthly, 10); // 0.50 x 20 lb
  M.push(rec("a", 1, 10, 96, "Sysco")); // now Metro is only 1% cheaper
  assert.equal(watch(P, M).switches.length, 0);
});

test("results are ranked by monthly dollars, and the basket needs 3 products", () => {
  const P = ["a", "b", "c"].map((id) => ({ id, name: id.toUpperCase(), unit: "lb" }));
  const M = [];
  for (const [id, old, now, use] of [["a", 10, 12, 5], ["b", 2, 3, 100], ["c", 4, 4, 10]]) {
    M.push(rec(id, 100, 1, old, "S"), rec(id, 1, 1, now, "S"), used(id, 3, use));
  }
  const r = watch(P, M);
  assert.deepEqual(r.rises.map((x) => x.name), ["B", "A"]); // $100 a month beats $10
  assert.equal(r.basket.products, 3);
  assert.equal(r.basket.monthly, 110);
  assert.equal(watch(P.slice(0, 2), M).basket, null);
});

test("Suppliers shows Price watch with a takeaway and no old alert section", () => {
  loadSample(app);
  w.eval('ROLE = "owner"');
  const v = show(app, "suppliers");
  const c = v.querySelector("#pwatch");
  assert.ok(c, "Price watch card");
  assert.ok(![...v.querySelectorAll("h3")].some((h) => h.textContent === "Price alerts"));
  assert.ok(c.textContent.length > 20);
});
