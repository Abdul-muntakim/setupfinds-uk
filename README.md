# Setup Finds UK

Static HTML website deployed to GitHub Pages from `main`.

## Editing

- Shared styles live in `styles.css`; all pages load this one stylesheet.
- Product pictures are our own illustrations in `assets/drawings`, rendered from the 3D models in `src/models.js`. Captions must keep saying they are illustrations.
- Amazon links are plain `https://www.amazon.co.uk/s?k=...` addresses for the exact product named. Never use `link.amazon` or `amzn.to` short links.
- When Amazon issues a tracking ID, run `python3 scripts/set_affiliate.py yourtag-21`. It tags every link and switches the disclosures. Use `--off` if the account closes.

## Search

Run `python3 scripts/build_search.py` after editing page content. GitHub Actions also runs it on every deployment. The index reads the main content of published HTML pages, excluding the search and legal pages. `search.js` searches the index in the browser and ranks title matches first. There are no external search services or API keys.

## Preview

Run `python3 -m http.server 8000`, then open `http://localhost:8000`. Use an HTTP server so the search index can load.

## Deploy

Push to `main`. The workflow rebuilds search, copies public website files to `_site`, and publishes that directory to GitHub Pages. Development scripts and repository metadata are not published.

## Homepage 3D

`src/home.js` bundles the headline gear (`src/hero.js`) and the desk planner into `home.js`.

`src/planner.js` is the "Will it fit your desk?" planner. Sizes are real centimetres, set in `src/models.js`. The readings and advice work without WebGL, and `assets/planner.webp` shows first. Edit the source, then run `npm ci` and `npm run build` to rebuild `home.js`. GitHub Actions also builds it. `src/illustrations.js` holds the camera and colours for each product picture.

## Design and validation

See `DESIGN.md`.

After editing, run:

```sh
npm ci
npm run build
python3 scripts/build_search.py
python3 scripts/check_site.py
```

The static check validates local routes and anchors, affiliate-link attributes, page descriptions, canonical URLs, JSON-LD and the generated search index. Also inspect desktop and mobile layouts and exercise the menu, catalogue filter, setup tabs, search and analytics choice before deployment.

## Products, photos and Amazon links

`products.json` holds each product's Amazon ID, buying note and photo source. After changing it, run:

```
python3 scripts/apply_products.py
python3 scripts/set_affiliate.py --off   # or your tracking ID
python3 scripts/build_search.py
python3 scripts/check_site.py
```

To add a photo, save `assets/photos/<product>.webp` (1200 × 800) and a transparent `assets/photos/cut/<product>.webp`, then set `photo` in `products.json`.
