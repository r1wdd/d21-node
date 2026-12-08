# Warung Dapur21 — Node.js version

Full Node.js (Express + EJS) conversion of the static `d21` website.

## Run

```bash
npm install
npm start        # http://localhost:3000  (PORT / HOST env vars supported)
npm test         # verifies rendered output against the original static site
```

## Structure

- `server.js` – HTTP entry point, graceful shutdown
- `src/app.js` – Express app: static assets, EJS views, JSON API, SEO endpoints, 404 + error handling
- `src/data/site.js` – all site content (brand, hero, menu, specials, delivery, gallery, contact, footer)
- `src/data/*.json` – menu (16 items), specials (7 tabs), gallery (12 tiles)
- `src/lib/openStatus.js` – WIB (Asia/Jakarta) open/closed logic, 07:00–17:00
- `views/` – EJS templates and partials (head, header, drawer, hero, menu, specials, takeaway, gallery, contact, footer, icons)
- `public/assets/` – unchanged CSS, images and client-side `main.js`
- `test/verify.js` – 46 automated checks (HTML text, element counts, attributes, assets, 404, sitemap, API)

## Routes

| Route | Description |
| --- | --- |
| `GET /` | Home page (server-rendered); optional `?kategori=` & `?q=` pre-filter |
| `GET /api/menu` | Menu JSON, `?category=` / `?q=` filtering |
| `GET /api/specials`, `GET /api/gallery`, `GET /api/status` | Other data endpoints |
| `GET /sitemap.xml`, `GET /robots.txt`, `GET /healthz` | SEO / health |
| any other path | 404 page (HTTP 404) |
