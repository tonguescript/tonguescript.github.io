/* Fills the star count of the GitHub button(s). The button itself is static HTML;
   this only adds the number. Any failure leaves the button without a number. */
(function () {
  "use strict";
  var API = "https://api.github.com/repos/tonguescript/tonguescript.github.io";
  var KEY = "tonguescript-stars", TTL = 10 * 60 * 1000;

  function valid(n) { return typeof n === "number" && isFinite(n) && n >= 0 && Math.floor(n) === n; }
  function trim(v) { return v % 1 ? v.toFixed(1) : String(v); }
  function format(n) {
    if (n < 1000) return String(n);
    var k = Math.round(n / 100) / 10;
    if (k < 1000) return trim(k) + "k";
    return trim(Math.round(n / 100000) / 10) + "M";
  }
  function show(n) {
    var els = document.querySelectorAll(".stars-count");
    for (var i = 0; i < els.length; i++) { els[i].textContent = format(n); els[i].hidden = false; }
  }
  function cached() {
    try {
      var c = JSON.parse(sessionStorage.getItem(KEY));
      if (c && valid(c.n) && typeof c.t === "number" && Date.now() - c.t >= 0 && Date.now() - c.t < TTL) return c.n;
    } catch (e) {}
    return null;
  }
  function store(n) { try { sessionStorage.setItem(KEY, JSON.stringify({ n: n, t: Date.now() })); } catch (e) {} }

  if (!document.querySelector(".stars-count")) return;
  var hit = cached();
  if (hit !== null) { show(hit); return; }
  if (!window.fetch) return;
  fetch(API).then(function (r) { if (!r.ok) throw new Error("github " + r.status); return r.json(); })
    .then(function (j) { var n = j && j.stargazers_count; if (valid(n)) { store(n); show(n); } })
    .catch(function () {});
})();
