"use strict";
/* Verifies the Node.js version against the original static site. */
const fs = require("fs");
const path = require("path");
const http = require("http");
const cheerio = require("cheerio");

const ORIG = "/uploads/repo";
const BASE = "http://127.0.0.1:3000";

const get = (url) =>
  new Promise((resolve, reject) => {
    http.get(url, (res) => {
      let body = "";
      res.setEncoding("utf8");
      res.on("data", (c) => (body += c));
      res.on("end", () => resolve({ status: res.statusCode, headers: res.headers, body }));
    }).on("error", reject);
  });

const norm = (s) => s.replace(/\s+/g, " ").trim();
const textOf = ($) => norm($("body").text());

const results = [];
const check = (name, ok, detail = "") => {
  results.push({ name, ok, detail });
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? "  -> " + detail : ""}`);
};

const selectors = [
  "main section[id]", ".menu-card", ".filter-pill", ".specials-tab", ".specials-panel",
  ".gallery-item", ".delivery-card", ".contact-card", ".social-btn", "picture", "img", "a", "script[src]", "link[rel=stylesheet]",
];

(async () => {
  const originalIndex = fs.readFileSync(path.join(ORIG, "index.html"), "utf8");
  const original404 = fs.readFileSync(path.join(ORIG, "404.html"), "utf8");

  const home = await get(`${BASE}/`);
  check("GET / returns 200", home.status === 200, `status ${home.status}`);
  check("content-type is text/html", /text\/html/.test(home.headers["content-type"] || ""), home.headers["content-type"]);

  const $o = cheerio.load(originalIndex);
  const $n = cheerio.load(home.body);

  check("body text matches original", textOf($o) === textOf($n));
  if (textOf($o) !== textOf($n)) {
    const a = textOf($o), b = textOf($n);
    let i = 0; while (i < a.length && a[i] === b[i]) i++;
    console.log("  first difference at", i, JSON.stringify(a.slice(i - 60, i + 60)), "VS", JSON.stringify(b.slice(i - 60, i + 60)));
  }

  for (const sel of selectors) {
    const a = $o(sel).length, b = $n(sel).length;
    check(`count ${sel}`, a === b, `${a} vs ${b}`);
  }

  // Attribute-level comparison for key structures
  const attrs = ($, sel, attr) => $(sel).map((_, el) => (attr ? $(el).attr(attr) : $(el).text())).get();
  for (const [sel, attr] of [
    ["main section", "id"], [".menu-card", "data-category"], [".menu-card", "data-name"],
    [".menu-card-title", null], [".menu-card-desc", null], [".menu-card-action", "href"],
    [".specials-tab", "id"], [".specials-panel", "id"], [".gallery-item", "data-full"],
    [".gallery-item", "data-caption"], [".wave-tile-label", null], ["img", "src"],
    [".delivery-btn", "href"], [".social-btn", "href"], [".nav-link", "href"], [".drawer-link", "href"],
    [".js-lazy-map", "data-src"],
  ]) {
    const a = attrs($o, sel, attr).map((v) => norm(String(v ?? "")));
    const b = attrs($n, sel, attr).map((v) => norm(String(v ?? "")));
    check(`attrs ${sel}${attr ? "[" + attr + "]" : " text"}`, JSON.stringify(a) === JSON.stringify(b), `${a.length} items`);
    if (JSON.stringify(a) !== JSON.stringify(b)) {
      for (let i = 0; i < Math.max(a.length, b.length); i++) if (a[i] !== b[i]) console.log("   diff", i, JSON.stringify(a[i]), "VS", JSON.stringify(b[i]));
    }
  }

  // Every referenced local asset must be served by the Node app
  const assetUrls = [...new Set([...$n("img[src]").map((_, el) => $n(el).attr("src")).get(), ...$n("source[srcset]").map((_, el) => $n(el).attr("srcset")).get(), "assets/css/style.css", "assets/js/main.js"].filter((u) => u && !/^(https?:|data:|$)/.test(u)))];
  let missing = [];
  for (const u of assetUrls) {
    const r = await get(`${BASE}/${u}`);
    if (r.status !== 200) missing.push(`${u} (${r.status})`);
  }
  check(`all ${assetUrls.length} local assets served`, missing.length === 0, missing.join(", "));

  // 404 page
  const notFound = await get(`${BASE}/tidak-ada`);
  check("unknown route returns 404", notFound.status === 404, `status ${notFound.status}`);
  const $o4 = cheerio.load(original404);
  const $n4 = cheerio.load(notFound.body);
  check("404 page text matches original", textOf($o4) === textOf($n4));
  check("404 title matches original", $o4("title").text() === $n4("title").text());

  // SEO + API
  const sitemap = await get(`${BASE}/sitemap.xml`);
  check("sitemap.xml matches original", norm(sitemap.body) === norm(fs.readFileSync(path.join(ORIG, "sitemap.xml"), "utf8")));
  const apiMenu = JSON.parse((await get(`${BASE}/api/menu`)).body);
  check("api/menu returns 16 items", apiMenu.count === 16);
  const apiBest = JSON.parse((await get(`${BASE}/api/menu?category=best-seller`)).body);
  check("api/menu?category=best-seller returns 11", apiBest.count === 11, String(apiBest.count));
  const apiTumis = JSON.parse((await get(`${BASE}/api/menu?category=tumis`)).body);
  check("api/menu?category=tumis returns 7", apiTumis.count === 7, String(apiTumis.count));
  const apiSearch = JSON.parse((await get(`${BASE}/api/menu?q=soto`)).body);
  check("api/menu?q=soto returns 1", apiSearch.count === 1, String(apiSearch.count));
  const apiStatus = JSON.parse((await get(`${BASE}/api/status`)).body);
  check("api/status has open flag", typeof apiStatus.isOpen === "boolean", JSON.stringify(apiStatus));
  const health = JSON.parse((await get(`${BASE}/healthz`)).body);
  check("healthz ok", health.status === "ok");

  // Server-side pre-filtered page
  const filtered = await get(`${BASE}/?kategori=tumis&q=kangkung`);
  const $f = cheerio.load(filtered.body);
  check("server-side filter renders 1 card", $f(".menu-card").length === 1, String($f(".menu-card").length));

  const failed = results.filter((r) => !r.ok);
  console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
  process.exit(failed.length ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
