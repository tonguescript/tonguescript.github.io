<p align="center"><img src="assets/logo.svg" width="120" alt="Tonguescript logo"></p>

# Tonguescript

Pick a human language. Get the programming language it secretly is.

**Play: https://tonguescript.github.io/**

- German compiles to Rust. The compiler yells, but it's perfect.
- Japanese is C++. Three alphabets, three paradigms, politeness levels like private/protected.
- Italian is JavaScript. Expressive, full of exceptions, works even when it shouldn't.
- Pirate is R. Arrr. Obviously.

## Disagree?

Your language is wrong? Open an issue.
Your language is missing? Open a PR to `data.js` and run `npm run build`.

## Build

Everything (language pages, share cards, sitemap) is generated from `data.js`:

```
npm install
npx playwright install chromium
npm run build
```

Commit the generated files: GitHub Pages serves them as they are. Each programming language may appear only once in `data.js`.

---

Built with love and zero respect for linguistics by [Giovanni Laganà](https://giolaga.com). Currently competing for the #1 ugliest website on the Internet.
