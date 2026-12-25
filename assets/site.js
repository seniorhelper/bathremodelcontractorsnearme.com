/* Menu button on phones, and the email link put together in the browser. */
(function () {
  "use strict";
  var h = document.querySelector(".hx"), b = h && h.querySelector(".hx-menu"), n = h && h.querySelector(".hx-nav");
  document.documentElement.classList.add("js");
  if (b && n) {
    var set = function (o) { h.classList.toggle("open", o); b.setAttribute("aria-expanded", String(o)); };
    b.addEventListener("click", function () { set(!h.classList.contains("open")); });
    n.addEventListener("click", function (e) { if (e.target.closest("a")) { set(false); } });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && h.classList.contains("open")) { set(false); b.focus(); } });
  }
  Array.prototype.forEach.call(document.querySelectorAll("[data-mail]"), function (s) {
    var p = s.getAttribute("data-mail").split("|"), a = document.createElement("a"), t = p.join(String.fromCharCode(64));
    a.href = "mailto:" + t; a.textContent = t; s.textContent = ""; s.appendChild(a);
  });
})();
