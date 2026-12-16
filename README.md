# Tonguescript

What programming language is your language?

Pick a spoken language, get the programming language it matches, with a joke.

Play it: https://tonguescript.github.io/

## Try it locally

Open `index.html` in your browser, or serve the folder with any static server. There is nothing to build to play it. (Locally, the share image is fetched from `/share/`, so serve the folder rather than opening the file.)

## Regenerate pages and images

Everything that depends on the list of languages is generated from `data.js`, so adding a language means adding one entry there and running the build:

- `<language>/index.html`: a page per language, with the verdict, joke and code sample written into the HTML (works without JavaScript), its own title, description, canonical URL and JSON-LD
- a footer (the "ugliest website" line, the credit and the GitHub Star button) on the home, every language page and the 404; the Star button on the home also sits in the header. The count is filled in by `stars.js` from the public GitHub API (cached for 10 minutes in `sessionStorage`; no number is shown if the request fails)
- `index.html`: the meta tags, the JSON-LD and the crawlable "All languages" list (between the marker comments)
- `og/<language>.png`: link preview, 1200x630
- `share/<language>.png`: vertical 4:5 card for feeds, 1080x1350 (the Share button sends it on phones and offers Copy image and Download image elsewhere)
- `sitemap.xml`, `robots.txt`, `404.html`

Each programming language may appear only once in `data.js`: the build fails with a clear message on a repeated language (case-insensitive) or a repeated slug.

The site address lives in one place: `BASE_URL` in `data.js` (the build and the browser code both read it). Then run:

```
npm install
npx playwright install chromium
npm run build
```

Then commit the generated files: GitHub Pages serves them as they are. The build is idempotent: running it twice changes nothing except the `lastmod` dates in the sitemap.

## Hosting

The repo is `tonguescript/tonguescript.github.io`, a GitHub user site: GitHub Pages serves the repo root at https://tonguescript.github.io/ (no subfolder, so all paths are root-relative to the repo).

Disagree with a pairing? Open an issue or a PR.

A silly game by [Giovanni Laganà](https://giolaga.com).
