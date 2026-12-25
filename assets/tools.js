/* Page tools: bid checker, license finder, insurance check, lien waiver picker, contract check, change order.
   Everything runs in the browser. Nothing typed here is sent or saved. */
(function () {
  "use strict";
  var $ = function (i) { return document.getElementById(i); };
  var num = function (e) { var v = parseFloat(String(e.value).replace(/[^0-9.]/g, "")); return isFinite(v) && v > 0 ? v : 0; };
  var usd = function (n) { return "$" + Math.round(n).toLocaleString("en-US"); };
  function el(tag, text, cls) { var x = document.createElement(tag); if (text) { x.textContent = text; } if (cls) { x.className = cls; } return x; }
  function copy(area, btn) {
    var was = btn.textContent, done = function (ok) { btn.textContent = ok ? "Copied" : "Press Ctrl+C to copy"; setTimeout(function () { btn.textContent = was; }, 2200); };
    var old = function () { area.focus(); area.select(); var ok = false; try { ok = document.execCommand("copy"); } catch (e) { /* the text stays selected */ } done(ok); };
    if (navigator.clipboard && window.isSecureContext) { navigator.clipboard.writeText(area.value).then(function () { done(true); }, old); } else { old(); }
  }
  Array.prototype.forEach.call(document.querySelectorAll("[data-print]"), function (b) { b.addEventListener("click", function () { window.print(); }); });

  /* ---- bid checker ---- */
  if ($("bidtool")) {
    var C = [
      ["Demolition", /\bdemo(lition|lish)?\b|tear[- ]?out|remov(e|al)/i, null, "What exactly comes out, and does the price include going down to the studs and subfloor if needed?"],
      ["Haul-away", /haul|dispos|dump|debris|trash/i, null, "Who removes the debris, and is the dump fee or dumpster included?"],
      ["Hidden damage", /\brot(ted)?\b|hidden|unforeseen|framing|sub-?floor|water damage/i, /as needed|if needed|extra|additional/i, "If you find rot or damaged framing, what is the rate, and at what amount do you stop and ask me?"],
      ["Plumbing", /plumb|valve|drain|supply line/i, null, "Which pipes, shower valve and drain are new, and which are you reusing?"],
      ["Electrical and fan", /electric|wiring|gfci|\bfan\b|light/i, null, "Are the exhaust fan, lights and outlets included, who wires them, and does the fan vent outside?"],
      ["Permit and inspections", /permit|inspection/i, /(permit|inspection)[^.\n]{0,40}(by|from) (the )?(owner|others|customer)|(owner|customer|others)[^.\n]{0,30}permit|no permit|permits? (is |are )?(not|excluded)|(excludes?|not including|without)[^.\n]{0,25}permit/i, "Who applies for the permits, whose name goes on them, and are the fees in this price?"],
      ["Waterproofing product", /schluter|kerdi|redgard|hydro ?ban|wedi|aquadefense|goboard|sheet membrane|liquid(-applied)? membrane|mapelastic|laticrete/i, /water-?proof|membrane|water-?tight/i, "Which waterproofing product goes behind the shower walls and under the floor, and will you water-test it before tile?"],
      ["Tile or wall panels", /\btiles?\b|panel|surround|acrylic|solid surface/i, null, "What are the wall and floor materials, the sizes, and the square feet you priced?"],
      ["Allowances", null, /allowance|\btbd\b|to be determined|owner selection/i, "What does each allowance buy at a real store, is labor included, and what happens to money I do not spend?"],
      ["Fixture models", /\bmodel (no|num|#)|\bmodel\b|kohler|delta|moen|toto|grohe|american standard|hansgrohe|part (no|number)/i, /fixture|toilet|vanity|faucet|standard|builder.?grade/i, "Which brand and model numbers are you supplying for the valve, faucet, toilet and vanity?"],
      ["Dates", /start(s|ing)? (date|on|by|the)|working days|business days|\bweeks?\b|completion|finish by/i, null, "What day would you start, how many days will you be on site, and how many days will we be without a shower?"],
      ["Payment stages", /stage|milestone|progress payment|upon completion|final payment|payment schedule|after (rough|demo|inspection)/i, /half|50 ?%|deposit|down|due at sign/i, "Can we split the payments by finished stage, with the last one due after the final inspection?"],
      ["Written changes", /change ?orders?/i, null, "Will every change be written, priced and signed before the work is done?"],
      ["Labor warranty", /warrant|guarantee/i, null, "How many years do you warranty your labor, and will you put that in the contract?"]
    ];
    var SAMPLE = "Bathroom remodel\nDemo and haul-away $2,200\nPlumbing, new shower valve $4,100\nTile allowance $1,500\nTile labor $5,200\nShower waterproofed\nFan and light $1,150\nVanity and toilet $2,300\nPermits by owner\nHalf due at signing";
    var W = { ok: "Clear", vague: "Vague", no: "Missing" }, state = C.map(function () { return "no"; }), rows = [], list = $("bt-list");
    C.forEach(function (c, i) {
      var li = el("li"), id = "bt-s" + i, lab = el("label", c[0]), q = el("p", c[3]), s = el("select"); lab.htmlFor = id; s.id = id;
      ["ok", "vague", "no"].forEach(function (k) { var o = el("option", W[k]); o.value = k; s.appendChild(o); });
      s.addEventListener("change", function () { state[i] = s.value; paint(false); }); li.appendChild(lab); li.appendChild(s); li.appendChild(q); list.appendChild(li); rows.push([li, s]);
    });
    var paint = function (jump) {
      var ask = [], ok = 0, t = num($("bt-total")), d = num($("bt-dep"));
      state.forEach(function (v, i) { rows[i][0].className = v; rows[i][1].value = v; if (v === "ok") { ok++; } else { ask.push(C[i][3]); } });
      var msg = ok + " of 14 lines are clear. " + (ask.length ? ask.length + (ask.length === 1 ? " needs" : " need") + " a question." : "Nothing left to ask from this list.");
      if (t && d) {
        var p = d / t * 100; msg += " The payment at signing is " + (p < 10 ? p.toFixed(1) : Math.round(p)) + "% of the total" + (d > t ? ". Check those two numbers." : ".");
        if (p > 10 && d <= t) { ask.push("You are asking for " + usd(d) + " at signing, about " + Math.round(p) + "% of the price. What does that money buy, and when is it ordered?"); }
      }
      $("bt-sum").textContent = msg;
      $("bt-out").value = ask.length ? "Thanks for the bid. Before I compare it, could you answer these in writing?\n\n" + ask.map(function (x, i) { return (i + 1) + ". " + x; }).join("\n") + "\n\nAlso, please list anything that is not included.\n" : "Thanks for the clear bid. Please list anything that is not included.\n";
      $("bt-outwrap").hidden = false; list.classList.add("on");
      if (jump) { $("bt-sum").scrollIntoView({ block: "center" }); }
    };
    var check = function () {
      var t = $("bt-text").value;
      C.forEach(function (c, i) {
        var good = c[1] && c[1].test(t), soft = c[2] && c[2].test(t);
        if (c[0] === "Allowances") { state[i] = soft ? "vague" : "ok"; }
        else if (c[0] === "Permit and inspections") { state[i] = soft ? "vague" : good ? "ok" : "no"; }
        else if (c[0] === "Hidden damage") { state[i] = good ? (/\$|rate|per (sq|hour|foot)/i.test(t.split(/\n/).filter(function (l) { return c[1].test(l); }).join(" ")) ? "ok" : "vague") : "no"; }
        else { state[i] = good ? "ok" : soft ? "vague" : "no"; }
      });
      if (!t.trim()) { state = C.map(function () { return "no"; }); }
      paint(true);
    };
    $("bt-go").addEventListener("click", check);
    $("bt-sample").addEventListener("click", function () { $("bt-text").value = SAMPLE; $("bt-total").value = "16450"; $("bt-dep").value = "8225"; check(); });
    $("bt-copy").addEventListener("click", function () { copy($("bt-out"), this); });
  }

  /* ---- license finder: reads the table on the same page ---- */
  if ($("lictool")) {
    var tr = document.querySelectorAll("table.states tbody tr"), sel = $("lic-state"), lo = $("lic-out");
    sel.addEventListener("change", function () {
      lo.textContent = ""; lo.hidden = !sel.value;
      Array.prototype.forEach.call(tr, function (r) {
        if (r.cells[0].textContent !== sel.value) { return; }
        lo.appendChild(el("h3", sel.value)); var a = r.cells[2].querySelector("a"), type = r.cells[1].textContent;
        if (type !== "Not confirmed") { lo.appendChild(el("p", "What we confirmed: " + type.toLowerCase() + ".")); }
        if (a) { var b = el("a", "Open " + a.textContent, "btn2"); b.href = a.href; b.rel = "noopener"; b.target = "_blank"; lo.appendChild(b); }
        lo.appendChild(el("p", r.cells[3].textContent)); lo.appendChild(el("p", "Last checked Dec 2026. Not legal advice.", "small"));
      });
    });
  }

  /* ---- insurance certificate ---- */
  if ($("coitool")) {
    var norm = function (s) { return s.toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9 ]/g, " ").replace(/\b(llc|inc|incorporated|corp|corporation|co|company|ltd|the)\b/g, " ").replace(/\s+/g, " ").trim(); };
    $("c-go").addEventListener("click", function () {
      var out = $("c-out"), v = function (i) { return $(i).value; }, end = v("c-end"); out.textContent = ""; out.classList.add("on");
      var add = function (k, h, t) { var li = el("li", "", k); li.appendChild(el("b", h)); li.appendChild(el("p", t)); out.appendChild(li); };
      var a = norm(v("c-con")), b = norm(v("c-ins"));
      if (!a || !b) { add("vague", "Business name", "Type both names to compare them."); }
      else if (v("c-con").trim().toLowerCase() === v("c-ins").trim().toLowerCase()) { add("ok", "Business name", "The names match."); }
      else if (a === b) { add("vague", "Business name", "Close, but the ending is different (for example LLC). Ask which legal name is right and use it on the contract."); }
      else { add("no", "Business name", "These are different names. Ask the agent whether the company on your contract is the one insured."); }
      var date = function (name, d) {
        if (!d) { add("no", name, "No end date entered. Find it on the certificate or ask the agent."); return; }
        if (d < new Date().toISOString().slice(0, 10)) { add("no", name, "That date has passed. Ask for a current certificate."); return; }
        if (!end) { add("vague", name, "Add the day your job should end to check this."); return; }
        if (d < end) { add("vague", name, "It ends before your job does. Ask for proof of renewal before that date."); } else { add("ok", name, "The dates run past the end of your job."); }
      };
      date("General liability", v("c-gl"));
      if (v("c-wcs") === "y") { date("Workers' compensation", v("c-wc")); }
      else if (v("c-wcs") === "x") { add("vague", "Workers' compensation", "Ask for the exemption in writing, then ask your own insurance agent what happens if a worker is hurt."); }
      else { add("no", "Workers' compensation", "Not shown. Ask who is covered if someone is hurt in your home."); }
      if (v("c-how") === "a") { add("ok", "Where it came from", "Straight from the agent is what you want."); } else { add("vague", "Where it came from", "Ask the agent to send it to you directly. Look up the agency's number yourself."); }
      if (v("c-hold") === "y") { add("ok", "Certificate holder", "It is made out to you."); } else { add("vague", "Certificate holder", "Ask for one with your name and the job address."); }
    });
  }

  /* ---- lien waiver ---- */
  if ($("lientool")) {
    var lien = function () {
      var f = $("l-pay").value === "f", u = $("l-clr").value === "u", o = $("l-out"); o.textContent = "";
      o.appendChild(el("h3", (u ? "Unconditional" : "Conditional") + " waiver, " + (f ? "final" : "progress") + " payment"));
      o.appendChild(el("p", u ? "The money has arrived, so the signer can give up those rights without strings." : "Trade it for the check. It takes effect when the money arrives. Come back for the unconditional one after it clears."));
      o.appendChild(el("p", f ? "Collect one from the contractor, every sub and the main suppliers. Hold the last check until the final inspection passes." : "Match the amount and the through date to this payment only."));
    };
    $("l-pay").addEventListener("change", lien); $("l-clr").addEventListener("change", lien); lien();
  }

  /* ---- contract check and change order ---- */
  if ($("contool")) {
    $("contool").addEventListener("change", function () {
      var all = this.querySelectorAll("input"), miss = Array.prototype.filter.call(all, function (x) { return !x.checked; }).map(function (x) { return x.parentNode.querySelector("b").textContent.toLowerCase(); });
      $("con-sum").textContent = (all.length - miss.length) + " of " + all.length + " found" + (miss.length && miss.length < 8 ? ". Still to ask for: " + miss.join(", ") + "." : "");
    });
  }
  if ($("cotool")) {
    var co = function () {
      var v = function (i, d) { return $(i).value.trim() || d; }, p = num($("o-price")), t = num($("o-tot")), less = $("o-dir").value === "less", days = v("o-days", "0").replace(/\D/g, "") || "0";
      $("o-out").value = "CHANGE ORDER\nDate: " + new Date().toLocaleDateString("en-US") + "\n\nWork: " + v("o-what", "[describe the change]") + "\nReason: " + v("o-why", "[why it is needed]") + "\nPrice change: " + (p ? (less ? "minus " : "plus ") + usd(p) : "[amount]") + "\nContract price: " + (t && p ? usd(t) + " becomes " + usd(Math.max(0, less ? t - p : t + p)) : "[old price] becomes [new price]") + "\nExtra working days: " + days + "\n\nWork starts only after both of us approve this in writing.\n\nOwner: ______________   Contractor: ______________";
    };
    $("cotool").addEventListener("input", co); $("cotool").addEventListener("change", co); co();
    $("o-copy").addEventListener("click", function () { copy($("o-out"), this); });
  }
})();
