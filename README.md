# Ideafix

[View the GitHub Pages preview](https://areg06.github.io/ideafix/)

This static site lets visitors browse 64 services in English, Armenian and Russian, explore the eight business domains, and download a proposed order of work.

## Local development

Run `python3 -m http.server 8000 --directory docs` and visit [localhost](http://localhost:8000/). Run `node --test tests/*.test.mjs` with Node 22.12 or later. The site needs no build step or API key.

## Content

- The three catalogs under `docs/data/` share stable service IDs. Keep all three in sync and update the corresponding entry in `descriptions.json`.
- `docs/text.js` holds the interface copy. Use `?lang=hy` or `?lang=ru` for a localized link. The fragment `#S04.04` links directly to a service.
- `docs/matcher.js` powers @ida with local phrase matching. A suggestion is a starting point for a discussion. Briefs stay in memory until the page is closed or cleared. Only an explicit download creates a text file.
- The site uses self-hosted Manrope and Noto Sans Armenian. Their licenses are in `docs/fonts/`.

## Deployment

GitHub Pages serves `docs/` on `main`. Relative paths support both the project URL and a domain root. Search indexing is disabled during preview. The public files remain accessible to anyone with the URL.

For a later Vercel launch, set the root directory to `docs`, use the Other framework preset and leave the build command empty. Review public copy, language variants, indexing and the contact workflow before attaching a domain.
