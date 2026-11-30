#!/usr/bin/env node
// Usage: npm run build && npm run seo:check   (add --strict to fail on errors)
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, relative, sep } from "node:path";

const ROOT = join(process.cwd(), ".next", "server", "app");
const strict = process.argv.includes("--strict");

if (!existsSync(ROOT)) {
  console.error("✖ .next/server/app not found. Run `npm run build` first.");
  process.exit(1);
}

function walk(dir) {
  const out = [];
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) out.push(...walk(p));
    else if (e.name.endsWith(".html")) out.push(p);
  }
  return out;
}

const decode = (s) =>
  s.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">");

const pages = [];
const titles = new Map();
const descs = new Map();
const JSONLD_ONCE = ["WebApplication", "BreadcrumbList", "FAQPage", "Organization", "WebSite"];

for (const file of walk(ROOT)) {
  const rel = relative(ROOT, file).split(sep).join("/");
  if (rel.split("/").some((s) => s.startsWith("_")) || /^(404|500)\.html$/.test(rel)) continue;
  const html = readFileSync(file, "utf8");
  if (html.includes("NEXT_REDIRECT")) continue;

  const route = rel === "index.html" ? "/" : "/" + rel.replace(/\.html$/, "");
  const errors = [];
  const warns = [];

  const title = decode(html.match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? "");
  const desc = decode(
    html.match(/<meta[^>]*name="description"[^>]*content="([^"]*)"/)?.[1] ??
      html.match(/<meta[^>]*content="([^"]*)"[^>]*name="description"/)?.[1] ??
      ""
  );
  const canon = [...html.matchAll(/<link[^>]*rel="canonical"[^>]*href="([^"]*)"/g)].map((m) => m[1]);
  const h1 = (html.match(/<h1[\s>]/g) ?? []).length;

  if (!title) errors.push("missing <title>");
  else if (title.length < 15 || title.length > 70) warns.push(`title length ${title.length}`);
  if (!desc) errors.push("missing meta description");
  else if (desc.length < 70 || desc.length > 175) warns.push(`description length ${desc.length}`);
  if (canon.length !== 1) errors.push(`canonical count = ${canon.length}`);
  else if (!/^https?:\/\//.test(canon[0])) warns.push("canonical is not absolute");
  if (h1 !== 1) errors.push(`<h1> count = ${h1}`);
  if (!/property="og:title"/.test(html)) warns.push("missing og:title");
  if (!/property="og:image"/.test(html)) warns.push("missing og:image");

  const types = {};
  for (const m of html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) {
    try {
      const data = JSON.parse(m[1]);
      const nodes = Array.isArray(data) ? data : data["@graph"] ?? [data];
      for (const n of nodes) for (const t of [].concat(n?.["@type"] ?? [])) types[t] = (types[t] ?? 0) + 1;
    } catch {
      errors.push("invalid JSON-LD (parse failed)");
    }
  }
  for (const t of JSONLD_ONCE) if ((types[t] ?? 0) > 1) errors.push(`duplicate JSON-LD ${t} (${types[t]}x)`);

  // Duplicate title/description sirf un pages ke beech jo apne aap ko canonical maante hain
  let selfCanonical = false;
  try {
    const p = new URL(canon[0]).pathname.replace(/\/$/, "") || "/";
    selfCanonical = p === route;
  } catch {
    /* ignore */
  }
  if (selfCanonical) {
    if (title) titles.set(title, [...(titles.get(title) ?? []), route]);
    if (desc) descs.set(desc, [...(descs.get(desc) ?? []), route]);
  }
  pages.push({ route, errors, warns });
}

const dupWarn = (map, label) => {
  for (const [, routes] of map) {
    if (routes.length > 1) {
      for (const r of routes) pages.find((p) => p.route === r)?.warns.push(`duplicate ${label} with ${routes.length - 1} other page(s)`);
    }
  }
};
dupWarn(titles, "title");
dupWarn(descs, "description");

let e = 0;
let w = 0;
for (const p of pages.sort((a, b) => a.route.localeCompare(b.route))) {
  e += p.errors.length;
  w += p.warns.length;
  if (p.errors.length || p.warns.length) {
    console.log(`${p.errors.length ? "✖" : "⚠"} ${p.route}`);
    p.errors.forEach((x) => console.log(`    error: ${x}`));
    p.warns.forEach((x) => console.log(`    warn:  ${x}`));
  }
}
console.log(`\nSEO check: ${pages.length} pages, ${e} error(s), ${w} warning(s).`);
if (e === 0 && w === 0) console.log("✔ All clear.");
process.exit(strict && e > 0 ? 1 : 0);
