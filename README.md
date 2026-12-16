# Tonguescript

What programming language is your language?

Pick a spoken language, get the programming language it matches, with a joke.

Play it: https://tonguescript.github.io/

## Try it locally

Open `index.html` in your browser, or serve the folder with any static server. There is nothing to build to play it.

## Regenerate pages and images

The per-language pages (`<language>/index.html`), the meta tags of the home page and the share images (`og/*.png`) are generated from `data.js` and `index.html`. The site address lives in one place: `BASE_URL` in `data.js` (the build and the browser code both read it). After changing `data.js` or `index.html`, run:

```
npm install
npx playwright install chromium
npm run build
```

Then commit the generated files: GitHub Pages serves them as they are.

## Hosting

The repo is `tonguescript/tonguescript.github.io`, a GitHub user site: GitHub Pages serves the repo root at https://tonguescript.github.io/ (no subfolder, so all paths are root-relative to the repo).

Disagree with a pairing? Open an issue or a PR.

A silly game by [Giovanni Laganà](https://giolaga.com).
