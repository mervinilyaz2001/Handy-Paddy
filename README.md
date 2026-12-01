# Handy Paddy Renovations website

Concept website for Handy Paddy Renovations, a handyman and renovation business in Ferrybank, Arklow, Co. Wicklow.

**Idea:** Arklow's handyman for the jobs you keep putting off. Visitors build a list of jobs by tapping a cutaway house, and send the whole list to Paddy for one straight price.

The research behind it (every profile found, the reviews, competitors, keyword targets and recommendations) is in [`docs/research.md`](docs/research.md).

## What's in it

```
index.html              the page
privacy.html            privacy policy
css/styles.css          all styles (self-hosted fonts, no frameworks)
js/config.js            THE ONLY FILE TO EDIT: contact details, hours, reviews, areas, switches
js/main.js              list builder, cutaway steps, map, opening hours, quote form
assets/                 fonts, favicon, Apple icon, social share image
tools/build-preview.js  bundles everything into one file: preview/handy-paddy-preview.html
tools/og-card.html      source for assets/og-image.png
```

No build step and no dependencies. Open `index.html` through any web server, or push to GitHub Pages.

## Sections

1. Poster hero: giant HANDY PADDY with a tape measure woven through the letters (it pulls out of its case on load), a review sticker, and the headline "Arklow's handyman for the jobs you keep putting off."
2. Tape-measure trust strip
3. The problem: too small for a builder, too fiddly for a Saturday
4. **Build your list**: 14 jobs on a cutaway house, plus your own jobs, saved in the browser
5. Services: fix-ups and makeovers
6. **Six-layer room makeover cutaway**, based on a real customer review
7. Reviews (real, from public listings) and the 5.0 Google rating
8. How it works
9. Areas map of Arklow and the towns around it
10. FAQ
11. Quote form with the list beside it (form service or WhatsApp)
12. Footer with live hours; mobile call / WhatsApp / list bar

## Before launch

1. Go through the checklist at the end of `docs/research.md` with Paddy.
2. In `js/config.js`:
   - set `previewMode: false` and `conceptBanner: false`
   - switch on `claims.freeQuotes` / `claims.insured` only if he confirms them
   - add `formEndpoint` (free Formspree form, e.g. `https://formspree.io/f/xxxx`). Without it, the form opens WhatsApp with the list typed out.
   - paste the exact Google Maps link and review link
3. In `index.html` and `privacy.html`, remove `<meta name="robots" content="noindex">`.
4. If the site moves to its own domain, update the canonical, `og:url`, `og:image` and JSON-LD URLs in `index.html`.

## Publishing on GitHub Pages

Settings → Pages → Deploy from a branch → pick the branch and `/ (root)`. The site is then at `https://mervinilyaz2001.github.io/Handy-Paddy/`.

## Single-file preview

```
node tools/build-preview.js
```

Writes `preview/handy-paddy-preview.html` with fonts, styles and scripts inlined, so the concept can be sent as one file.

## Fonts

Archivo, Hanken Grotesk and Kalam, all SIL Open Font License, self-hosted from Fontsource.
