// Charts follow the perception rules: lengths on one baseline instead of donuts, a takeaway line under
// each title, a money axis that includes $0 with dates, solid lines, legends in text colors, and shares
// that stay true when small groups fold into "Other".
import { test } from "node:test";
import assert from "node:assert/strict";
import { loadApp, loadSample, show, plain } from "./helpers.mjs";

const app = await loadApp();
const w = app.w;

function chartsTab() {
  loadSample(app);
  w.eval('ROLE = "owner"');
  w.itab = "charts";
  return show(app, "insights");
}
const cardOf = (v, title) =>
  [...v.querySelectorAll(".card")].find((c) => c.querySelector("h3")?.textContent === title);

test("no donuts: part-to-whole charts are ranked bars with true shares", () => {
  const v = chartsTab();
  assert.equal(v.querySelectorAll("circle[stroke-dasharray]").length, 0, "no donut rings");
  const waste = cardOf(v, "Waste by category");
  const pcts = [...waste.querySelectorAll(".hb .num.mut")].map((x) => parseInt(x.textContent, 10));
  assert.ok(pcts.length > 0);
  for (let i = 1; i < pcts.length; i++) assert.ok(pcts[i - 1] >= pcts[i], "largest first");
  const sum = pcts.reduce((a, b) => a + b, 0);
  assert.ok(sum >= 98 && sum <= 102, "shares add up to about 100%, got " + sum);
});

test("every chart with data has a one-line takeaway", () => {
  const v = chartsTab();
  for (const t of ["Where your sales dollars go", "Sales and profit trend", "Waste by category", "Making the most money"]) {
    const c = cardOf(v, t);
    assert.ok(c, t + " card exists");
    const msg = c.querySelector(".takeaway");
    assert.ok(msg && msg.textContent.length > 10, t + " has a takeaway");
  }
  assert.match(cardOf(v, "Where your sales dollars go").querySelector(".takeaway").textContent, /You keep -?\d+¢ of every sales dollar/);
});

test("sales trend: one money axis from $0, dates, solid lines, legend in text color", () => {
  const v = chartsTab();
  const c = cardOf(v, "Sales and profit trend");
  const svg = c.querySelector("svg");
  const labels = [...svg.querySelectorAll("text")].map((t) => t.textContent);
  assert.ok(labels.includes("$0"), "the axis shows $0, got " + labels.join(" | "));
  assert.ok(labels.some((x) => /^[A-Z][a-z]{2} \d{1,2}$/.test(x)), "dates are printed");
  assert.equal(svg.querySelectorAll("[stroke-dasharray]").length, 0, "no dashed lines");
  assert.ok(svg.querySelectorAll("rect title").length > 0, "each day has a hover value");
  const legend = c.querySelector(".legend");
  assert.ok(legend);
  for (const s of legend.querySelectorAll("span")) assert.equal(s.getAttribute("style"), null, "legend text is not series-colored");
});

test("groups past six fold into Other so shares of the total stay true", () => {
  const list = [];
  "abcdefgh".split("").forEach((k, i) => list.push({ k, value: 10 + i }));
  const g = plain(w.group(list, (m) => m.k));
  assert.equal(g.length, 6);
  assert.equal(g[5][0], "Other");
  assert.equal(g.reduce((a, x) => a + x[1], 0), list.reduce((a, m) => a + m.value, 0));
});

test("the hero savings number uses proportional figures", () => {
  loadSample(app);
  w.eval('ROLE = "owner"');
  const big = show(app, "today").querySelector("#moneycard .mbig");
  if (big) assert.ok(!big.classList.contains("num"));
});
