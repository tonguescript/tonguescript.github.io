(function () {
  "use strict";

  // data comes from data.js (ENTRIES, ENTRY_BY_SLUG, LANG_DATA, BASE_URL, SITE_NAME, TAGLINE)
  var entries = ENTRIES, bySlug = ENTRY_BY_SLUG;
  var pinned = document.body.getAttribute("data-entry") || "";

  var $ = function (id) { return document.getElementById(id); };
  var picker = $("picker"), result = $("result"), groupsEl = $("groups"), q = $("q");
  var nomatch = $("nomatch"), statusEl = $("status");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  var lastTile = null, timer = null, current = null;

  // build picker
  var groupEls = [];
  LANG_DATA.forEach(function (grp) {
    var sec = document.createElement("section");
    sec.className = "group";
    var h = document.createElement("h2"); h.textContent = grp.g; sec.appendChild(h);
    var ul = document.createElement("ul"); ul.className = "tiles";
    var btns = [];
    entries.filter(function (e) { return e.group === grp.g; }).forEach(function (e) {
      var li = document.createElement("li");
      var b = document.createElement("button");
      b.type = "button"; b.className = "tile" + (e.fallback ? " fallback" : "");
      b.textContent = e.human; b.dataset.slug = e.slug;
      li.appendChild(b); ul.appendChild(li); btns.push({ li: li, e: e });
    });
    sec.appendChild(ul); groupsEl.appendChild(sec);
    groupEls.push({ sec: sec, btns: btns });
  });

  function norm(s) { return s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""); }
  function filter() {
    var t = norm(q.value.trim()), total = 0;
    groupEls.forEach(function (g) {
      var n = 0;
      g.btns.forEach(function (x) {
        var show = !t || norm(x.e.human).indexOf(t) !== -1;
        x.li.hidden = !show; if (show) n++;
      });
      g.sec.hidden = n === 0; total += n;
    });
    nomatch.hidden = total !== 0;
    statusEl.textContent = total === 0 ? "No language found." : total + (total === 1 ? " language found." : " languages found.");
  }
  q.addEventListener("input", filter);

  var KW = /\b(let|const|val|if|raise|puts|unless|class|public|private|go|def|defun|print|echo|DISPLAY|STOP|RUN|summary|module|string|int|implicit|times)\b/g;
  function esc(s) { return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }

  function fit() {
    var el = $("r-lang"), wrap = $("r-lang-wrap"), card = $("card");
    wrap.style.fontSize = "";
    var avail = card.clientWidth - parseFloat(getComputedStyle(card).paddingLeft) * 2 - parseFloat(getComputedStyle(card).borderLeftWidth) * 2;
    var size = parseFloat(getComputedStyle(wrap).fontSize), guard = 0;
    el.textContent = current.lang;
    while (el.parentNode.getBoundingClientRect().width > avail && size > 24 && guard++ < 60) { size -= 2; wrap.style.fontSize = size + "px"; }
  }

  function show(e, push) {
    current = e;
    clearInterval(timer);
    $("r-human").textContent = e.human;
    $("r-lang-sr").textContent = e.lang;
    $("r-joke").textContent = e.joke;
    $("r-file").textContent = e.slug.replace(/-/g, "_").slice(0, 18) + "." + e.ext;
    $("r-code").innerHTML = e.code.map(function (l, i) {
      return '<span class="ln">' + (i + 1) + '</span>' + esc(l).replace(KW, '<span class="kw">$1</span>');
    }).join("\n");
    picker.hidden = true; result.hidden = false;
    if (!pinned) document.title = e.human + " compiles to " + e.lang;
    if (push && location.hash !== "#" + e.slug) history.replaceState(null, "", "#" + e.slug);
    $("copied").textContent = "";
    closeShare(false);
    fit();
    var name = e.lang, span = $("r-lang"), caret = $("r-caret");
    if (reduce.matches) { span.textContent = name; caret.hidden = true; }
    else {
      caret.hidden = false; span.textContent = "";
      var i = 0, step = Math.max(40, Math.min(70, 600 / name.length));
      timer = setInterval(function () {
        i++; span.textContent = name.slice(0, i);
        if (i >= name.length) clearInterval(timer);
      }, step);
    }
    $("r-human").focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }

  function hide(restore) {
    if (pinned) { location.href = "../"; return; }
    closeShare(false);
    clearInterval(timer); current = null;
    result.hidden = true; picker.hidden = false;
    document.title = SITE_NAME + ": " + TAGLINE.charAt(0).toLowerCase() + TAGLINE.slice(1);
    if (location.hash) history.replaceState(null, "", location.pathname + location.search);
    if (restore) {
      if (lastTile && document.body.contains(lastTile) && !lastTile.closest("[hidden]")) lastTile.focus();
      else q.focus();
    }
  }

  document.addEventListener("click", function (ev) {
    var b = ev.target.closest && ev.target.closest(".tile");
    if (!b) return;
    lastTile = b; show(bySlug[b.dataset.slug], true);
  });
  $("retry").addEventListener("click", function () { hide(true); });
  // sharing: always the canonical per-entry page, never the hash URL
  function shareUrl(e) { return e.fallback ? BASE_URL : BASE_URL + e.slug + "/"; }
  function shareText(e) {
    return e.fallback
      ? "My language isn't on the list, so I compile to HTML. What about you?"
      : "I speak " + e.human + ", so I compile to " + e.lang + ". What about you?";
  }
  var shareBtn = $("share"), shareRow = $("share-row");
  function closeShare(focusBtn) {
    if (shareRow.hidden) return;
    shareRow.hidden = true; shareBtn.setAttribute("aria-expanded", "false");
    if (focusBtn) shareBtn.focus();
  }
  function openShare() {
    var u = shareUrl(current), t = shareText(current);
    $("share-li").href = "https://www.linkedin.com/sharing/share-offsite/?url=" + encodeURIComponent(u);
    $("share-wa").href = "https://wa.me/?text=" + encodeURIComponent(t + " " + u);
    $("share-x").href = "https://twitter.com/intent/tweet?text=" + encodeURIComponent(t) + "&url=" + encodeURIComponent(u);
    shareRow.hidden = false; shareBtn.setAttribute("aria-expanded", "true");
  }
  shareBtn.addEventListener("click", function () {
    if (!shareRow.hidden) { closeShare(false); return; }
    var touch = window.matchMedia("(pointer: coarse)").matches;
    if (navigator.share && touch) {
      navigator.share({ title: shareText(current).replace(/\. What about you\?$/, "").replace(/ What about you\?$/, ""), text: shareText(current), url: shareUrl(current) })
        .catch(function (err) { if (!err || err.name !== "AbortError") openShare(); });
    } else openShare();
  });

  $("copy").addEventListener("click", function () {
    var url = shareUrl(current), out = $("copied");
    try {
      navigator.clipboard.writeText(url).then(function () { out.textContent = "Link copied"; },
        function () { out.textContent = "Copy failed: copy the address from the browser bar."; });
    } catch (err) { out.textContent = "Copy failed: copy the address from the browser bar."; }
  });
  document.addEventListener("keydown", function (ev) {
    if (ev.key !== "Escape" || result.hidden) return;
    if (!shareRow.hidden) closeShare(true); else hide(true);
  });
  function route() {
    if (pinned) return;
    var s = decodeURIComponent(location.hash.slice(1));
    if (s && bySlug[s]) { if (!current || current.slug !== s) show(bySlug[s], false); }
    else if (current) hide(false);
  }
  window.addEventListener("hashchange", route);
  window.addEventListener("resize", function () { if (current) fit(); });
  if (pinned && bySlug[pinned]) show(bySlug[pinned], false); else route();
})();
