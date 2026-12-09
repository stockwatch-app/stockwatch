// Prime cost (food + labor) on Month end: labor from Square timecards or typed in from payroll.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { transform } from "esbuild";
import { PGlite } from "@electric-sql/pglite";
import { root, loadApp, loadSample, show, tick, plain } from "./helpers.mjs";

// ---------- Square timecards -> labor per day ----------
const src = fs.readFileSync(path.join(root, "supabase/functions/square/index.ts"), "utf8");
const js = (await transform(src.match(/\/\/ --- square logic start ---([\s\S]*?)\/\/ --- square logic end ---/)[1], { loader: "ts", format: "esm" })).code;
const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "sw-labor-")), "square.mjs");
fs.writeFileSync(file, js);
const SQ = await import(pathToFileURL(file).href);
const card = (start, end, rate, extra = {}) => ({
  start_at: start,
  end_at: end,
  status: "CLOSED",
  wage: rate == null ? {} : { hourly_rate: { amount: rate * 100, currency: "USD" } },
  ...extra,
});

test("timecards become hours and pay per day; unpaid breaks come off; no-rate hours are counted apart", () => {
  const days = SQ.laborFromTimecards([
    card("2026-11-03T08:00:00-06:00", "2026-11-03T16:30:00-06:00", 16, {
      breaks: [
        { start_at: "2026-11-03T12:00:00-06:00", end_at: "2026-11-03T12:30:00-06:00", is_paid: false },
        { start_at: "2026-11-03T14:00:00-06:00", end_at: "2026-11-03T14:10:00-06:00", is_paid: true },
      ],
    }), // 8 h x $16
    card("2026-11-03T17:00:00-06:00", "2026-11-03T22:00:00-06:00", null), // 5 h, no rate
    card("2026-11-04T23:00:00-06:00", "2026-11-05T03:00:00-06:00", 15), // overnight: counts on the 4th
    card("2026-11-05T08:00:00-06:00", null, 20, { status: "OPEN" }), // still clocked in
  ]);
  assert.deepEqual(days, [
    { day: "2026-11-03", hours: 13, cost: 128, no_rate_hours: 5 },
    { day: "2026-11-04", hours: 4, cost: 60, no_rate_hours: 0 },
  ]);
});

test("Stockwatch asks Square only to read timecards", () => {
  const u = SQ.authorizeUrl("x", "production", "s");
  assert.match(u, /TIMECARDS_READ/);
  assert.doesNotMatch(u, /WRITE/);
});

// ---------- the calculation ----------
const app = await loadApp();
const w = app.w;
const pc = (rows, rev, food) => plain(w.FIN.primeCost(rows, rev, food));

test("prime cost adds labor to food used, as dollars and % of sales", () => {
  const rows = [
    { source: "square", day: "2026-11-03", cost: 1000, hours: 60, no_rate_hours: 4 },
    { source: "square", day: "2026-11-04", cost: 1500, hours: 90, no_rate_hours: 0 },
  ];
  const r = pc(rows, 10000, 3000);
  assert.equal(r.source, "square");
  assert.equal(r.labor, 2500);
  assert.equal(r.prime, 5500);
  assert.equal(r.pct, 55);
  assert.equal(r.laborPct, 25);
  assert.equal(r.foodPct, 30);
  assert.equal(r.hours, 150);
  assert.equal(r.noRateHours, 4);
});

test("a payroll total replaces Square's timecards; no labor means no prime cost", () => {
  const r = pc([{ source: "square", cost: 2500 }, { source: "manual", cost: 3200 }], 10000, 3000);
  assert.equal(r.source, "manual");
  assert.equal(r.labor, 3200);
  assert.equal(r.pct, 62);
  assert.equal(pc([], 10000, 3000), null);
  assert.equal(pc([{ source: "manual", cost: 100 }], 0, 50).pct, null, "no sales, no percent");
});

// ---------- the Month end card ----------
const REPORT = { month: "2026-11", month_label: "November 2026", revenue: 10000, food_used: 3000, food_cost_pct: 30, opening_value: 0, purchases: 0, closing_value: 0, products: [] };
async function monthWith(labor, note = {}) {
  loadSample(app);
  w.eval('BIZS = [{ id: "b1", name: "Downtown", role: "owner" }]; biz = BIZS[0]; ROLE = "owner"; TEAM = [];');
  app.fake.reset();
  app.fake.setHandler((t, ops) => {
    if (t === "rpc:sw_month_report") return { error: null, data: REPORT };
    if (t === "rpc:sw_labor_note") return { error: null, data: note };
    if (t === "labor_days") return labor === false ? { error: { message: 'relation "labor_days" does not exist' }, data: null } : { error: null, data: labor };
    return { error: null, data: [] };
  });
  w.itab = "month";
  w.MREP = null;
  show(app, "insights");
  await tick(20);
  return app.$("prime");
}

test("Month end shows prime cost from Square with hours, shares and a plain-language read", async () => {
  const c = await monthWith([{ source: "square", day: "2026-11-03", cost: 3500, hours: 210, no_rate_hours: 12 }]);
  const t = c.textContent.replace(/\s+/g, " ");
  assert.match(t, /\$6,500\.00/);
  assert.match(t, /65% of sales/);
  assert.match(t, /Food \$3,000\.00 \(30%\) \+ labor \$3,500\.00 \(35%\)/);
  assert.match(t, /210 hours/);
  assert.match(t, /12 hours had no pay rate/);
  assert.match(t, /60–65% range/);
  assert.match(w.monthCsv(REPORT), /Prime cost \(food \+ labor\),6500\.00/);
});

test("without labor it asks for the payroll total; saving stores it for the month", async () => {
  const c = await monthWith([], { square: false });
  assert.match(c.textContent, /Enter this month's labor from payroll/);
  await w.saveLabor("4100");
  const up = app.fake.calls.find((x) => x.table === "labor_days" && x.ops.some((o) => o.op === "upsert"));
  const row = plain(up.ops.find((o) => o.op === "upsert").args[0]);
  assert.equal(row.source, "manual");
  assert.equal(row.cost, 4100);
  assert.equal(row.day, w.MREP.month);
});

test("old Square connections are told to reconnect; before the SQL, it says what to run", async () => {
  assert.match((await monthWith([], { square: true, error: "reconnect" })).textContent, /Reconnect Square/);
  assert.match((await monthWith(false)).textContent, /Run labor\.sql/);
});

// ---------- who can see and change labor (real Postgres) ----------
const read = (f) => fs.readFileSync(path.join(root, f), "utf8");
const db = new PGlite();
await db.exec(read("tests/sql/base-schema.sql"));
for (const f of ["stock-counts", "pack-sizes", "morning-email", "staff-accounts", "phone-alerts", "money-lockdown", "square", "labor", "labor"])
  await db.exec(read(`supabase/sql/${f}.sql`)); // labor.sql twice: safe to run again
const OWNER = "00000000-0000-0000-0000-00000000000a",
  STAFF = "00000000-0000-0000-0000-00000000000c",
  BIZ = "10000000-0000-0000-0000-000000000001";
await db.exec(`
  insert into auth.users values ('${OWNER}', 'owner@cafe.test', now()), ('${STAFF}', 'sam@cafe.test', now());
  insert into businesses (id, owner_id, name) values ('${BIZ}', '${OWNER}', 'Downtown');
  insert into memberships (business_id, email, user_id, role) values ('${BIZ}', 'sam@cafe.test', '${STAFF}', 'manager');
  insert into labor_days (business_id, day, source, hours, cost) values ('${BIZ}', '2026-11-03', 'square', 60, 1000);
`);
const as = (uid, sql) =>
  db.transaction(async (tx) => {
    await tx.exec(`set local role authenticated; select set_config('request.jwt.claim.sub', '${uid}', true);`);
    return (await tx.query(sql)).rows;
  });

test("only the owner sees labor; owners can enter payroll totals but not change Square's numbers", async () => {
  assert.equal((await as(OWNER, "select * from labor_days")).length, 1);
  assert.equal((await as(STAFF, "select * from labor_days")).length, 0, "managers don't see pay");
  await as(OWNER, `insert into labor_days (business_id, day, source, cost) values ('${BIZ}', '2026-11-01', 'manual', 4100)`);
  await assert.rejects(() => as(OWNER, `insert into labor_days (business_id, day, source, cost) values ('${BIZ}', '2026-11-09', 'square', 1)`));
  assert.equal((await as(OWNER, "update labor_days set cost = 0 where source = 'square' returning *")).length, 0);
  await assert.rejects(() => as(STAFF, `insert into labor_days (business_id, day, source, cost) values ('${BIZ}', '2026-10-01', 'manual', 1)`));
  assert.equal((await as(OWNER, `select sw_labor_note('${BIZ}') n`))[0].n.square, false);
  await assert.rejects(() => as(STAFF, `select sw_labor_note('${BIZ}')`));
});
