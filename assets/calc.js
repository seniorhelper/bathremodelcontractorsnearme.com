/* Planning calculators. Everything runs in the browser; nothing is sent or saved. */
(function () {
  "use strict";
  var $ = function (i) { return document.getElementById(i); };
  var usd = function (n) { return "$" + Math.round(n).toLocaleString("en-US"); };
  var num = function (e) { var v = parseFloat(String(e.value).replace(/[^0-9.]/g, "")); return isFinite(v) && v > 0 ? v : 0; };
  var pay = $("pay-total"), st = $("pay-state"), out = $("pay-out");
  if (pay && st && out) {
    var run = function () {
      var t = num(pay), s = st.value, cap, why;
      if (!t) { out.textContent = "Enter a contract price to see a schedule."; return; }
      if (s === "small") { cap = Math.min(1000, t * 0.1); why = "the lesser of $1,000 or 10%"; }
      else if (s === "third") { cap = t / 3; why = "one-third of the price"; }
      else { cap = t * 0.1; why = "10%, a cautious planning figure and not a legal limit"; }
      var rest = t - cap, p = [["At signing", cap], ["Demolition done, hidden damage priced", rest * 0.25], ["Rough plumbing and wiring pass inspection", rest * 0.25], ["Walls, base and floor finished", rest * 0.3], ["Final inspection passed, punch list done", rest * 0.2]];
      out.textContent = "";
      var h = document.createElement("p"); h.textContent = "Top of the range at signing: " + usd(cap) + " (" + why + ")."; out.appendChild(h);
      var ol = document.createElement("ol");
      p.forEach(function (x) { var li = document.createElement("li"); li.textContent = x[0] + ": " + usd(x[1]); ol.appendChild(li); });
      out.appendChild(ol);
    };
    pay.addEventListener("input", run); st.addEventListener("change", run); run();
  }
  var bids = $("bidcalc"), bo = $("bid-out");
  if (bids && bo) {
    var go = function () {
      var r = ["a", "b", "c"].map(function (k) {
        var base = num($("bid-" + k)), add = num($("add-" + k));
        return { k: "Bid " + k.toUpperCase(), b: base, t: base + add };
      }).filter(function (x) { return x.b; });
      if (r.length < 2) { bo.textContent = "Enter at least two bids to compare them."; return; }
      var lowQ = r.slice().sort(function (x, y) { return x.b - y.b; })[0], s = r.slice().sort(function (x, y) { return x.t - y.t; });
      var m = "Leveled: " + s.map(function (x) { return x.k + " " + usd(x.t); }).join(", ") + ". ";
      m += lowQ.k === s[0].k ? lowQ.k + " is still lowest after you add what it left out." : lowQ.k + " looked cheapest, but " + s[0].k + " is lower once every bid covers the same work.";
      bo.textContent = m;
    };
    bids.addEventListener("input", go); go();
  }
})();
