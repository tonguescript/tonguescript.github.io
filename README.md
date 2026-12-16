# What programming language is your language?

Pick a spoken language, get the programming language it matches, with a joke.

## Try it

Open `index.html` in your browser, or serve the folder with any static server. There is nothing to build to play it.

## Regenerate pages and images

The per-language pages (`<language>/index.html`) and the share images (`og/*.png`) are generated from `data.js` and `index.html`. After changing either, run:

```
npm install
npx playwright install chromium
npm run build
```

Then commit the generated files: GitHub Pages serves them as they are.

Disagree with a pairing? Open an issue or a PR.

Play it: https://giolaga.com/what-language-are-you/

A silly game by [Giovanni Laganà](https://giolaga.com).
