# Setup Finds UK visual system

Chosen by Abdul on 1 January 2027 from ten references: the look of Volans (near-black gaming gear, one orange) on the layout of Loadout (headline with pictures in it, category pills, product grid). It is our own design: do not copy either site's text, pictures or product names.

- **One stylesheet.** Every page uses `styles.css`. Don't add page-specific colours, fonts or inline styles.
- **Colour:** near-black `#0d0d0f`, panel `#17171a`, line `#323238`, bone `#efebe2`, muted `#aaa69d`, orange `#ff5a26`. Orange is for the main button, the active pill, underlines and "too tight" in the planner. Text on orange is near-black.
- **Type:** Archivo variable, self-hosted. Headings weight 800 at 125% width. Body 17px.
- **Layout:** hairlines, not boxes. Product and guide grids run edge to edge. Buttons, pills and inputs are fully rounded. Article pages have a contents column; product pages put headings left and detail right.
- **Headline:** `src/hero.js` draws real 3D gear in the gaps (`.slot`) of the homepage headline. Typing in the search box presses the matching keys. Pictures in `assets/hero-*.webp` show without WebGL.
- **Showcase:** homepage `.showcase` shows one product at a time: cut-out photo, name, one line, description, orange "View on Amazon". Only products with a real photo go in it. It never moves by itself.
- **Product cards:** picture, name, description, orange Amazon button, guide link. Category pages use `.products.is-large`, two big products per row.
- **Photos:** only with permission (brand press kits, open licences or our own). Always credit them. See `docs/asset-sources.md`.
- **Drawings:** products without a permitted photo use ours, labelled "Illustration". Every drawing comes from `src/models.js` on the same dark background. No neon, no stock photos.
- **Motion:** gear turns in once, then follows the pointer. Nothing renders while still. Reduced motion is respected.
- **Avoid:** small labels above headings, 01/02/03 numbering, scroll-in animations, shadowed cards, filler copy.
- Keep page URLs, titles and descriptions stable so search progress isn't reset.
