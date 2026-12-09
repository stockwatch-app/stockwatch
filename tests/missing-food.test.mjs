// "Missing food": counts short of what should be on the shelf after recorded deliveries, sales, prep use
// and waste (actual vs theoretical). Shown on Decisions and as part of Today's biggest leak.
import { test } from "node:test";
import assert from "node:assert/strict";
import { loadApp, loadSample, show, plain } from "./helpers.mjs";

const app = await loadApp();
const w = app.w;
const DAY = 864e5;

test("missing food nets counts up against counts down, ranks by dollars, and gives a hint", () => {
  const now = Date.UTC(2026, 11, 8);
  const at = (d) => new Date(now - d * DAY).toISOString();
  const P = [
    { id: "a", name: "Chicken breast", unit: "lb" },
    { id: "b", name: "Bagel", unit: "each" },
    { id: "c", name: "Napkins", unit: "pack" },
  ];
  const MING = [{ product_id: "a" }];
  const M = [
    { type: "sold", product_id: "b", qty: 50, revenue: 1000, created_at: at(5) },
    { type: "adjusted", reason: "Count down", product_id: "a", qty: 14, value: 62, created_at: at(3) },
    { type: "adjusted", reason: "Count up", product_id: "a", qty: 2, value: 8, created_at: at(2) },
    { type: "adjusted", reason: "Count down", product_id: "b", qty: 6, value: 9, created_at: at(4) },
    { type: "adjusted", reason: "Count down", product_id: "c", qty: 1, value: 3, created_at: at(4) },
    { type: "adjusted", reason: "Count up", product_id: "c", qty: 1, value: 3, created_at: at(1) },
    { type: "adjusted", reason: "Count down", product_id: "a", qty: 99, value: 999, created_at: at(40) }, // too old
    { type: "adjusted", reason: "Price fix", product_id: "a", qty: 5, value: 50, created_at: at(1) }, // not a count
  ];
  const r = plain(w.FIN.missingFood(M, P, MING, now));
  assert.equal(r.counted, true);
  assert.equal(r.recorded, true);
  assert.deepEqual(
    r.items.map((x) => [x.name, x.qty, x.value]),
    [
      ["Chicken breast", 12, 54],
      ["Bagel", 6, 9],
    ],
    "napkins net to zero and drop out",
  );
  assert.match(r.items[0].hint, /portion sizes/);
  assert.match(r.items[1].hint, /rung up/);
  assert.equal(r.total, 63);
  assert.equal(r.pctOfSales, 6.3);
});

test("no counts, or counts without recorded sales, are explained rather than shown as a loss", () => {
  const now = Date.now();
  const none = plain(w.FIN.missingFood([], [], [], now));
  assert.equal(none.counted, false);
  assert.equal(none.items.length, 0);
  const noSales = plain(
    w.FIN.missingFood(
      [{ type: "adjusted", reason: "Count down", product_id: "a", qty: 1, value: 5, created_at: new Date(now - DAY).toISOString() }],
      [{ id: "a", name: "Milk", unit: "gal" }],
      [],
      now,
    ),
  );
  assert.equal(noSales.recorded, false);
  assert.equal(noSales.pctOfSales, null);
});

function withCounts() {
  loadSample(app);
  w.eval('ROLE = "owner"');
  const now = Date.now();
  const p = w.P[0];
  w.M.push(
    { type: "adjusted", reason: "Count down", product_id: p.id, product_name: p.name, qty: 9, value: 500, created_at: new Date(now - 2 * DAY).toISOString() },
  );
  return p;
}

test("Decisions shows Missing food first, with a takeaway, a hint and an Open button", () => {
  const p = withCounts();
  w.itab = "charts";
  const v = show(app, "insights");
  const c = v.querySelector(".card");
  assert.equal(c.querySelector("h3").textContent, "Missing food");
  assert.match(c.querySelector(".takeaway").textContent, /\$\d[\d,]*\.\d\d of food went missing in 30 days/);
  assert.equal(c.querySelector('button[data-a="prod"]').dataset.id, String(p.id));
  assert.ok(c.querySelector(".mrow .mut"));
});

test("Today's biggest leak counts missing food together with waste", () => {
  const p = withCounts();
  const leak = show(app, "today").querySelector("#moneycard .mleak");
  assert.ok(leak);
  assert.match(leak.textContent, new RegExp(p.name));
  assert.match(leak.textContent, /\$500\.00 missing in counts/);
});
