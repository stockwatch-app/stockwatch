// Smart price fix: for dishes over the target food cost, the smallest change that brings them back,
// tried in order of how little guests notice (cheaper supplier, small trim, then price).
import { test } from "node:test";
import assert from "node:assert/strict";
import { loadApp, loadSample, show, plain } from "./helpers.mjs";

const app = await loadApp();
const w = app.w;
const fix = (dish, t = 0.3) => plain(w.FIN.priceFix(dish, t));

test("a dish at or under target needs no fix", () => {
  assert.equal(fix({ name: "Toast", price: 10, ingredients: [{ name: "Bread", unit: "each", qty: 1, unitCost: 3 }] }), null);
  assert.equal(fix({ name: "Free", price: 0, ingredients: [{ name: "X", unit: "lb", qty: 1, unitCost: 3 }] }), null);
});

test("price rise rounds up to the next 25 cents and reaches the target", () => {
  // cost 4.00 on a 12.00 price = 33.3%; target 30% needs 13.33 -> 13.50
  const r = fix({
    name: "Burger",
    price: 12,
    sold30: 100,
    ingredients: [
      { name: "Beef", unit: "lb", qty: 0.5, unitCost: 6 }, // 3.00 (trim of 0.40 needed is 13%: allowed)
      { name: "Bun", unit: "each", qty: 1, unitCost: 1 },
    ],
  });
  assert.equal(r.foodCost, 33.3);
  assert.equal(r.monthly, 40); // (4.00 - 3.60) x 100
  const price = r.options.find((o) => o.kind === "price");
  assert.equal(price.to, 13.5);
  assert.ok(4 / price.to <= 0.3);
  assert.equal(r.best.kind, "portion", "a small trim beats a price rise");
  assert.equal(r.best.to, 0.43); // 0.5 - 0.40/6 = 0.4333 -> rounded down to stay under target
  assert.ok((r.best.to * 6 + 1) / 12 <= 0.3);
});

test("a cheaper supplier comes first when it closes the gap", () => {
  const r = fix({
    name: "Grilled cheese",
    price: 8,
    sold30: 50,
    ingredients: [
      { name: "Cheddar", unit: "lb", qty: 0.25, unitCost: 8, cheaper: { supplier: "Metro", unitCost: 6 } }, // saves 0.50
      { name: "Bread", unit: "each", qty: 2, unitCost: 0.4 },
    ],
  });
  // cost 2.80 vs target 2.40: need 0.40; Metro saves 0.50
  assert.equal(r.best.kind, "supplier");
  assert.equal(r.best.supplier, "Metro");
  assert.equal(r.best.fixes, true);
  assert.equal(r.best.monthly, 25);
});

test("no trim over 15%: a big gap falls back to the price", () => {
  const r = fix({ name: "Steak", price: 20, ingredients: [{ name: "Ribeye", unit: "lb", qty: 0.75, unitCost: 16 }] });
  // cost 12 on 20 = 60%; trimming to 30% would cut half the steak
  assert.ok(!r.options.some((o) => o.kind === "portion"));
  assert.equal(r.best.kind, "price");
  assert.equal(r.best.to, 40);
});

test("Menu & prices shows the card with a takeaway, top fixes first, and the target", () => {
  loadSample(app);
  w.eval('ROLE = "owner"');
  w.eval("ALERTS = false");
  w.itab = "menu";
  w.localStorage.setItem("sw_fct_" + w.biz.id, "10"); // a strict target so sample dishes need fixes
  const c = show(app, "insights").querySelector("#pricefix");
  assert.ok(c);
  assert.match(c.querySelector(".takeaway").textContent, /over your 10% target/);
  const rows = c.querySelectorAll(":scope > .pfix");
  assert.ok(rows.length >= 1 && rows.length <= 3, "at most 3 shown up front");
  assert.ok(rows[0].querySelector('button[data-a="dedit"]'));
  assert.equal(c.querySelector("#fct").value, "10");
  w.localStorage.removeItem("sw_fct_" + w.biz.id);
});

test("saving the target without the SQL keeps it on this device", async () => {
  loadSample(app);
  w.eval('ROLE = "owner"; ALERTS = false');
  await w.saveTarget("28");
  assert.equal(w.localStorage.getItem("sw_fct_" + w.biz.id), "28");
  assert.equal(Math.round(w.fcTarget() * 100), 28);
  await w.saveTarget("200");
  assert.equal(w.localStorage.getItem("sw_fct_" + w.biz.id), "28", "out-of-range target is refused");
  w.localStorage.removeItem("sw_fct_" + w.biz.id);
});
