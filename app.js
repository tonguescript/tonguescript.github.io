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

  function fit() {
    var el = $("r-lang"), wrap = $("r-lang-wrap"), card = $("card");
    wrap.style.fontSize = "";
    var avail = card.clientWidth - parseFloat(getComputedStyle(card).paddingLeft) * 2 - parseFloat(getComputedStyle(card).borderLeftWidth) * 2;
    var size = parseFloat(getComputedStyle(wrap).fontSize), guard = 0;
    el.textContent = current.lang;
    while (el.parentNode.getBoundingClientRect().width > avail && size > 24 && guard++ < 60) { size -= 2; wrap.style.fontSize = size + "px"; }
  }

  function show(e, push, hydrate) {
    current = e;
    clearInterval(timer);
    $("r-h1").textContent = entryHeading(e);
    $("r-human").textContent = e.human;
    $("r-lang-sr").textContent = e.lang;
    $("r-joke").textContent = e.joke;
    $("r-file").textContent = fileName(e);
    $("r-code").innerHTML = codeHtml(e);
    picker.hidden = true; result.hidden = false;
    if (!pinned) document.title = e.human + " compiles to " + e.lang;
    if (push && location.hash !== "#" + e.slug) history.replaceState(null, "", "#" + e.slug);
    $("copied").textContent = "";
    closeShare(false);
    preloadShare(e);
    fit();
    var name = e.lang, span = $("r-lang"), caret = $("r-caret");
    if (reduce.matches || hydrate) { span.textContent = name; caret.hidden = true; }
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
    clearInterval(timer); current = null; shareFile = shareBlobPromise = null;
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
  // share image: loaded when the card opens (never at click time, so the click keeps its user gesture on iOS)
  var shareFile = null, shareBlobPromise = null;
  function shareImgPath(e) { return "/share/" + shareSlug(e) + ".png"; }
  function shareImgName(e) { return "tonguescript-" + shareSlug(e) + ".png"; }
  function preloadShare(e) {
    shareFile = shareBlobPromise = null;
    if (!window.fetch || !window.File) return;
    var p = fetch(shareImgPath(e)).then(function (r) {
      if (!r.ok) throw new Error("share image " + r.status);
      return r.blob();
    });
    shareBlobPromise = p;
    p.then(function (blob) {
      if (current !== e) return;
      shareFile = new File([blob], shareImgName(e), { type: "image/png" });
    }, function () { if (current === e) shareBlobPromise = null; });
  }
  function svg(inner) { return '<svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true" focusable="false">' + inner + "</svg>"; }
  var INK = "#14161F";
  var enc = encodeURIComponent;
  var PROVIDERS = [
    { id: "linkedin", label: "LinkedIn", icon: svg('<path fill="#0A66C2" d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.5h4V21H3zM9.5 9.5h3.8v1.6h.06c.53-1 1.84-2 3.8-2 4.06 0 4.84 2.67 4.84 6.14V21h-4v-5.07c0-1.21-.02-2.77-1.69-2.77-1.69 0-1.95 1.32-1.95 2.68V21h-4z"/>'),
      buildHref: function (t, u) { return "https://www.linkedin.com/sharing/share-offsite/?url=" + enc(u); } },
    { id: "whatsapp", label: "WhatsApp", icon: svg('<path fill="#1FA855" d="M12 2.5a9.5 9.5 0 0 0-8.1 14.4L2.5 21.5l4.7-1.3A9.5 9.5 0 1 0 12 2.5z"/><path fill="#fff" d="M8.6 7.6c-.3.3-.6.9-.5 1.700.2 1.800 2.300 4.800 5.400 5.900.8.3 1.600.2 2-.2.300-.3.500-.8.400-1.100l-1.800-.9-.8.900c-1.200-.4-2.300-1.500-2.700-2.700l.8-.8-.8-1.800c-.3-.1-.9-.2-1.200.1z"/>'),
      buildHref: function (t, u) { return "https://wa.me/?text=" + enc(t) + "%20" + enc(u); } },
    { id: "telegram", label: "Telegram", icon: svg('<circle cx="12" cy="12" r="10" fill="#229ED9"/><path fill="#fff" d="M5.700 11.900l11.200-4.300c.5-.2 1 .1.800.9l-1.900 9c-.1.600-.5.800-1 .5l-2.900-2.100-1.400 1.400c-.2.200-.3.300-.6.300l.2-3 5.400-4.900c.2-.2 0-.3-.4-.1l-6.700 4.200-2.900-.9c-.6-.2-.6-.6.200-.9z"/>'),
      buildHref: function (t, u) { return "https://t.me/share/url?url=" + enc(u) + "&text=" + enc(t); } },
    { id: "x", label: "X", icon: svg('<path fill="' + INK + '" d="M17.8 3h3.1l-6.800 7.800L22 21h-6.200l-4.900-6.400L5.300 21H2.200l7.300-8.300L2 3h6.400l4.400 5.900zm-1.100 16.200h1.700L7.400 4.700H5.600z"/>'),
      buildHref: function (t, u) { return "https://x.com/intent/post?text=" + enc(t) + "&url=" + enc(u); } },
    { id: "facebook", label: "Facebook", icon: svg('<path fill="#1877F2" d="M12 2a10 10 0 0 0-1.600 19.900v-7H7.900V12h2.500V9.800c0-2.500 1.500-3.900 3.800-3.900 1.100 0 2.200.2 2.200.2v2.500h-1.300c-1.200 0-1.600.8-1.600 1.600V12h2.800l-.4 2.900h-2.300v7A10 10 0 0 0 12 2z"/>'),
      buildHref: function (t, u) { return "https://www.facebook.com/sharer/sharer.php?u=" + enc(u); } },
    { id: "reddit", label: "Reddit", icon: svg('<circle cx="12" cy="12" r="10" fill="#FF4500"/><ellipse cx="12" cy="13.500" rx="6" ry="4.200" fill="#fff"/><circle cx="17.200" cy="10.800" r="1.500" fill="#fff"/><circle cx="6.800" cy="10.800" r="1.500" fill="#fff"/><circle cx="16" cy="6.500" r="1.200" fill="#fff"/><path d="M12 9.300l.9-3.300 3.200.6" fill="none" stroke="#fff" stroke-width="1.100" stroke-linecap="round"/><circle cx="9.800" cy="13" r="1" fill="#FF4500"/><circle cx="14.200" cy="13" r="1" fill="#FF4500"/><path d="M9.800 15.500c1.300.9 3.100.9 4.400 0" fill="none" stroke="#FF4500" stroke-width="1" stroke-linecap="round"/>'),
      buildHref: function (t, u) { return "https://www.reddit.com/submit?url=" + enc(u) + "&title=" + enc(t); } },
    { id: "bluesky", label: "Bluesky", icon: svg('<path fill="#1185FE" d="M6.300 4.400C8.700 6.200 11.300 9.900 12 11.800c.7-1.900 3.300-5.600 5.700-7.400 1.700-1.300 4.500-2.300 4.500.9 0 .6-.4 5.400-.6 6.200-.8 2.700-3.600 3.400-6.100 3 4.400.7 5.500 3.200 3.100 5.600-4.600 4.600-6.600-1.200-7.100-2.700-.1-.3-.1-.4-.1-.3 0-.1 0 0-.1.300-.5 1.500-2.500 7.300-7.100 2.700-2.400-2.400-1.300-4.900 3.100-5.600-2.500.4-5.300-.3-6.100-3C1.800 10.700 1.400 5.900 1.400 5.300c0-3.200 2.800-2.200 4.500-.9z"/>'),
      buildHref: function (t, u) { return "https://bsky.app/intent/compose?text=" + enc(t) + "%20" + enc(u); } },
    { id: "threads", label: "Threads", icon: svg('<path fill="none" stroke="' + INK + '" stroke-width="2" stroke-linecap="round" d="M17.800 8.800C17 6 15 4.500 12 4.500c-3.600 0-5.700 2.700-5.700 7.500s2.100 7.500 5.700 7.500c3 0 4.900-1.500 4.900-3.800 0-2.300-2-3.400-4.700-3.200-2 .1-3.100 1.100-3.100 2.400 0 1.200 1 2.100 2.500 2.100 2.100 0 3.500-1.600 3.500-4.600v-.7c0-2.600-1.500-3.900-3.600-3.900-1.300 0-2.300.6-2.900 1.600"/>'),
      buildHref: function (t, u) { return "https://www.threads.net/intent/post?text=" + enc(t) + "%20" + enc(u); } },
    { id: "email", label: "Email", mail: true, icon: svg('<rect x="3" y="5.500" width="18" height="13" rx="1.500" fill="none" stroke="' + INK + '" stroke-width="2"/><path d="M3.500 7l8.500 6.500L20.500 7" fill="none" stroke="' + INK + '" stroke-width="2" stroke-linejoin="round"/>'),
      buildHref: function (t, u) { return "mailto:?subject=Tonguescript&body=" + enc(t) + "%20" + enc(u); } },
    { id: "copy", label: "Copy link", copy: true, kind: "row", icon: svg('<g fill="none" stroke="' + INK + '" stroke-width="2" stroke-linecap="round"><path d="M10 14a4 4 0 0 0 5.700 0l3.500-3.500a4 4 0 0 0-5.700-5.700l-1 1"/><path d="M14 10a4 4 0 0 0-5.700 0l-3.500 3.500a4 4 0 0 0 5.700 5.700l1-1"/></g>'),
      buildHref: function () { return ""; } }
  ];
  var IMG_ICON = svg('<g fill="none" stroke="' + INK + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3.500" y="4.500" width="17" height="15" rx="1.500"/><circle cx="9" cy="10" r="1.800"/><path d="M4 18l5-4.500 3.500 3 3-2.500 4.500 4"/></g>');
  var DOWNLOAD_ICON = svg('<g fill="none" stroke="' + INK + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7.500 10.500L12 15l4.500-4.500M5 19.500h14"/></g>');
  var SHARE_ICON = svg('<g fill="none" stroke="' + INK + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V4M7.500 8.500L12 4l4.500 4.500M5 13v6h14v-6"/></g>');

  var shareBtn = $("share"), panel = $("share-panel"), backdrop = $("share-backdrop");
  var copyTimer = null, copyItem = null, copyLabel = null;
  function panelOpen() { return !panel.hidden; }
  function items() { return Array.prototype.slice.call(panel.querySelectorAll(".shareitem")); }
  function mobile() { return window.matchMedia("(max-width: 600px)").matches; }

  function makeItem(tag, label, icon) {
    var el = document.createElement(tag);
    el.className = "shareitem";
    var ic = document.createElement("span"); ic.className = "shareicon"; ic.innerHTML = icon;
    var lb = document.createElement("span"); lb.className = "sharelabel"; lb.textContent = label;
    el.appendChild(ic); el.appendChild(lb);
    if (tag === "button") el.type = "button";
    return el;
  }

  function copyText(url) {
    function fallback() {
      return new Promise(function (resolve, reject) {
        var ta = document.createElement("textarea");
        ta.value = url; ta.setAttribute("readonly", ""); ta.style.cssText = "position:fixed;top:0;left:0;opacity:0";
        document.body.appendChild(ta); ta.select();
        var ok = false;
        try { ok = document.execCommand("copy"); } catch (err) { ok = false; }
        document.body.removeChild(ta);
        ok ? resolve() : reject(new Error("copy failed"));
      });
    }
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(url).catch(fallback);
    return fallback();
  }
  function copyImage() {
    var p = shareBlobPromise || fetch(shareImgPath(current)).then(function (r) { if (!r.ok) throw new Error("share image " + r.status); return r.blob(); });
    return navigator.clipboard.write([new ClipboardItem({ "image/png": p })]);
  }
  function flashCopied(item, msg, ok, live) {
    var lb = item.querySelector(".sharelabel");
    clearTimeout(copyTimer);
    if (!copyLabel) copyLabel = lb.textContent;
    lb.textContent = msg; item.classList.toggle("done", ok);
    $("copied").textContent = live || (ok ? "Copied!" : "Copy failed");
    copyTimer = setTimeout(function () {
      lb.textContent = copyLabel; copyLabel = null; item.classList.remove("done"); $("copied").textContent = "";
    }, 2000);
  }

  function makeRow(label, icon, sub) {
    var el = makeItem("button", label, icon);
    el.classList.add("row");
    if (sub) { var s = document.createElement("span"); s.className = "sharesub"; s.textContent = sub; el.appendChild(s); }
    return el;
  }
  function renderShare() {
    var u = shareUrl(current), t = shareText(current);
    panel.textContent = "";
    copyLabel = null; clearTimeout(copyTimer);
    var top = document.createElement("div"); top.className = "sharetop";
    var grid = document.createElement("div"); grid.className = "sharegrid";
    var bottom = document.createElement("div"); bottom.className = "sharebottom";
    var grab = document.createElement("span"); grab.className = "grab"; grab.setAttribute("aria-hidden", "true");
    panel.appendChild(grab); panel.appendChild(top); panel.appendChild(grid); panel.appendChild(bottom);
    var canCopyImg = !!(window.ClipboardItem && navigator.clipboard && navigator.clipboard.write);
    if (canCopyImg) {
      var ci = makeRow("Copy image", IMG_ICON);
      ci.dataset.provider = "copy-image";
      ci.addEventListener("click", function () {
        copyImage().then(function () { flashCopied(ci, "Image copied!", true, "Image copied!"); },
          function () { flashCopied(ci, "Copy failed", false, "Could not copy the image. Try Download image."); });
      });
      top.appendChild(ci);
    }
    var dl = makeItem("a", "Download image", DOWNLOAD_ICON);
    dl.classList.add("row");
    dl.href = shareImgPath(current); dl.setAttribute("download", shareImgName(current));
    dl.dataset.provider = "download-image";
    top.appendChild(dl);
    if (navigator.share) {
      var via = makeRow("Share via\u2026", SHARE_ICON);
      via.dataset.provider = "via";
      via.addEventListener("click", function () {
        var f = shareFile, ret = sharePayload(current, f, true);
        ret.then(function () { closeShare(false); }, function () {});
      });
      top.appendChild(via);
    }
    PROVIDERS.forEach(function (p) {
      var el;
      if (p.copy) {
        el = makeRow(p.label, p.icon, u.replace(/^https?:\/\//, ""));
        el.addEventListener("click", function () {
          copyText(u).then(function () { flashCopied(el, "Copied!", true); }, function () { flashCopied(el, "Copy failed", false); });
        });
      } else {
        el = makeItem("a", p.label, p.icon);
        el.href = p.buildHref(t, u);
        if (!p.mail) { el.target = "_blank"; el.rel = "noopener noreferrer"; }
        el.addEventListener("click", function () { if (!p.mail) closeShare(false); });
      }
      el.dataset.provider = p.id;
      (p.kind === "row" ? bottom : grid).appendChild(el);
    });
  }

  function place() {
    if (mobile()) { panel.style.top = panel.style.left = ""; return; }
    var m = 8, gap = 8, r = shareBtn.getBoundingClientRect();
    var vw = document.documentElement.clientWidth, vh = window.innerHeight;
    var w = panel.offsetWidth, h = panel.offsetHeight;
    var below = vh - r.bottom - gap - m, above = r.top - gap - m;
    var flip = h > below && above > below;
    var top = flip ? r.top - gap - h : r.bottom + gap;
    top = Math.max(m, Math.min(top, vh - h - m));
    var left = Math.max(m, Math.min(r.left, vw - w - m));
    panel.dataset.side = flip ? "above" : "below";
    panel.style.top = top + "px"; panel.style.left = left + "px";
  }

  function openShare() {
    renderShare();
    panel.classList.toggle("sheet", mobile());
    backdrop.classList.toggle("dim", mobile());
    backdrop.hidden = false; panel.hidden = false;
    shareBtn.setAttribute("aria-expanded", "true");
    place();
    var list = items(); if (list.length) list[0].focus({ preventScroll: true });
  }
  function closeShare(focusBtn) {
    if (!panelOpen()) return;
    panel.hidden = true; backdrop.hidden = true;
    shareBtn.setAttribute("aria-expanded", "false");
    if (focusBtn) shareBtn.focus();
  }
  // touch = coarse pointer or no hover; decided by media queries, never by user agent
  function isTouch() {
    return window.matchMedia("(pointer: coarse)").matches || window.matchMedia("(hover: none)").matches;
  }
  // native share with the image. Payload: files + text (url inside the text, a separate url field makes apps drop the file).
  // Resolves true when shared or cancelled, false when unavailable/failed (caller falls back to the panel).
  function nativeShare(e, file) {
    if (!navigator.share) return Promise.resolve(false);
    var text = shareText(e) + " " + shareUrl(e), data = null;
    try {
      if (file && navigator.canShare) {
        if (navigator.canShare({ files: [file], text: text })) data = { files: [file], text: text };
        else if (navigator.canShare({ files: [file] })) data = { files: [file] };
      }
      if (!data) return Promise.resolve(false);
      return Promise.resolve(navigator.share(data)).then(function () { return true; }, function (err) {
        return !!(err && err.name === "AbortError");
      });
    } catch (err) { return Promise.resolve(false); }
  }
  // used by "Share via...": native sheet with the image, text-only fallback when the image is not available
  function sharePayload(e, file, fromPanel) {
    return nativeShare(e, file).then(function (ok) {
      if (ok || !fromPanel || !navigator.share) return ok;
      return navigator.share({ title: "Tonguescript", text: shareText(e), url: shareUrl(e) }).then(function () { return true; }, function () { return true; });
    });
  }
  shareBtn.addEventListener("click", function () {
    if (panelOpen()) { closeShare(true); return; }
    var e = current;
    // desktop: always our panel. Touch: the system share sheet with the image straight away, panel as fallback.
    if (!isTouch()) { openShare(); return; }
    nativeShare(e, shareFile).then(function (ok) { if (!ok && current === e) openShare(); });
  });
  backdrop.addEventListener("click", function () { closeShare(true); });
  window.addEventListener("resize", function () { closeShare(false); });
  panel.addEventListener("keydown", function (ev) {
    var list = items(), i = list.indexOf(document.activeElement), n = list.length, to = -1;
    if (ev.key === "ArrowRight" || ev.key === "ArrowDown") to = (i + 1) % n;
    else if (ev.key === "ArrowLeft" || ev.key === "ArrowUp") to = (i - 1 + n) % n;
    else if (ev.key === "Home") to = 0;
    else if (ev.key === "End") to = n - 1;
    else if (ev.key === "Tab") to = ev.shiftKey ? (i <= 0 ? n - 1 : i - 1) : (i >= n - 1 ? 0 : i + 1);
    if (to >= 0) { ev.preventDefault(); list[to].focus(); }
  });
  document.addEventListener("keydown", function (ev) {
    if (ev.key !== "Escape" || result.hidden) return;
    if (panelOpen()) { ev.stopPropagation(); ev.preventDefault(); closeShare(true); } else hide(true);
  });
  function route() {
    if (pinned) return;
    var s = decodeURIComponent(location.hash.slice(1));
    if (s && bySlug[s]) { if (!current || current.slug !== s) show(bySlug[s], false); }
    else if (current) hide(false);
  }
  window.addEventListener("hashchange", route);
  window.addEventListener("resize", function () { if (current) fit(); });
  if (pinned && bySlug[pinned]) show(bySlug[pinned], false, true); else route();
})();
