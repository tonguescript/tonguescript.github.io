// Generates everything that depends on data.js:
//   <slug>/index.html   prerendered page per entry (joke, pair, snippet in the HTML)
//   index.html          meta tags, JSON-LD and the crawlable "All languages" list
//   og/<slug>.png       link preview, 1200x630 (og/default.png for the home)
//   share/<slug>.png    vertical share card, 1080x1350 (share/default.png for the home and the fallback)
//   sitemap.xml, robots.txt, 404.html
// Usage: npm install && npx playwright install chromium && npm run build
// Adding an entry to data.js and running the build again is all it takes.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (f) => readFileSync(join(root, f), "utf8");
const write = (f, s) => writeFileSync(join(root, f), s);

// One source of truth: data.js is a plain browser script; evaluate it here.
const D = new Function(read("data.js") + "; return { ENTRIES, BASE_URL, SITE_NAME, TAGLINE, codeHtml, fileName, entryHeading };")();
const { ENTRIES, BASE_URL, SITE_NAME, TAGLINE, codeHtml, fileName, entryHeading } = D;
// slugs become folder names and URLs: they must be unique and URL-safe
{
  const seen = new Set();
  for (const e of ENTRIES) {
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(e.slug)) throw new Error(`slug not URL-safe: "${e.slug}" (${e.human})`);
    if (seen.has(e.slug)) throw new Error(`duplicate slug: "${e.slug}" (${e.human})`);
    seen.add(e.slug);
  }
  // every programming language appears once (case-insensitive, trimmed); the fallback entry's language counts too
  const langs = new Map();
  for (const e of ENTRIES) {
    const k = e.lang.trim().toLowerCase();
    if (langs.has(k)) throw new Error(`programming language used twice: "${e.lang.trim()}" (${langs.get(k)} and ${e.human})`);
    langs.set(k, e.human);
  }
}
const DOMAIN = new URL(BASE_URL).host + new URL(BASE_URL).pathname.replace(/\/$/, ""); // shown in the images
const entries = ENTRIES.filter((e) => !e.fallback); // the fallback has no page of its own: it shares the home URL
const SHARE_TAGLINE = "What programming language does your language compile to?";

const LOGO = "<svg class=\"logo\" viewBox=\"0 0 32 32\" aria-hidden=\"true\" focusable=\"false\"><rect width=\"32\" height=\"32\" rx=\"8\" fill=\"#FFD23F\"/><path d=\"M6 6.5 12.5 11 6 15.5M26 6.5 19.5 11 26 15.5\" fill=\"none\" stroke=\"#14161F\" stroke-width=\"2.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><g class=\"tongue\"><path d=\"M12.2 20.5h7.6v5a3.8 3.8 0 0 1-7.6 0z\" fill=\"#FF6FA8\" stroke=\"#14161F\" stroke-width=\"1.6\" stroke-linejoin=\"round\"/><rect x=\"15.2\" y=\"23\" width=\"1.6\" height=\"4.2\" rx=\".4\" fill=\"#14161F\"/></g><path d=\"M6.5 20.5Q16 24 25.5 20.5\" fill=\"none\" stroke=\"#14161F\" stroke-width=\"2.8\" stroke-linecap=\"round\"/></svg>";
const GH_REPO = "https://github.com/tonguescript/tonguescript.github.io";
const STARS = `<a class="stars" href="${GH_REPO}" target="_blank" rel="noopener" aria-label="Star ${SITE_NAME} on GitHub"><svg viewBox="0 0 16 16" width="20" height="20" aria-hidden="true" focusable="false"><path fill="currentColor" d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z"/></svg><span class="stars-label">Star</span><span class="stars-count" hidden></span></a>`;
const TROPHY = `<svg class="trophy" viewBox="0 0 32 32" width="30" height="30" aria-hidden="true" focusable="false"><path d="M9 5h14v8a7 7 0 0 1-14 0z" fill="#FFD23F" stroke="#14161F" stroke-width="2" stroke-linejoin="round"/><path d="M9 8H4.5c0 4 1.7 6 5 6.4M23 8h4.5c0 4-1.7 6-5 6.4" fill="none" stroke="#F2F4F8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M16 20v4M11 27.5h10M12.5 24h7v3.5h-7z" fill="#FF6FA8" stroke="#14161F" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const FOOTER = `<footer class="site-foot">
  <p class="ugly">${TROPHY}<span>I want to become the #1 ugliest website on the Internet</span></p>
  <p class="credit">a silly game by <a href="https://giolaga.com" target="_blank" rel="noopener">Giovanni Lagan\u00e0</a></p>
  ${STARS}
</footer>`;
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const ldJson = (o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, "\\u003c")}</script>`;
const today = new Date().toISOString().slice(0, 10);

// replace the text between two markers (markers stay)
function between(html, name, inner) {
  const a = `<!-- ${name}:start -->`, b = `<!-- ${name}:end -->`;
  const i = html.indexOf(a), j = html.indexOf(b);
  if (i < 0 || j < i) throw new Error(`${name} markers not found in index.html`);
  return html.slice(0, i + a.length) + "\n" + inner + (inner ? "\n" : "") + html.slice(j);
}
function mustReplace(html, from, to) {
  if (!html.includes(from)) throw new Error(`template changed, not found: ${from}`);
  return html.replace(from, () => to);
}

// ---- text built from data ----
function entryDesc(e) {
  const joke = e.joke.replace(/[.!\s]+$/, "");
  const head = `You speak ${e.human}, so you compile to ${e.lang}: ${joke}.`;
  const full = `${head} Find yours on ${SITE_NAME}.`;
  if (full.length <= 155) return full;
  if (head.length <= 155) return head;
  return head.slice(0, 154).replace(/[\s,.:;]+\S*$/, "") + "\u2026";
}

// ---- meta block (+ JSON-LD) ----
function metaBlock({ title, ogTitle, desc, url, img, alt, ld }) {
  return [
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(desc)}">`,
    `<meta property="og:type" content="website">`,
    `<meta property="og:site_name" content="${esc(SITE_NAME)}">`,
    `<meta property="og:title" content="${esc(ogTitle)}">`,
    `<meta property="og:description" content="${esc(desc)}">`,
    `<meta property="og:image" content="${img}">`,
    `<meta property="og:image:width" content="1200">`,
    `<meta property="og:image:height" content="630">`,
    `<meta property="og:image:alt" content="${esc(alt)}">`,
    `<meta property="og:url" content="${url}">`,
    `<link rel="canonical" href="${url}">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    `<meta name="twitter:title" content="${esc(ogTitle)}">`,
    `<meta name="twitter:description" content="${esc(desc)}">`,
    `<meta name="twitter:image" content="${img}">`,
    ldJson(ld),
  ].join("\n");
}

const AUTHOR = { "@type": "Person", name: "Giovanni Lagan\u00e0", url: "https://giolaga.com" };
const homeDesc = "A tiny game: pick the language you speak and find out which programming language it compiles to, with a joke and a code sample.";
const homeMeta = metaBlock({
  title: `${SITE_NAME}: ${TAGLINE.charAt(0).toLowerCase()}${TAGLINE.slice(1)}`,
  ogTitle: `${SITE_NAME}: ${TAGLINE}`,
  desc: homeDesc,
  url: BASE_URL,
  img: `${BASE_URL}og/default.png`,
  alt: `${SITE_NAME}. ${TAGLINE} A quiz that translates your spoken language into code.`,
  ld: {
    "@context": "https://schema.org",
    "@type": ["WebApplication", "Game"],
    name: SITE_NAME,
    url: BASE_URL,
    description: homeDesc,
    applicationCategory: "GameApplication",
    operatingSystem: "Any",
    browserRequirements: "Requires a web browser",
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    author: AUTHOR,
    inLanguage: "en",
    image: `${BASE_URL}og/default.png`,
  },
});

// ---- home: meta + crawlable list ----
const listHtml = `  <section class="all" id="all-languages">
    <h2>All languages</h2>
    <p>${esc(SITE_NAME)} is a tiny game: pick the language you speak and see which programming language it compiles to.</p>
    <p>Every language has a page with its verdict, a joke and a code sample, ready to share.</p>
    <ul class="alllist">
${entries.map((e) => `      <li><a href="/${e.slug}/">${esc(e.human)}</a></li>`).join("\n")}
    </ul>
  </section>`;

let home = read("index.html");
home = between(home, "meta", homeMeta);
home = between(home, "list", listHtml);
home = between(home, "stars-head", `    ${STARS}`);
home = between(home, "footer", FOOTER);
write("index.html", home);

// ---- entry pages: the home template with the card filled in ----
function entryPage(e) {
  const url = `${BASE_URL}${e.slug}/`;
  const desc = entryDesc(e);
  const title = `I speak ${e.human}, so I compile to ${e.lang}`;
  const meta = metaBlock({
    title: `${e.human} compiles to ${e.lang} | ${SITE_NAME}`,
    ogTitle: title,
    desc,
    url,
    img: `${BASE_URL}og/${e.slug}.png`,
    alt: `${e.human} compiles to ${e.lang}. ${e.joke}.`,
    ld: {
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: `${entryHeading(e)} | ${SITE_NAME}`,
      description: desc,
      url,
      inLanguage: "en",
      image: `${BASE_URL}og/${e.slug}.png`,
      isPartOf: { "@type": "WebApplication", name: SITE_NAME, url: BASE_URL },
    },
  });
  let h = between(home, "meta", meta);
  h = between(h, "list", ""); // the list lives on the home page
  h = between(h, "stars-head", ""); // the picker header is hidden here: the stars button lives in the footer
  h = mustReplace(h, 'href="style.css"', 'href="../style.css"');
  h = mustReplace(h, 'src="data.js"', 'src="../data.js"');
  h = mustReplace(h, 'src="app.js"', 'src="../app.js"');
  h = mustReplace(h, 'src="stars.js"', 'src="../stars.js"');
  h = mustReplace(h, "<body>", `<body data-entry="${e.slug}">`);
  // the picker is hidden here; its title stops being a heading so the page has one <h1>
  h = mustReplace(h, '<div class="wrap" id="picker">', '<div class="wrap" id="picker" hidden>');
  h = mustReplace(h, "<h1><svg", '<div class="brand"><svg');
  h = mustReplace(h, "Tonguescript</h1>", "Tonguescript</div>");
  h = mustReplace(h, '<main class="result" id="result" hidden>', '<main class="result" id="result">');
  // the card, prerendered (app.js hydrates it)
  h = mustReplace(h, '<h1 class="sr" id="r-h1"></h1>', `<h1 class="sr" id="r-h1">${esc(entryHeading(e))}</h1>`);
  h = mustReplace(h, '<h2 id="r-human" tabindex="-1"></h2>', `<h2 id="r-human" tabindex="-1">${esc(e.human)}</h2>`);
  h = mustReplace(h, '<span class="sr" id="r-lang-sr"></span>', `<span class="sr" id="r-lang-sr">${esc(e.lang)}</span>`);
  const fs = (78 / (e.lang.length * 0.5)).toFixed(1); // no-JS size; app.js fits it exactly
  h = mustReplace(h, '<span class="lang" id="r-lang-wrap">', `<span class="lang" id="r-lang-wrap" style="font-size:min(26cqi,${fs}cqi)">`);
  h = mustReplace(h, '<span class="hl" id="r-lang"></span><span class="caret" id="r-caret"></span>', `<span class="hl" id="r-lang">${esc(e.lang)}</span><span class="caret" id="r-caret" hidden></span>`);
  h = mustReplace(h, '<p class="joke" id="r-joke"></p>', `<p class="joke" id="r-joke">${esc(e.joke)}</p>`);
  h = mustReplace(h, '<div class="bar" id="r-file"></div>', `<div class="bar" id="r-file">${esc(fileName(e))}</div>`);
  h = mustReplace(h, '<pre id="r-code"></pre>', `<pre id="r-code">${codeHtml(e)}</pre>`);
  return h;
}
for (const e of entries) {
  mkdirSync(join(root, e.slug), { recursive: true });
  write(`${e.slug}/index.html`, entryPage(e));
}
console.log(`pages: ${entries.length}`);

// ---- sitemap, robots, 404 ----
const urls = [BASE_URL, ...entries.map((e) => `${BASE_URL}${e.slug}/`)];
write("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${esc(u)}</loc><lastmod>${today}</lastmod></url>`).join("\n")}\n</urlset>\n`);
write("robots.txt", `User-agent: *\nAllow: /\nSitemap: ${BASE_URL}sitemap.xml\n`);

const favicon = (home.match(/<link rel="icon"[^>]*>/) || [""])[0];
write("404.html", `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>404: page not found | ${esc(SITE_NAME)}</title>
<meta name="robots" content="noindex">
${favicon}
<link rel="stylesheet" href="/style.css">
</head>
<body>
<main class="wrap lost">
  <div class="brand">${LOGO}${esc(SITE_NAME)}</div>
  <p class="bigcode" aria-hidden="true">404</p>
  <h1 class="lost-title">Segmentation fault: this page does not exist in any language</h1>
  <div class="code" aria-label="Terminal output">
    <div class="bar">terminal</div>
    <pre><span class="ln">1</span>$ compile --language "this page"
<span class="ln">2</span>error: <span class="kw">unknown</span> language, nothing to compile to
<span class="ln">3</span>exit code 404</pre>
  </div>
  <p class="actions"><a class="btn" href="/">Pick a language</a></p>
</main>
${FOOTER}
<script src="/stars.js"></script>
</body>
</html>
`);

// ---- images ----
const css = `
:root{--cobalt:#2340D9;--paper:#F2F4F8;--ink:#14161F;--signal:#FFD23F;--muted:#5A6072;--code-bg:#1A1F36;--code-fg:#E6E9F2;--code-dim:#A9B0C8;
--display:"Avenir Next Condensed","Helvetica Neue","Arial Narrow",system-ui,sans-serif;
--body:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;
--mono:ui-monospace,"SF Mono",Menlo,Consolas,monospace}
*{box-sizing:border-box}
html,body{margin:0;background:var(--cobalt);font-family:var(--body);overflow:hidden}
.logo{display:block;flex:none}
.hl{background:linear-gradient(transparent 68%,var(--signal) 68%,var(--signal) 92%,transparent 92%);padding-right:.06em}
.kw{color:var(--signal)}
/* og 1200x630 */
.og,.og body{width:1200px;height:630px}
.og .frame{position:absolute;inset:36px}
.og .card{width:100%;height:100%;background:var(--paper);color:var(--ink);border:10px solid var(--ink);padding:34px 54px 30px;display:flex;flex-direction:column}
.og .small{margin:0;font-size:30px;color:var(--muted);line-height:1.2}
.og .human{align-self:flex-start;margin:2px 0 0;font-family:var(--display);font-weight:800;font-size:72px;line-height:1.05;letter-spacing:-.01em;white-space:nowrap}
.og .compile{margin-top:6px}
.og .lang{align-self:flex-start;display:block;white-space:nowrap;font-family:var(--display);font-weight:900;font-size:165px;line-height:1;letter-spacing:-.035em}
.og .joke{margin:18px 0 0;font-size:36px;line-height:1.28;max-width:1000px}
.og .foot{margin-top:auto;display:flex;justify-content:space-between;font-size:26px;color:var(--muted)}
.og .foot b{color:var(--ink)}
.og .dh{position:absolute;left:36px;top:40px;right:36px;color:var(--paper);font-family:var(--display);font-weight:900;font-size:190px;line-height:.98;letter-spacing:-.02em;display:flex;align-items:center;gap:.14em}
.og .dh .logo{width:.8em;height:.8em}
.og .dq{position:absolute;left:40px;top:250px;right:36px;color:var(--paper);font-family:var(--display);font-weight:700;font-size:64px;line-height:1.05}
.og .pills{position:absolute;left:36px;right:36px;bottom:92px;display:flex;flex-wrap:wrap;gap:14px}
.og .pill{background:var(--paper);color:var(--ink);font-weight:600;font-size:30px;border-radius:999px;padding:8px 26px}
.og .pill.y{background:var(--signal)}
.og .foot span{display:flex;align-items:center;gap:12px}.og .foot .logo{width:34px;height:34px}
.og .dfoot{position:absolute;left:36px;bottom:34px;font-size:30px;color:var(--paper)}
/* share 1080x1350 (4:5) */
.sh,.sh body{width:1080px;height:1350px}
.sh .frame{position:absolute;inset:40px}
.sh .card{width:100%;height:100%;background:var(--paper);color:var(--ink);border:12px solid var(--ink);padding:56px 64px 48px;display:flex;flex-direction:column}
.sh .small{margin:0;font-size:38px;color:var(--muted);line-height:1.2}
.sh .human{align-self:flex-start;margin:6px 0 0;font-family:var(--display);font-weight:800;font-size:130px;line-height:1.05;letter-spacing:-.01em;white-space:nowrap}
.sh .compile{margin-top:20px}
.sh .lang{align-self:flex-start;display:block;white-space:nowrap;font-family:var(--display);font-weight:900;font-size:270px;line-height:1.02;letter-spacing:-.035em}
.sh .joke{margin:30px 0 0;font-size:54px;line-height:1.26;font-weight:500}
.sh .code{margin-top:auto;background:var(--code-bg);color:var(--code-fg);font-family:var(--mono);font-size:32px;line-height:1.55}
.sh .code .bar{color:var(--code-dim);padding:10px 24px;font-size:26px;border-bottom:2px solid #343A5C}
.sh .code pre{margin:0;padding:18px 24px;white-space:pre-wrap;overflow-wrap:anywhere;font-family:inherit}
.sh .code .ln{display:inline-block;width:1.5em;color:var(--code-dim)}
.sh .foot{margin-top:30px;display:flex;justify-content:space-between;align-items:center;font-size:32px;color:var(--muted)}
.sh .foot b{color:var(--ink)}
.sh .foot span{display:flex;align-items:center;gap:14px;font-family:var(--display);font-weight:900;font-size:44px;color:var(--ink)}.sh .foot .logo{width:52px;height:52px}
/* share default */
.sd{position:absolute;inset:0;padding:96px 80px 72px;color:var(--paper);display:flex;flex-direction:column}
.sd .logo{width:220px;height:220px}
.sd .t{align-self:flex-start;font-family:var(--display);font-weight:900;font-size:270px;line-height:1;letter-spacing:-.025em;margin:36px 0 0;white-space:nowrap}
.sd .q{font-family:var(--display);font-weight:700;font-size:98px;line-height:1.06;margin:32px 0 0}
.sd .pills{margin-top:auto;display:flex;flex-wrap:wrap;gap:18px}
.sd .pill{background:var(--paper);color:var(--ink);font-weight:600;font-size:40px;border-radius:999px;padding:8px 34px}
.sd .pill.y{background:var(--signal)}
.sd .d{margin-top:44px;font-size:42px}
`;

const pillsHtml = ["German|Rust", "Italian|JavaScript", "Dutch|Python", "Klingon|Brainfuck"].map((p) => p.split("|").map((x, i) => `<span class="pill${i ? " y" : ""}">${x}</span>`).join("")).join("");

function ogHtml(e) {
  if (!e) {
    return `<div class="dh">${LOGO}<span>${esc(SITE_NAME)}</span></div><div class="dq">${esc(TAGLINE)}</div>
<div class="pills"><span class="pill">German</span><span class="pill y">Rust</span><span class="pill">Italian</span><span class="pill y">JavaScript</span><span class="pill">Dutch</span><span class="pill y">Python</span><span class="pill">Klingon</span><span class="pill y">Brainfuck</span></div>
<div class="dfoot">${DOMAIN}</div>`;
  }
  return `<div class="frame"><div class="card" id="card">
<p class="small">If you speak</p><h2 class="human" id="human">${esc(e.human)}</h2>
<p class="small compile">you compile to</p>
<span class="lang" id="lang"><span class="hl">${esc(e.lang)}</span></span>
<p class="joke" id="joke">${esc(e.joke)}</p>
<div class="foot"><span>${LOGO}${esc(SITE_NAME)}</span><b>${DOMAIN}</b></div>
</div></div>`;
}

function shareHtml(e) {
  if (!e) {
    return `<div class="sd">${LOGO}<div class="t" id="t">${esc(SITE_NAME)}</div><div class="q">${esc(SHARE_TAGLINE)}</div>
<div class="pills">${pillsHtml}</div><div class="d">${DOMAIN}</div></div>`;
  }
  return `<div class="frame"><div class="card" id="card">
<p class="small">If you speak</p><h2 class="human" id="human">${esc(e.human)}</h2>
<p class="small compile">you compile to</p>
<span class="lang" id="lang"><span class="hl">${esc(e.lang)}</span></span>
<p class="joke" id="joke">${esc(e.joke)}</p>
<div class="code" id="code"><div class="bar">${esc(fileName(e))}</div><pre>${codeHtml(e)}</pre></div>
<div class="foot"><span>${LOGO}${esc(SITE_NAME)}</span><b>${DOMAIN}</b></div>
</div></div>`;
}

// shrink the big names to the card width, then shrink the joke if the card overflows
const fit = ({ langSize, humanSize, jokeSize, jokeMin, pad }) => {
  const t = document.getElementById("t");
  if (t) { let s = 270; while (t.getBoundingClientRect().width > 920 && s > 80) { s -= 4; t.style.fontSize = s + "px"; } return { ok: true }; }
  const card = document.getElementById("card");
  if (!card) return { ok: true };
  const lang = document.getElementById("lang"), human = document.getElementById("human"), joke = document.getElementById("joke");
  const avail = card.clientWidth - pad - 20;
  let s = langSize;
  while (lang.firstChild.getBoundingClientRect().width > avail && s > 60) { s -= 2; lang.style.fontSize = s + "px"; }
  let h = humanSize;
  while (human.getBoundingClientRect().width > avail && h > 30) { h -= 2; human.style.fontSize = h + "px"; }
  let j = jokeSize;
  while (card.scrollHeight > card.clientHeight && j > jokeMin) { j -= 1; joke.style.fontSize = j + "px"; }
  // still too tall: take it out of the big name before touching the joke any further
  while (card.scrollHeight > card.clientHeight && s > 60) { s -= 4; lang.style.fontSize = s + "px"; }
  return { ok: card.scrollHeight <= card.clientHeight, s, j };
};

mkdirSync(join(root, "og"), { recursive: true });
mkdirSync(join(root, "share"), { recursive: true });
const browser = await chromium.launch();
async function render(kind, e, out, w, h, params) {
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  const body = kind === "og" ? ogHtml(e) : shareHtml(e);
  await page.setContent(`<!doctype html><html class="${kind === "og" ? "og" : "sh"}"><meta charset="utf-8"><style>${css}</style><body>${body}</body></html>`);
  await page.evaluate(() => document.fonts.ready);
  const r = await page.evaluate(fit, params);
  if (!r.ok) console.warn(`overflow in ${out}`);
  await page.screenshot({ path: join(root, out), clip: { x: 0, y: 0, width: w, height: h } });
  await page.close();
}
for (const e of [null, ...entries]) {
  const name = e ? e.slug : "default";
  await render("og", e, `og/${name}.png`, 1200, 630, { langSize: 165, humanSize: 72, jokeSize: 36, jokeMin: 24, pad: 108 });
  await render("share", e, `share/${name}.png`, 1080, 1350, { langSize: 270, humanSize: 130, jokeSize: 54, jokeMin: 44, pad: 128 });
}
await browser.close();
console.log(`images: ${entries.length + 1} og + ${entries.length + 1} share`);
