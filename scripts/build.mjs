// Generates the per-entry pages (<slug>/index.html) and the social preview
// images (og/<slug>.png, og/default.png).
// Usage: npm install && npm run build   (needs Playwright's Chromium: npx playwright install chromium)
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (f) => readFileSync(join(root, f), "utf8");

// One source of truth: data.js is a plain browser script; evaluate it here.
const { ENTRIES, BASE_URL, SITE_NAME, TAGLINE } = new Function(read("data.js") + "; return { ENTRIES, BASE_URL, SITE_NAME, TAGLINE };")();
const DOMAIN = new URL(BASE_URL).host + new URL(BASE_URL).pathname.replace(/\/$/, ""); // shown in the images
const entries = ENTRIES.filter((e) => !e.fallback); // the fallback has no page of its own: it shares the home URL

const LOGO = "<svg class=\"logo\" viewBox=\"0 0 32 32\" aria-hidden=\"true\" focusable=\"false\"><rect width=\"32\" height=\"32\" rx=\"8\" fill=\"#FFD23F\"/><path d=\"M6 6.5 12.5 11 6 15.5M26 6.5 19.5 11 26 15.5\" fill=\"none\" stroke=\"#14161F\" stroke-width=\"2.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><g class=\"tongue\"><path d=\"M12.2 20.5h7.6v5a3.8 3.8 0 0 1-7.6 0z\" fill=\"#FF6FA8\" stroke=\"#14161F\" stroke-width=\"1.6\" stroke-linejoin=\"round\"/><rect x=\"15.2\" y=\"23\" width=\"1.6\" height=\"4.2\" rx=\".4\" fill=\"#14161F\"/></g><path d=\"M6.5 20.5Q16 24 25.5 20.5\" fill=\"none\" stroke=\"#14161F\" stroke-width=\"2.8\" stroke-linecap=\"round\"/></svg>";
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// ---- entry pages: index.html with its meta block swapped ----
let home = read("index.html");
const start = home.indexOf("<!-- meta:start -->");
const end = home.indexOf("<!-- meta:end -->") + "<!-- meta:end -->".length;
if (start < 0 || end < start) throw new Error("meta markers not found in index.html");

// the home page meta is generated too, so BASE_URL (data.js) is the only place the address lives
function metaBlock({ title, ogTitle, desc, url, img, alt }) {
  return [
    "<!-- meta:start -->",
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
    "<!-- meta:end -->",
  ].join("\n");
}
const homeMeta = metaBlock({
  title: `${SITE_NAME}: ${TAGLINE.charAt(0).toLowerCase()}${TAGLINE.slice(1)}`,
  ogTitle: `${SITE_NAME}: ${TAGLINE}`,
  desc: "Pick a language and I'll translate it into code.",
  url: BASE_URL,
  img: `${BASE_URL}og/default.png`,
  alt: `${SITE_NAME}. ${TAGLINE} A quiz that translates your spoken language into code.`,
});
home = home.slice(0, start) + homeMeta + home.slice(end);
writeFileSync(join(root, "index.html"), home);

function entryPage(e) {
  const url = `${BASE_URL}${e.slug}/`;
  const img = `${BASE_URL}og/${e.slug}.png`;
  const title = `I speak ${e.human}, so I compile to ${e.lang}`;
  const desc = e.joke;
  const alt = `${e.human} compiles to ${e.lang}. ${e.joke}.`;
  const meta = metaBlock({ title: `${e.human} compiles to ${e.lang} | ${SITE_NAME}`, ogTitle: title, desc, url, img, alt });
  return (home.slice(0, start) + meta + home.slice(end))
    .replace('href="style.css"', 'href="../style.css"')
    .replace('src="data.js"', 'src="../data.js"')
    .replace('src="app.js"', 'src="../app.js"')
    .replace("<body>", `<body data-entry="${e.slug}">`);
}

for (const e of entries) {
  mkdirSync(join(root, e.slug), { recursive: true });
  writeFileSync(join(root, e.slug, "index.html"), entryPage(e));
}
console.log(`pages: ${entries.length}`);

// ---- OG images ----
const css = `
:root{--cobalt:#2340D9;--paper:#F2F4F8;--ink:#14161F;--signal:#FFD23F;--muted:#5A6072;
--display:"Avenir Next Condensed","Helvetica Neue","Arial Narrow",system-ui,sans-serif;
--body:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
*{box-sizing:border-box}
html,body{margin:0;width:1200px;height:630px;background:var(--cobalt);font-family:var(--body);overflow:hidden}
.frame{position:absolute;inset:36px}
.card{width:100%;height:100%;background:var(--paper);color:var(--ink);border:10px solid var(--ink);padding:34px 54px 30px;display:flex;flex-direction:column}
.small{margin:0;font-size:30px;color:var(--muted);line-height:1.2}
.human{align-self:flex-start;margin:2px 0 0;font-family:var(--display);font-weight:800;font-size:72px;line-height:1.05;letter-spacing:-.01em;white-space:nowrap}
.compile{margin-top:6px}
.lang{align-self:flex-start;display:block;white-space:nowrap;font-family:var(--display);font-weight:900;font-size:165px;line-height:1;letter-spacing:-.035em}
.hl{background:linear-gradient(transparent 68%,var(--signal) 68%,var(--signal) 92%,transparent 92%);padding-right:.06em}
.joke{margin:18px 0 0;font-size:36px;line-height:1.28;max-width:1000px}
.foot{margin-top:auto;display:flex;justify-content:space-between;font-size:26px;color:var(--muted)}
.foot b{color:var(--ink)}
/* default image */
.d{padding:0 0 0 0}
.dh{position:absolute;left:36px;top:40px;right:36px;color:var(--paper);font-family:var(--display);font-weight:900;font-size:190px;line-height:.98;letter-spacing:-.02em}
.dq{position:absolute;left:40px;top:250px;right:36px;color:var(--paper);font-family:var(--display);font-weight:700;font-size:64px;line-height:1.05}
.dh .hl{color:var(--paper)}
.pills{position:absolute;left:36px;right:36px;bottom:92px;display:flex;flex-wrap:wrap;gap:14px}
.pill{background:var(--paper);color:var(--ink);font-weight:600;font-size:30px;border-radius:999px;padding:8px 26px}
.pill.y{background:var(--signal)}
.logo{display:block;flex:none}
.dh{display:flex;align-items:center;gap:.14em}.dh .logo{width:.8em;height:.8em}
.foot span{display:flex;align-items:center;gap:12px}.foot .logo{width:34px;height:34px}
.dfoot{position:absolute;left:36px;bottom:34px;font-size:30px;color:var(--paper)}
`;

function ogHtml(e) {
  if (!e) {
    return `<style>${css}</style><div class="dh">${LOGO}<span>${esc(SITE_NAME)}</span></div><div class="dq">${esc(TAGLINE)}</div>
<div class="pills"><span class="pill">German</span><span class="pill y">Rust</span><span class="pill">Italian</span><span class="pill y">JavaScript</span><span class="pill">Dutch</span><span class="pill y">Python</span><span class="pill">Klingon</span><span class="pill y">Brainfuck</span></div>
<div class="dfoot">${DOMAIN}</div>`;
  }
  return `<style>${css}</style><div class="frame"><div class="card" id="card">
<p class="small">If you speak</p><h2 class="human" id="human">${esc(e.human)}</h2>
<p class="small compile">you compile to</p>
<span class="lang" id="lang"><span class="hl">${esc(e.lang)}</span></span>
<p class="joke" id="joke">${esc(e.joke)}</p>
<div class="foot"><span>${LOGO}${esc(SITE_NAME)}</span><b>${DOMAIN}</b></div>
</div></div>`;
}

// shrink the big name to the card width, then shrink the joke if the card overflows
const fit = () => {
  const card = document.getElementById("card");
  if (!card) return { ok: true };
  const lang = document.getElementById("lang"), human = document.getElementById("human"), joke = document.getElementById("joke");
  const avail = card.clientWidth - 108 - 20;
  let s = 165;
  while (lang.firstChild.getBoundingClientRect().width > avail && s > 60) { s -= 2; lang.style.fontSize = s + "px"; }
  let h = 72;
  while (human.getBoundingClientRect().width > avail && h > 30) { h -= 2; human.style.fontSize = h + "px"; }
  let j = 36;
  while (card.scrollHeight > card.clientHeight && j > 24) { j -= 1; joke.style.fontSize = j + "px"; }
  return { ok: card.scrollHeight <= card.clientHeight, s, j };
};

mkdirSync(join(root, "og"), { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
for (const e of [null, ...entries]) {
  const name = e ? e.slug : "default";
  await page.setContent(`<!doctype html><meta charset="utf-8"><body>${ogHtml(e)}</body>`);
  await page.evaluate(() => document.fonts.ready);
  const r = await page.evaluate(fit);
  if (!r.ok) console.warn(`overflow in ${name}`);
  await page.screenshot({ path: join(root, "og", `${name}.png`), clip: { x: 0, y: 0, width: 1200, height: 630 } });
}
await browser.close();
console.log(`images: ${entries.length + 1}`);
