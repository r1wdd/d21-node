"use strict";

const path = require("path");
const express = require("express");
const compression = require("compression");

const { site, menuItems, menuFilters, specials, gallery, filterMenu } = require("./data/site");
const { getOpenStatus } = require("./lib/openStatus");

const ROOT = path.join(__dirname, "..");

/** Optional server-side menu pre-filter (?kategori=tumis&q=soto). */
function resolveMenuSelection(query) {
  const rawCategory = typeof query.kategori === "string" ? query.kategori : typeof query.category === "string" ? query.category : "all";
  const rawSearch = typeof query.q === "string" ? query.q : typeof query.search === "string" ? query.search : "";
  const category = menuFilters.some((f) => f.id === rawCategory) ? rawCategory : "all";
  const search = rawSearch.trim();
  return { category, search, items: filterMenu({ category, query: search }) };
}

function buildSitemap() {
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${site.baseUrl}</loc>
    <lastmod>${site.lastModified}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>
</urlset>
`;
}

function buildRobots() {
  return `User-agent: *
Allow: /

Sitemap: ${site.baseUrl}/sitemap.xml
`;
}

function createApp() {
  const app = express();

  app.disable("x-powered-by");
  app.set("view engine", "ejs");
  app.set("views", path.join(ROOT, "views"));
  app.set("trust proxy", true);
  app.locals.site = site;

  app.use(compression());

  // Basic hardening headers (no external script/iframe restrictions: fonts + Google Maps are embedded).
  app.use((req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-Frame-Options", "SAMEORIGIN");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    next();
  });

  const staticMaxAge = process.env.NODE_ENV === "production" ? "7d" : 0;

  // Local GSAP vendor bundle (core + ScrambleTextPlugin)
  app.use(
    "/assets/vendor/gsap",
    express.static(path.join(ROOT, "node_modules", "gsap", "dist"), {
      maxAge: staticMaxAge,
      etag: true,
      fallthrough: true,
    })
  );

  // Local Vercel Speed Insights browser ESM bundle
  app.use(
    "/assets/vendor/vercel/speed-insights",
    express.static(path.join(ROOT, "node_modules", "@vercel", "speed-insights", "dist"), {
      maxAge: staticMaxAge,
      etag: true,
      fallthrough: true,
    })
  );

  // Static assets (CSS / JS / images) with caching in production only.
  app.use(
    "/assets",
    express.static(path.join(ROOT, "public", "assets"), {
      maxAge: staticMaxAge,
      etag: true,
      fallthrough: true,
    })
  );

  // Home page
  app.get(["/", "/index.html"], (req, res) => {
    const selection = resolveMenuSelection(req.query);
    res.render("index", {
      page: "home",
      status: getOpenStatus(),
      menuItems: selection.items,
      totalMenuCount: menuItems.length,
      activeFilter: selection.category,
      searchQuery: selection.search,
      menuFilters,
      specials,
      gallery,
      canonicalUrl: site.baseUrl,
    });
  });

  // SEO endpoints
  app.get("/sitemap.xml", (_req, res) => {
    res.type("application/xml; charset=utf-8").send(buildSitemap());
  });

  app.get("/robots.txt", (_req, res) => {
    res.type("text/plain; charset=utf-8").send(buildRobots());
  });

  // JSON API — the same data that renders the page.
  app.get("/api/menu", (req, res) => {
    const { category, search } = resolveMenuSelection(req.query);
    const items = filterMenu({ category, query: search });
    res.json({ total: menuItems.length, count: items.length, category, query: search, items });
  });

  app.get("/api/specials", (_req, res) => {
    res.json({ count: specials.length, items: specials });
  });

  app.get("/api/gallery", (_req, res) => {
    res.json({ count: gallery.length, rows: site.gallery.rows, cols: site.gallery.cols, items: gallery });
  });

  app.get("/api/status", (_req, res) => {
    res.json(getOpenStatus());
  });

  app.get("/healthz", (_req, res) => {
    res.json({ status: "ok", uptime: process.uptime() });
  });

  // 404 — same page as the static 404.html
  app.use((req, res) => {
    res.status(404).render("404", { page: "404", status: getOpenStatus() });
  });

  // Error handler
  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, _next) => {
    console.error(err);
    if (req.path.startsWith("/api/")) {
      res.status(500).json({ error: "Internal Server Error" });
      return;
    }
    res.status(500).type("text/plain; charset=utf-8").send("Terjadi kesalahan pada server.");
  });

  return app;
}

const app = createApp();
app.createApp = createApp;
app.buildSitemap = buildSitemap;
app.buildRobots = buildRobots;

module.exports = app;
