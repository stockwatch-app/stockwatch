/* Stockwatch: findings engine (Decision center) and the built-in text reader */
var FIN = {
  r2: function (n) {
    return Math.round((+n + Number.EPSILON) * 100) / 100;
  },
  $: function (n) {
    return money(FIN.r2(n));
  },
  uc: function (bl) {
    var q = 0,
      v = 0;
    bl.forEach(function (b) {
      q += +b.qty;
      v += b.qty * b.cost;
    });
    return q > 0 ? v / q : 0;
  },
  mg: function (price, cost) {
    price = +price;
    return price > 0 ? { amt: FIN.r2(price - cost), pct: (price - cost) / price } : null;
  },
  chg: function (prev, last) {
    return prev > 0 ? (last - prev) / prev : null;
  },
  sum: function (l, f) {
    return l.reduce(function (a, m) {
      return a + +(m[f] || 0);
    }, 0);
  },
  findings: function (c) {
    var now = c.now,
      d30 = now - 30 * 864e5,
      R = FIN.r2,
      $ = FIN.$,
      out = [],
      notes = [],
      M = c.M,
      S = FIN.sum,
      hist =
        M.length > 0 &&
        now -
          Math.min.apply(
            null,
            M.map(function (m) {
              return new Date(m.created_at).getTime();
            }),
          ) >=
          30 * 864e5,
      inW = function (m) {
        return new Date(m.created_at).getTime() >= d30;
      },
      add = function (
        k,
        pid,
        kind,
        pri,
        title,
        what,
        data,
        why,
        amt,
        basis,
        how,
        action,
        conf,
        missing,
        view,
      ) {
        out.push({
          key: k,
          pid: pid,
          kind: kind,
          pri: pri,
          title: title,
          what: what,
          data: data,
          why: why,
          impact: { amt: amt == null ? null : R(amt), basis: basis, how: how },
          action: action,
          conf: conf,
          missing: missing,
          view: view,
        });
      };
    c.P.forEach(function (p) {
      var bl = c.B.filter(function (b) {
          return b.product_id === p.id;
        }),
        mm = M.filter(function (m) {
          return m.product_id === p.id;
        }),
        ty = function (t) {
          return mm.filter(function (m) {
            return m.type === t;
          });
        },
        rc = ty("received").filter(function (m) {
          return +m.qty > 0 && +m.value > 0;
        }),
        rcW = rc.filter(inW),
        cost = FIN.uc(bl) || (rc[0] ? rc[0].value / rc[0].qty : 0),
        wv = S(ty("wasted").filter(inW), "value"),
        rv = S(rcW, "value"),
        on = S(bl, "qty"),
        soldW = S(ty("sold").filter(inW), "qty"),
        useW = S(ty("used").filter(inW), "qty"),
        wqW = S(ty("wasted").filter(inW), "qty"),
        revW = S(ty("sold").filter(inW), "revenue");
      if (wv >= 5 && rv > 0 && wv / rv >= 0.15)
        add(
          "waste:" + p.id,
          p.id,
          "waste",
          wv >= 25 ? "High" : "Medium",
          "Reduce " + p.name + " waste",
          "You threw away " + $(wv) + " of " + p.name + " in the last 30 days.",
          [
            "Recorded waste: " + $(wv),
            "Bought in the same period: " + $(rv),
            "Waste is " + Math.round((wv / rv) * 100) + "% of purchases",
          ],
          "Waste is money paid for stock that never produced revenue.",
          wv,
          "Actual",
          "Sum of recorded waste cost for this product, last 30 days. Not all of it is avoidable.",
          "Order smaller quantities or more often, and sell or use the oldest batches first.",
          "High",
          "Logging a reason with each waste entry shows whether this is over-ordering or spoilage.",
          "waste",
        );
      if (rc.length >= 2) {
        var u0 = rc[0].value / rc[0].qty,
          u1 = rc[1].value / rc[1].qty,
          ch = FIN.chg(u1, u0);
        if (ch !== null && ch >= 0.1) {
          var ex = (u0 - u1) * rc[0].qty,
            cheap = rc.slice(1).filter(function (m) {
              return m.reason && m.reason !== rc[0].reason && m.value / m.qty < u0 * 0.95;
            })[0];
          add(
            "price:" + p.id,
            p.id,
            "supplier",
            ex >= 20 ? "High" : "Medium",
            "Price increase on " + p.name,
            "Cost per " +
              p.unit +
              " rose " +
              Math.round(ch * 100) +
              "% between your last two deliveries.",
            [
              "Previous: " +
                $(u1) +
                " per " +
                p.unit +
                (rc[1].reason ? " (" + rc[1].reason + ")" : ""),
              "Latest: " +
                $(u0) +
                " per " +
                p.unit +
                (rc[0].reason ? " (" + rc[0].reason + ")" : ""),
              cheap
                ? cheap.reason +
                  " charged " +
                  $(cheap.value / cheap.qty) +
                  " on " +
                  cheap.created_at.slice(0, 10)
                : "No cheaper delivery from another supplier on record",
            ],
            "Higher input costs shrink margin unless prices rise too.",
            ex,
            "Calculated",
            "(latest unit price minus previous unit price) times the quantity of the latest delivery.",
            "Ask the supplier to confirm the new price" +
              (cheap ? " and request a quote from " + cheap.reason : " and get a second quote") +
              ".",
            rc[0].reason === rc[1].reason ? "High" : "Medium",
            "Invoice line prices would confirm this is a real change and not a data-entry difference.",
            "suppliers",
          );
        }
      }
      var ev = bl
        .filter(function (b) {
          return b.exp && (new Date(b.exp + "T00:00:00").getTime() - now) / 864e5 <= 3;
        })
        .reduce(function (a, b) {
          return a + b.qty * b.cost;
        }, 0);
      if (ev >= 1)
        add(
          "expiry:" + p.id,
          p.id,
          "expiry",
          "High",
          "Expiring soon: " + p.name,
          $(ev) + " of " + p.name + " expires within 3 days or is already expired.",
          ["Cost value at risk: " + $(ev)],
          "Stock that expires unsold becomes waste.",
          ev,
          "Calculated",
          "Quantity times recorded batch cost, for batches expiring within 3 days.",
          "Sell or use these first, run a special, or log them as waste once expired.",
          "High",
          "Expiry dates on every delivery keep this accurate.",
          "stock",
        );
      var mgn = FIN.mg(p.sell_price, cost);
      if (mgn && cost > 0 && mgn.pct < 0.3)
        add(
          "margin:" + p.id,
          p.id,
          "margin",
          "Medium",
          "Check pricing on " + p.name,
          "Margin is " + Math.round(mgn.pct * 100) + "% at your current price and cost.",
          [
            "Sell price: " + $(p.sell_price),
            "Current unit cost: " + $(cost),
            "Margin: " + $(mgn.amt) + " per " + p.unit,
            "Recorded revenue, last 30 days: " + $(revW),
          ],
          "Thin margins leave little room for waste or cost increases.",
          revW > 0 ? revW * 0.05 : null,
          "Estimate",
          "5% of recorded 30-day revenue. Assumes sales volume does not change, which may not hold.",
          "Test a small price increase, a smaller portion, or a cheaper supplier.",
          revW > 0 ? "Medium" : "Low",
          "Customer price sensitivity is unknown, so the projection is only a guide.",
          "stock",
        );
      var con = soldW + useW + wqW,
        rq = S(rcW, "qty");
      if (con > 0 && rq > 1.5 * con)
        add(
          "overbuy:" + p.id,
          p.id,
          "purchasing",
          "Medium",
          "You bought more " + p.name + " than you used",
          "Purchases were " +
            R(rq) +
            " " +
            p.unit +
            " and consumption was " +
            R(con) +
            " in 30 days.",
          ["Bought: " + R(rq) + " " + p.unit, "Sold, used, and wasted: " + R(con) + " " + p.unit],
          "Excess purchases tie up cash and risk spoilage.",
          (rq - con) * cost,
          "Calculated",
          "(bought minus sold, used, and wasted) times current unit cost. Opening stock is not included.",
          "Reduce the next order by about " +
            R(rq - con) +
            " " +
            p.unit +
            " if stock on hand is already enough.",
          "Medium",
          "Opening stock counts would confirm whether this is true over-ordering.",
          "suppliers",
        );
      if (
        hist &&
        on > 0 &&
        !mm.some(function (m) {
          return (m.type === "sold" || m.type === "used" || m.type === "wasted") && inW(m);
        })
      ) {
        var sv = bl.reduce(function (a, b) {
          return a + b.qty * b.cost;
        }, 0);
        if (sv >= 5)
          add(
            "slow:" + p.id,
            p.id,
            "slow",
            "Medium",
            "Cash tied up in " + p.name,
            "Nothing sold, used, or wasted in 30 days.",
            ["Stock on hand: " + R(on) + " " + p.unit, "Cost value: " + $(sv)],
            "Slow stock ties up cash and may expire.",
            sv,
            "Calculated",
            "Quantity on hand times batch cost.",
            "Pause reordering, promote it, or ask the supplier about returns.",
            "Medium",
            "Confirm the stock count is current.",
            "stock",
          );
      }
      var s14 = S(
          ty("sold").filter(function (m) {
            return new Date(m.created_at).getTime() >= now - 14 * 864e5;
          }),
          "qty",
        ),
        p14 = S(
          ty("sold").filter(function (m) {
            var t = new Date(m.created_at).getTime();
            return t >= now - 28 * 864e5 && t < now - 14 * 864e5;
          }),
          "qty",
        );
      if (p14 >= 6 && s14 <= p14 * 0.75)
        add(
          "demand:" + p.id,
          p.id,
          "demand",
          p14 >= 15 ? "Medium" : "Low",
          p.name + " is selling more slowly",
          "Units sold fell " +
            Math.round((1 - s14 / p14) * 100) +
            "% in the last two weeks compared with the two weeks before.",
          ["Last 14 days: " + R(s14) + " " + p.unit, "Previous 14 days: " + R(p14) + " " + p.unit],
          "Slowing sales can mean you are ordering more than demand supports.",
          null,
          "Not calculated",
          "No dollar impact is claimed. This compares recorded units sold only.",
          "Check price, availability, and season before the next order, and consider ordering less.",
          p14 >= 15 ? "Medium" : "Low",
          "Several more weeks of sales history would separate a real trend from normal variation.",
          "sales",
        );
      var cq = S(
        ty("adjusted").filter(function (m) {
          return inW(m) && m.reason === "Count down";
        }),
        "qty",
      );
      if (cq * cost >= 5)
        add(
          "count:" + p.id,
          p.id,
          "count",
          "Low",
          "Stock count corrections on " + p.name,
          "Counts were lowered by " + R(cq) + " " + p.unit + " in 30 days.",
          ["Quantity lowered: " + R(cq) + " " + p.unit],
          "Differences between recorded and counted stock can come from unlogged waste, unrecorded deliveries, or portioning.",
          cq * cost,
          "Estimate",
          "Quantity lowered times current unit cost.",
          "Recount, then check recent deliveries, waste logs, and portion sizes.",
          "Low",
          "This does not identify a cause and is not evidence of theft.",
          "stock",
        );
    });
    if (!hist) notes.push("Slow-stock detection needs 30 days of history.");
    if (
      !c.P.some(function (p) {
        return +p.sell_price > 0;
      })
    )
      notes.push("Add sell prices to unlock margin findings.");
    var o = { High: 0, Medium: 1, Low: 2 };
    out.sort(function (a, b) {
      return o[a.pri] - o[b.pri] || (b.impact.amt || 0) - (a.impact.amt || 0);
    });
    return { items: out, notes: notes };
  },
  parseLines: function (text, today) {
    var UN =
        "lbs?|oz|kg|g|gal|gallons?|qt|l|cases?|dozen|box(?:es)?|bags?|bottles?|each|ea|pcs?|loaf|loaves|sleeves?|packs?",
      nu = function (u) {
        u = (u || "").toLowerCase();
        if (/^lb/.test(u)) return "lb";
        if (/^gallon/.test(u)) return "gal";
        if (/^box/.test(u)) return "box";
        if (/^loaf|^loave/.test(u)) return "loaf";
        if (u === "ea" || /^pc/.test(u)) return "each";
        return u.replace(/s$/, "") || "each";
      },
      yr = (today || "").slice(0, 4) || String(new Date().getFullYear()),
      out = [];
    String(text || "")
      .split(/[\n;,]+/)
      .forEach(function (raw) {
        var s = raw.trim();
        if (!s) return;
        var cost = 0,
          exp = "",
          m;
        if ((m = s.match(/@\s*\$?(\d+(?:\.\d+)?)/) || s.match(/\$\s*(\d+(?:\.\d+)?)/))) {
          cost = +m[1];
          s = s.replace(m[0], "").trim();
        }
        if ((m = s.match(/exp(?:ires?)?\.?\s*(\d{4}-\d{2}-\d{2})/i))) {
          exp = m[1];
          s = s.replace(m[0], "").trim();
        } else if ((m = s.match(/exp(?:ires?)?\.?\s*(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?/i))) {
          var y = m[3] ? (m[3].length === 2 ? "20" + m[3] : m[3]) : yr;
          exp = y + "-" + ("0" + m[1]).slice(-2) + "-" + ("0" + m[2]).slice(-2);
          s = s.replace(m[0], "").trim();
        }
        var q, u, n;
        if (
          (m = s.match(
            new RegExp("^(\\d+(?:\\.\\d+)?)\\s*(" + UN + ")?\\b\\s*(?:of\\s+)?(.+)$", "i"),
          ))
        ) {
          q = +m[1];
          u = m[2];
          n = m[3];
        } else if (
          (m = s.match(
            new RegExp(
              "^(.+?)(?:\\s+[x×]\\s*|\\s*[×:]\\s*)(\\d+(?:\\.\\d+)?)\\s*(" + UN + ")?$",
              "i",
            ),
          ))
        ) {
          n = m[1];
          q = +m[2];
          u = m[3];
        } else if (
          (m = s.match(new RegExp("^(.+?)\\s+(\\d+(?:\\.\\d+)?)\\s*(" + UN + ")?$", "i")))
        ) {
          n = m[1];
          q = +m[2];
          u = m[3];
        } else return;
        n = (n || "")
          .replace(/^of\s+/i, "")
          .replace(/[\s,]+$/, "")
          .trim();
        if (!n || !(q > 0)) return;
        out.push({ name: n, qty: q, unit: nu(u), exp: exp, cost: cost });
      });
    return out;
  },
  parseItems: function (text, today) {
    return FIN.parseLines(text, today).map(function (x) {
      return {
        name: x.name,
        qty: x.qty,
        unit: x.unit,
        exp: x.exp,
        cost: x.cost,
        sell: 0,
        category: "Other",
        min: 0,
        supplier: "",
      };
    });
  },
  parseSales: function (text, today) {
    return FIN.parseLines(text, today).map(function (x) {
      return { name: x.name, qty: x.qty, price: x.cost, date: "", time: "" };
    });
  },
  // Waste in the last 30 days against the 30 days before. Dollars from what was thrown away; weight only
  // from products counted in lb, oz, kg or g (other units can't be turned into weight honestly).
  // ready is false until there are 30 days of history, so a brand-new account isn't shown a fake "saving".
  wasteTrend: function (M, P, now) {
    var day = 864e5,
      c0 = now - 30 * day,
      p0 = now - 60 * day,
      toLb = { lb: 1, oz: 1 / 16, kg: 2.20462, g: 0.00220462 },
      unit = {},
      first = now;
    P.forEach(function (p) {
      unit[p.id] = p.unit;
    });
    var cur = { value: 0, lb: 0 },
      prev = { value: 0, lb: 0 };
    M.forEach(function (m) {
      var t = new Date(m.created_at).getTime();
      if (t < first) first = t;
      if (m.type !== "wasted" || t > now || t <= p0) return;
      var s = t > c0 ? cur : prev,
        k = toLb[unit[m.product_id]];
      s.value += +m.value || 0;
      if (k) s.lb += (+m.qty || 0) * k;
    });
    return {
      ready: first <= c0,
      cur: { value: FIN.r2(cur.value), lb: FIN.r2(cur.lb) },
      prev: { value: FIN.r2(prev.value), lb: FIN.r2(prev.lb) },
      less: FIN.r2(prev.value - cur.value),
      lessLb: FIN.r2(prev.lb - cur.lb),
    };
  },
  // Dollars of one purchase-order line that didn't arrive as ordered (what a credit request asks for).
  lineShortfall: function (l) {
    if (!l.issue || l.issue === "extra") return 0;
    var missing =
      l.issue === "damaged" || l.issue === "substituted"
        ? +l.qty_received || 0
        : Math.max(0, (+l.qty_ordered || 0) - (+l.qty_received || 0));
    return missing * (+l.unit_cost || 0);
  },
  // What Stockwatch measurably found in the last 30 days: less waste than the 30 days before, plus
  // supplier shortages, damage and substitutions caught on received deliveries. Estimates and price
  // alerts are never added in, and verified decisions are left out because they're already part of
  // the waste number.
  moneyFound: function (M, P, POS, now) {
    var w = FIN.wasteTrend(M, P, now),
      c0 = now - 30 * 864e5,
      sup = 0,
      deliveries = 0;
    (POS || []).forEach(function (po) {
      var t = po.received_at ? new Date(po.received_at).getTime() : 0;
      if (!t || t <= c0 || t > now) return;
      var amt = (po.lines || []).reduce(function (a, l) {
        return a + FIN.lineShortfall(l);
      }, 0);
      if (amt > 0) {
        sup += amt;
        deliveries++;
      }
    });
    var waste = w.ready && w.less > 0 ? w.less : 0,
      byP = {},
      name = {},
      leak = null;
    P.forEach(function (p) {
      name[p.id] = p.name;
    });
    M.forEach(function (m) {
      var t = new Date(m.created_at).getTime();
      if (m.type !== "wasted" || t <= c0 || t > now || !name[m.product_id]) return;
      byP[m.product_id] = (byP[m.product_id] || 0) + (+m.value || 0);
    });
    Object.keys(byP).forEach(function (id) {
      if (byP[id] > 0 && (!leak || byP[id] > leak.value)) leak = { id: id, name: name[id], value: byP[id] };
    });
    if (leak) leak.value = FIN.r2(leak.value);
    return {
      wasteBy: byP,
      leak: leak,
      waste: w,
      wasteSaved: FIN.r2(waste),
      supplier: FIN.r2(sup),
      deliveries: deliveries,
      total: FIN.r2(waste + sup),
    };
  },
  // "Missing food": what counts found short of what should have been on the shelf after every recorded
  // delivery, sale (including recipe use from Square), prep use and logged waste - the industry's actual
  // vs theoretical gap. Per product over the last 30 days, net of anything counts found extra, largest
  // first. Each item gets the most likely place to look. pctOfSales is the gap in points of food cost.
  missingFood: function (M, P, MING, now) {
    var c0 = now - 30 * 864e5,
      per = {},
      rev = 0,
      counted = false,
      recorded = false,
      inRecipe = {},
      soldDirect = {};
    (MING || []).forEach(function (i) {
      inRecipe[i.product_id] = true;
    });
    M.forEach(function (m) {
      var t = new Date(m.created_at).getTime();
      if (t <= c0 || t > now) return;
      if (m.type === "sold") {
        rev += +m.revenue || 0;
        recorded = true;
        if (m.product_id) soldDirect[m.product_id] = true;
      }
      if (m.type === "used") recorded = true;
      if (m.type !== "adjusted" || !/^Count/.test(m.reason || "")) return;
      counted = true;
      var down = /down/i.test(m.reason),
        x = (per[m.product_id] = per[m.product_id] || { qty: 0, value: 0 });
      x.qty += (down ? 1 : -1) * (+m.qty || 0);
      x.value += (down ? 1 : -1) * (+m.value || 0);
    });
    var byId = {};
    P.forEach(function (p) {
      byId[p.id] = p;
    });
    var items = Object.keys(per)
      .filter(function (id) {
        return per[id].value > 0.005 && byId[id];
      })
      .map(function (id) {
        var p = byId[id];
        return {
          id: id,
          name: p.name,
          unit: p.unit,
          qty: FIN.r2(per[id].qty),
          value: FIN.r2(per[id].value),
          hint: inRecipe[id]
            ? "Check portion sizes and the recipe amounts in Stockwatch."
            : soldDirect[id]
              ? "Check every sale is rung up, and that waste gets logged."
              : "Log waste and staff meals when they happen.",
        };
      })
      .sort(function (a, b) {
        return b.value - a.value;
      });
    var total = items.reduce(function (a, x) {
      return a + x.value;
    }, 0);
    return {
      counted: counted,
      recorded: recorded,
      items: items,
      total: FIN.r2(total),
      pctOfSales: rev > 0 ? Math.round((total / rev) * 1000) / 10 : null,
    };
  },
  // Smart price fix: for a dish over the target food cost, the smallest change that brings it back.
  // Options are tried in order of how little the guest notices: a cheaper supplier for one ingredient
  // (invisible), a small trim of the costliest ingredient (15% at most), then a price rise rounded up to
  // the next 25 cents. "monthly" is what the gap costs at the last 30 days' sales.
  // dish: { name, price, sold30, ingredients: [{ name, unit, qty, unitCost, cheaper: { supplier, unitCost } | null }] }
  priceFix: function (dish, target) {
    var price = +dish.price || 0,
      ing = (dish.ingredients || []).filter(function (g) {
        return +g.qty > 0 && +g.unitCost > 0;
      }),
      cost = ing.reduce(function (a, g) {
        return a + g.qty * g.unitCost;
      }, 0);
    if (!(price > 0) || !(cost > 0) || !(target > 0) || cost / price <= target + 1e-9) return null;
    var need = cost - target * price, // dollars per plate to remove to hit the target
      sold = +dish.sold30 || 0,
      opts = [],
      r2 = FIN.r2;
    var sw = ing
      .filter(function (g) {
        return g.cheaper && g.cheaper.unitCost < g.unitCost * 0.97;
      })
      .map(function (g) {
        return { g: g, save: g.qty * (g.unitCost - g.cheaper.unitCost) };
      })
      .sort(function (a, b) {
        return b.save - a.save;
      })[0];
    if (sw && sw.save >= need * 0.25)
      opts.push({
        kind: "supplier",
        fixes: sw.save >= need - 1e-9,
        perPlate: r2(sw.save),
        monthly: r2(sw.save * sold),
        ingredient: sw.g.name,
        supplier: sw.g.cheaper.supplier,
        from: r2(sw.g.unitCost),
        to: r2(sw.g.cheaper.unitCost),
        unit: sw.g.unit,
      });
    var big = ing.slice().sort(function (a, b) {
      return b.qty * b.unitCost - a.qty * a.unitCost;
    })[0];
    if (big && need <= big.qty * big.unitCost * 0.15) {
      var newQty = Math.floor((big.qty - need / big.unitCost) * 100) / 100;
      opts.push({
        kind: "portion",
        fixes: true,
        perPlate: r2((big.qty - newQty) * big.unitCost),
        monthly: r2((big.qty - newQty) * big.unitCost * sold),
        ingredient: big.name,
        from: big.qty,
        to: newQty,
        unit: big.unit,
        pct: Math.round((1 - newQty / big.qty) * 100),
      });
    }
    var newPrice = Math.max(price + 0.25, Math.ceil((cost / target) / 0.25 - 1e-9) * 0.25);
    opts.push({
      kind: "price",
      fixes: true,
      perPlate: r2(newPrice - price),
      monthly: r2((newPrice - price) * sold),
      from: r2(price),
      to: r2(newPrice),
    });
    return {
      name: dish.name,
      cost: r2(cost),
      price: r2(price),
      foodCost: Math.round((cost / price) * 1000) / 10,
      monthly: r2(need * sold),
      sold30: sold,
      best:
        opts.find(function (o) {
          return o.fixes;
        }) || opts[opts.length - 1],
      options: opts,
    };
  },
  // Price watch, ranked by what it costs per month at the last 30 days' usage (used + wasted; deliveries
  // if nothing was logged). rises: latest delivery price vs the price about 90 days ago (5%+).
  // switches: another supplier's price from the last 90 days at least 3% under your latest delivery.
  // basket: usage-weighted change across every product with a 90-day comparison (3+ products).
  priceWatch: function (P, M, now) {
    now = now || Date.now();
    var D = 864e5,
      r2 = FIN.r2,
      rises = [],
      switches = [],
      bOld = 0,
      bNew = 0,
      bN = 0;
    P.forEach(function (p) {
      var rc = M.filter(function (m) {
        return m.product_id === p.id && m.type === "received" && +m.qty > 0 && +m.value > 0;
      })
        .map(function (m) {
          return { t: new Date(m.created_at).getTime(), u: m.value / m.qty, s: m.reason || "No supplier" };
        })
        .filter(function (x) {
          return x.t <= now;
        })
        .sort(function (a, b) {
          return b.t - a.t;
        });
      if (!rc.length) return;
      var use = 0,
        got = 0;
      M.forEach(function (m) {
        if (m.product_id !== p.id || new Date(m.created_at).getTime() < now - 30 * D) return;
        if (m.type === "used" || m.type === "wasted") use += +m.qty || 0;
        if (m.type === "received") got += +m.qty || 0;
      });
      if (!(use > 0)) use = got;
      var last = rc[0];
      if (rc.length >= 2 && last.t >= now - 120 * D) {
        var base =
          rc.find(function (x) {
            return x.t <= now - 90 * D;
          }) || rc[rc.length - 1];
        if (base !== last && base.t >= now - 365 * D) {
          if (use > 0) {
            bOld += base.u * use;
            bNew += last.u * use;
            bN++;
          }
          var pct = (last.u - base.u) / base.u;
          if (pct >= 0.05)
            rises.push({
              id: p.id,
              name: p.name,
              unit: p.unit,
              from: r2(base.u),
              to: r2(last.u),
              since: new Date(base.t).toISOString().slice(0, 10),
              pct: Math.round(pct * 100),
              monthly: r2((last.u - base.u) * use),
              supplier: last.s,
            });
        }
      }
      var best = null;
      rc.forEach(function (x) {
        if (x.s === last.s || x.t < now - 90 * D) return;
        var newer = rc.find(function (y) {
          return y.s === x.s;
        });
        if (newer !== x) return; // only each supplier's latest price
        if (!best || x.u < best.u) best = x;
      });
      if (best && best.u < last.u * 0.97)
        switches.push({
          id: p.id,
          name: p.name,
          unit: p.unit,
          supplier: best.s,
          price: r2(best.u),
          on: new Date(best.t).toISOString().slice(0, 10),
          current: r2(last.u),
          currentSupplier: last.s,
          pct: Math.round((1 - best.u / last.u) * 100),
          monthly: r2((last.u - best.u) * use),
        });
    });
    var by = function (a, b) {
      return b.monthly - a.monthly || b.pct - a.pct;
    };
    return {
      rises: rises.sort(by),
      switches: switches.sort(by),
      basket: bN >= 3 && bOld > 0 ? { pct: Math.round(((bNew - bOld) / bOld) * 1000) / 10, monthly: r2(bNew - bOld), products: bN } : null,
    };
  },
  // Prime cost for a month = food used + labor. rows: that month's labor_days. A 'manual' total (from
  // payroll) replaces Square's daily timecard totals. Returns null when there's no labor for the month.
  primeCost: function (rows, revenue, foodUsed) {
    rows = rows || [];
    var r2 = FIN.r2,
      manual = rows.find(function (x) {
        return x.source === "manual";
      }),
      sq = rows.filter(function (x) {
        return x.source === "square";
      }),
      add = function (k) {
        return sq.reduce(function (a, x) {
          return a + (+x[k] || 0);
        }, 0);
      };
    if (!manual && !sq.length) return null;
    var labor = manual ? +manual.cost : add("cost"),
      food = +foodUsed || 0,
      rev = +revenue || 0,
      pct = function (n) {
        return rev > 0 ? Math.round((n / rev) * 1000) / 10 : null;
      };
    return {
      source: manual ? "manual" : "square",
      labor: r2(labor),
      food: r2(food),
      prime: r2(food + labor),
      hours: manual ? null : r2(add("hours")),
      noRateHours: manual ? 0 : r2(add("no_rate_hours")),
      pct: pct(food + labor),
      laborPct: pct(labor),
      foodPct: pct(food),
    };
  },
  // Usage forecast for one product from its movements (used + wasted + sold), in local days.
  // level: average a day over the last 4 weeks (same as weekly()/7). With 3+ weeks of history, a
  // day-of-week pattern from the last 8 weeks, pulled toward 1 when there are few weeks, so Friday
  // can be 1.4x and Monday 0.7x. sigma: how far real days land from the forecast, for safety stock.
  forecast: function (moves, now) {
    now = now || Date.now();
    var D = 864e5,
      day0 = new Date(now);
    day0.setHours(0, 0, 0, 0);
    var t0 = day0.getTime(),
      first = t0,
      use = {};
    (moves || []).forEach(function (m) {
      var t = new Date(m.created_at).getTime();
      if (t < first) first = t;
      if (m.type !== "used" && m.type !== "wasted" && m.type !== "sold") return;
      var d = Math.floor((t0 - new Date(new Date(t).setHours(0, 0, 0, 0)).getTime()) / D + 0.5); // days ago, 0 = today
      if (d >= 1 && d <= 56) use[d] = (use[d] || 0) + (+m.qty || 0); // completed days only: today is partial
    });
    var hist = Math.max(7, Math.min(56, Math.floor((t0 - first) / D) + 1)),
      sum = function (a, b) {
        var s = 0;
        for (var i = a; i < b; i++) s += use[i] || 0;
        return s;
      },
      lw = Math.min(28, hist),
      level = sum(1, lw + 1) / lw,
      f = [1, 1, 1, 1, 1, 1, 1],
      weeks = Math.floor(hist / 7);
    if (weeks >= 3 && level > 0) {
      var n = weeks * 7,
        avg = sum(1, n + 1) / n,
        by = [0, 0, 0, 0, 0, 0, 0],
        cnt = [0, 0, 0, 0, 0, 0, 0];
      for (var i = 1; i <= n; i++) {
        var dow = new Date(t0 - i * D + D / 2).getDay();
        by[dow] += use[i] || 0;
        cnt[dow]++;
      }
      if (avg > 0) {
        f = by.map(function (s, k) {
          var raw = s / cnt[k] / avg;
          return (cnt[k] * raw + 3) / (cnt[k] + 3); // like 3 extra average weeks: few weeks, small pattern
        });
        var mean =
          f.reduce(function (a, b) {
            return a + b;
          }, 0) / 7;
        f = f.map(function (x) {
          return x / mean;
        });
      }
    }
    var dw = function (i) {
        return new Date(t0 - i * D + D / 2).getDay();
      },
      ss = 0,
      nn = Math.min(28, hist);
    for (var j = 1; j <= nn; j++) {
      var e = (use[j] || 0) - level * f[dw(j)];
      ss += e * e;
    }
    var sigma = nn > 1 ? Math.sqrt(ss / (nn - 1)) : 0,
      names = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
      busy = f
        .map(function (x, k) {
          return { x: x, k: k };
        })
        .filter(function (o) {
          return weeks >= 4 && o.x >= 1.25;
        })
        .sort(function (a, b) {
          return b.x - a.x;
        })
        .slice(0, 2)
        .map(function (o) {
          return names[o.k];
        });
    return { level: level, factors: f, sigma: sigma, weeks: weeks, busy: busy, t0: t0 };
  },
  // Forecast use over the next n days, starting today.
  fsum: function (fc, n) {
    var s = 0,
      whole = Math.floor(n);
    for (var i = 0; i < whole; i++) s += fc.level * fc.factors[new Date(fc.t0 + i * 864e5 + 432e5).getDay()];
    if (n > whole) s += (n - whole) * fc.level * fc.factors[new Date(fc.t0 + whole * 864e5 + 432e5).getDay()];
    return s;
  },
  // Days until `on` runs out at the forecast (null when nothing is being used).
  daysLeft: function (fc, on) {
    if (!(fc.level > 0)) return null;
    var left = +on || 0;
    for (var i = 0; i < 365; i++) {
      var u = fc.level * fc.factors[new Date(fc.t0 + i * 864e5 + 432e5).getDay()];
      if (u >= left) return i + (u > 0 ? left / u : 0);
      left -= u;
    }
    return 365;
  },
  // Safety stock: enough for 95% of delivery windows (1.65 x the day-to-day swing x sqrt(lead days)),
  // never less than 1 day of average use or more than max(3, lead) days.
  safety: function (fc, lead) {
    if (!(fc.level > 0)) return 0;
    var z = 1.65 * fc.sigma * Math.sqrt(Math.max(1, lead));
    return Math.min(Math.max(z, fc.level), fc.level * Math.max(3, lead));
  },
  outcome: function (d, M, now) {
    if (!d.acted_at || !d.product_id || d.kind !== "waste") return { state: "na" };
    var t0 = new Date(d.acted_at).getTime(),
      days = (now - t0) / 864e5,
      bl = d.baseline || {};
    if (days < 14) return { state: "measuring", days: Math.floor(days), need: 14 };
    var mm = M.filter(function (m) {
        var t = new Date(m.created_at).getTime();
        return m.product_id === d.product_id && t >= t0 && t < now;
      }),
      wk = days / 7,
      w =
        FIN.sum(
          mm.filter(function (m) {
            return m.type === "wasted";
          }),
          "value",
        ) / wk,
      sl =
        FIN.sum(
          mm.filter(function (m) {
            return m.type === "sold";
          }),
          "qty",
        ) / wk;
    if (bl.sold_wk > 0 && sl < bl.sold_wk * 0.8)
      return {
        state: "inconclusive",
        why: "Sales also fell, so lower waste may only reflect selling less.",
      };
    var sv = bl.waste_wk - w;
    if (sv <= 0) return { state: "no_improvement" };
    return {
      state: "verified",
      before: FIN.r2(bl.waste_wk),
      after: FIN.r2(w),
      perWeek: FIN.r2(sv),
      total: FIN.r2(sv * wk),
    };
  },
};
window.StockwatchFIN = FIN;
