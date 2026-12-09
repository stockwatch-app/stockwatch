// Forecast-based ordering: day-of-week pattern, safety stock from how much use swings, and reorders
// that order more before a rush.
import { test } from "node:test";
import assert from "node:assert/strict";
import { loadApp, loadSample, plain } from "./helpers.mjs";

const app = await loadApp();
const w = app.w;
const D = 864e5;
// Noon on a local Thursday, so "today" is fixed.
const THU = (() => {
  const d = new Date(2026, 10, 26, 12); // Thu 26 Nov 2026
  return d.getTime();
})();
// n days of history ending yesterday; use(dow) = how much was used that weekday.
function history(n, use, now = THU, pid = "x") {
  const out = [];
  for (let i = 1; i <= n; i++) {
    const t = new Date(now - i * D);
    out.push({ product_id: pid, type: "used", qty: use(t.getDay()), value: 0, created_at: t.toISOString() });
  }
  return out;
}
const rush = (d) => (d === 5 || d === 6 ? 20 : d === 0 ? 5 : 10); // Fri & Sat busy, Sun quiet

test("a steady product forecasts flat with only the minimum buffer", () => {
  const fc = plain(w.FIN.forecast(history(42, () => 10), THU));
  assert.equal(fc.level, 10);
  assert.ok(fc.factors.every((f) => Math.abs(f - 1) < 1e-9));
  assert.equal(fc.sigma, 0);
  assert.deepEqual(fc.busy, []);
  assert.equal(w.FIN.safety(fc, 2), 10, "never under 1 day of use");
  assert.equal(w.FIN.daysLeft(fc, 25), 2.5);
});

test("a Friday and Saturday rush is learned and named", () => {
  const fc = plain(w.FIN.forecast(history(42, rush), THU));
  const [sun, , , , , fri, sat] = fc.factors;
  assert.ok(fri > 1.4 && sat > 1.4, "busy days up");
  assert.ok(sun < 0.7, "quiet day down");
  assert.deepEqual(fc.busy.sort(), ["Fri", "Sat"]);
  // Next 3 days from Thursday (Thu, Fri, Sat) need more than a flat 3 days would.
  assert.ok(w.FIN.fsum(fc, 3) > fc.level * 3 * 1.2);
});

test("with under 3 weeks of history there's no pattern yet", () => {
  const fc = plain(w.FIN.forecast(history(14, rush), THU));
  assert.ok(fc.factors.every((f) => f === 1));
  assert.deepEqual(fc.busy, []);
});

test("random swings raise safety stock, up to a cap", () => {
  let k = 0;
  const swingy = plain(w.FIN.forecast(history(42, () => (k++ % 2 ? 2 : 18)), THU));
  assert.ok(swingy.sigma > 5);
  const s = w.FIN.safety(swingy, 2);
  assert.ok(s > swingy.level && s <= swingy.level * 3);
});

test("reorders order more before a rush than the flat average did", () => {
  loadSample(app);
  w.eval('SU = [{ id: "s1", name: "FreshCo", lead_days: 2 }]');
  w.eval('P = [{ id: "x", name: "Fries", unit: "lb", supplier_id: "s1", min_qty: 0 }]; B = [{ product_id: "x", qty: 30, cost: 1 }]');
  const realNow = Date.now;
  w.Date.now = () => THU;
  try {
    w.eval("M = " + JSON.stringify(history(42, rush, THU)));
    const r = plain(w.recs()).find((x) => x.p.id === "x");
    assert.ok(r, "30 lb on hand before Fri/Sat at ~50 lb over the next 3 days: order");
    const flat = Math.ceil((w.weekly(w.P[0]) / 7) * (2 + 7) - 30);
    assert.ok(r.q >= flat, "covers the rush: " + r.q + " vs flat " + flat);
    assert.deepEqual(r.busy.sort(), ["Fri", "Sat"]);
  } finally {
    w.Date.now = realNow;
  }
});
