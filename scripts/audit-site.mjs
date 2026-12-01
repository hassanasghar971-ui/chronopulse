#!/usr/bin/env node
/* ChronoPulse site audit.
   Usage: node scripts/audit-site.mjs [--fix] [--strict] [--json]
   Build ke baad chalao (npm run build). Bina build ke sirf source checks chalte hain. */
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { SPEC } from "./audit-spec.mjs";

const ROOT = process.cwd();
const argv = new Set(process.argv.slice(2));
const FIX = argv.has("--fix");
const STRICT = argv.has("--strict");
const JSON_OUT = argv.has("--json");

const findings = [];
const add = (level, area, msg) => findings.push({ level, area, msg });
const abs = (...p) => path.join(ROOT, ...p);
const read = (f) => {
  try {
    return readFileSync(f, "utf8");
  } catch {
    return "";
  }
};

/* ---------- fs helpers ---------- */
const dirCache = new Map();
function listDir(dir) {
  if (!dirCache.has(dir)) {
    try {
      dirCache.set(dir, new Set(readdirSync(dir)));
    } catch {
      dirCache.set(dir, new Set());
    }
  }
  return dirCache.get(dir);
}
/** Case-sensitive existence (Linux/Vercel jaisa). */
function existsExact(file) {
  const rel = path.relative(ROOT, file);
  if (rel.startsWith("..")) return existsSync(file);
  let cur = ROOT;
  for (const seg of rel.split(path.sep)) {
    if (!listDir(cur).has(seg)) return false;
    cur = path.join(cur, seg);
  }
  return true;
}
function walk(dir, exts, out = []) {
  let entries = [];
  try {
    entries = readdirSync(dir, { withFileTypes: true });
  } catch {
    return out;
  }
  for (const d of entries) {
    if (d.name === "node_modules" || d.name.startsWith(".")) continue;
    const full = path.join(dir, d.name);
    if (d.isDirectory()) walk(full, exts, out);
    else if (!exts || exts.some((e) => d.name.endsWith(e))) out.push(full);
  }
  return out;
}
const textCache = new Map();
const text = (f) => {
  if (!textCache.has(f)) textCache.set(f, read(f));
  return textCache.get(f);
};
const rel = (f) => path.relative(ROOT, f).split(path.sep).join("/");

const srcFiles = walk(abs("src"), [".ts", ".tsx", ".js", ".jsx", ".mjs", ".css"]);
const codeFiles = srcFiles.filter((f) => /\.(tsx?|jsx?|mjs)$/.test(f));
const findByBase = (name) => [...srcFiles, ...walk(abs("public"), [".js", ".html"])].find((f) => path.basename(f) === name);

/* ---------- 1. required files ---------- */
function auditFiles() {
  for (const f of SPEC.files) {
    const p = abs(f.path);
    if (existsExact(p)) continue;
    if (existsSync(p)) add("error", "files", `${f.path}: case mismatch (Windows par chalta hai, Vercel par fail hoga)`);
    else add(f.level ?? "error", "files", `${f.path} missing (${f.why})`);
  }
  for (const f of SPEC.mustNotExist) {
    if (existsSync(abs(f.path))) add("warn", "files", `${f.path} abhi bhi hai: ${f.why} (auto-delete nahi karta)`);
  }
}

/* ---------- 2. locales ---------- */
function auditLocales() {
  const dir = abs("src", "locales");
  for (const l of SPEC.languages) {
    const f = path.join(dir, `${l}.json`);
    if (!existsExact(f)) {
      if (FIX) {
        mkdirSync(dir, { recursive: true });
        writeFileSync(f, "{}\n");
        add("fixed", "locales", `created ${l}.json as {} (English fallback)`);
      } else add("error", "locales", `${l}.json missing (--fix se {} ban jayega)`);
      continue;
    }
    try {
      JSON.parse(read(f));
    } catch (e) {
      add("error", "locales", `${l}.json invalid JSON: ${e.message}`);
    }
  }
  const en = read(path.join(dir, "en.json"));
  const seen = new Map();
  for (const m of en.matchAll(/^(?: {2}|\t)"((?:[^"\\]|\\.)*)"\s*:/gm)) seen.set(m[1], (seen.get(m[1]) ?? 0) + 1);
  for (const [k, n] of seen) if (n > 1) add("warn", "locales", `en.json duplicate key "${k}" x${n} (aakhri value jeetti hai)`);
}

/* ---------- 3. imports ---------- */
const EXTS = ["", ".ts", ".tsx", ".js", ".jsx", ".mjs", ".json", "/index.ts", "/index.tsx"];
function importsOf(src) {
  const out = [];
  for (const m of src.matchAll(/^\s*(?:import|export)\s+(?:type\s+)?([\w\s{},*$]*?)\s*from\s*["']([^"']+)["']/gm)) out.push({ clause: m[1], spec: m[2] });
  for (const m of src.matchAll(/^\s*import\s*["']([^"']+)["']/gm)) out.push({ clause: "", spec: m[1] });
  for (const m of src.matchAll(/import\(\s*["']([^"']+)["']\s*\)/g)) out.push({ clause: "", spec: m[1] });
  return out;
}
function resolveImport(from, spec) {
  let base;
  if (spec.startsWith("@/")) base = abs("src", spec.slice(2));
  else if (spec.startsWith(".")) base = path.resolve(path.dirname(from), spec);
  else return { skip: true };
  let caseIssue = null;
  for (const e of EXTS) {
    const c = base + e;
    if (existsSync(c) && statSync(c).isFile()) {
      if (existsExact(c)) return { file: c };
      caseIssue = c;
    }
  }
  return caseIssue ? { caseIssue } : { missing: true };
}
function parseClause(clause) {
  let c = clause.trim().replace(/^type\s+/, "");
  const named = [];
  let def = null;
  const m = c.match(/\{([\s\S]*)\}/);
  if (m) {
    for (const part of m[1].split(",")) {
      const p = part.trim().replace(/^type\s+/, "");
      if (p) named.push(p.split(/\s+as\s+/)[0].trim());
    }
    c = c.replace(m[0], "");
  }
  c = c.replace(/,/g, " ").trim();
  if (c && !c.startsWith("*")) def = c.split(/\s+/)[0];
  return { named, def };
}
function hasExport(src, name) {
  const n = name.replace(/\$/g, "\\$");
  if (new RegExp(`export\\s+(?:declare\\s+)?(?:async\\s+)?(?:const|let|var|function\\*?|class|abstract\\s+class|type|interface|enum)\\s+${n}\\b`).test(src)) return true;
  for (const m of src.matchAll(/export\s*(?:type\s*)?\{([^}]*)\}/g)) {
    for (const part of m[1].split(",")) {
      const id = part.trim().split(/\s+as\s+/).pop();
      if (id === name) return true;
    }
  }
  return false;
}
const usedFiles = new Set();
function auditImports() {
  for (const f of codeFiles) {
    for (const { clause, spec } of importsOf(text(f))) {
      const r = resolveImport(f, spec);
      if (r.skip) continue;
      if (r.missing) {
        add("error", "imports", `${rel(f)}: "${spec}" resolve nahi hota (file missing)`);
        continue;
      }
      if (r.caseIssue) {
        add("error", "imports", `${rel(f)}: "${spec}" CASE MISMATCH -> ${rel(r.caseIssue)} (Vercel par fail hoga)`);
        continue;
      }
      usedFiles.add(r.file);
      if (!/\.(tsx?)$/.test(r.file) || r.file.endsWith(".d.ts") || !clause) continue;
      const target = text(r.file);
      if (/export\s*\*\s*from/.test(target)) continue;
      const { named, def } = parseClause(clause);
      for (const n of named) {
        if (!hasExport(target, n)) add("error", "imports", `${rel(f)}: "${n}" ${rel(r.file)} se export nahi hota`);
      }
      if (def && !/export\s+default\b|export\s*\{[^}]*\bdefault\b/.test(target)) {
        add("error", "imports", `${rel(f)}: default import "${def}" par ${rel(r.file)} mein default export nahi`);
      }
    }
  }
  // Unused modules: sirf report, kabhi delete nahi
  const roots = ["components", "hooks", "lib", "context", "data"].map((d) => abs("src", d) + path.sep);
  for (const f of codeFiles) {
    if (!roots.some((r) => f.startsWith(r)) || usedFiles.has(f)) continue;
    if (SPEC.keepUnused.includes(path.basename(f))) continue;
    add("info", "unused (review only)", `${rel(f)} kahin import nahi hoti. Delete karne se pehle khud confirm karo.`);
  }
}

/* ---------- 4. feature markers ---------- */
function auditFeatures() {
  for (const spec of SPEC.features) {
    const file = findByBase(spec.name);
    if (!file) {
      add(spec.level, "features", `${spec.name} nahi mili`);
      continue;
    }
    const src = text(file).toLowerCase();
    const raw = text(file);
    const missing = spec.must.filter((m) => (m instanceof RegExp ? !m.test(raw) : !src.includes(m.toLowerCase())));
    if (missing.length) add(spec.level, "features", `${rel(file)}: markers missing -> ${missing.map(String).join(", ")}`);
  }
  for (const g of SPEC.globalMarkers) {
    const n = srcFiles.filter((f) => text(f).includes(g.pattern)).length;
    if (n < g.minFiles) add(g.level, "features", `${g.label}: "${g.pattern}" ${n} file(s) mein mila, chahiye ${g.minFiles}`);
  }
}

/* ---------- 5. ads.txt / ads config ---------- */
function auditAds() {
  const cfg = text(abs("src", "config", "siteConfig.ts"));
  const adsense = cfg.match(/adsense\s*:\s*\{([^}]*)\}/)?.[1] ?? "";
  const enabled = /enabled\s*:\s*true/.test(adsense);
  const pub = adsense.match(/publisherId\s*:\s*["']([^"']+)["']/)?.[1] ?? "";
  const realPub = /^ca-pub-\d{16}$/.test(pub) && pub !== "ca-pub-0000000000000000";
  const adsterraOn = /adsterra\s*:\s*\{[^}]*enabled\s*:\s*true/.test(cfg);
  const adsPath = abs("public", "ads.txt");
  if (!existsSync(adsPath)) {
    if (FIX) {
      mkdirSync(abs("public"), { recursive: true });
      writeFileSync(adsPath, "# ads.txt placeholder. Approval ke baad yahan apni authorized lines daalo.\n");
      add("fixed", "ads.txt", "public/ads.txt placeholder bana diya");
    } else add("error", "ads.txt", "public/ads.txt missing (--fix placeholder banayega)");
    return;
  }
  const lines = read(adsPath).split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !l.startsWith("#"));
  for (const l of lines) {
    if (!/^[a-z0-9.-]+\s*,\s*[\w-]+\s*,\s*(DIRECT|RESELLER)(\s*,\s*[\w]+)?(\s*#.*)?$/i.test(l)) add("error", "ads.txt", `galat line format: "${l}"`);
  }
  const google = lines.find((l) => /^google\.com/i.test(l));
  if (enabled && lines.length === 0) add("error", "ads.txt", "AdSense enabled hai par ads.txt khali/placeholder hai");
  if (enabled && !realPub) add("error", "ads.txt", "adsense.enabled true hai par publisherId placeholder hai");
  if (realPub && !google) add("error", "ads.txt", `publisherId real hai par ads.txt mein google.com line nahi (pub-${pub.slice(7)})`);
  if (realPub && google && !google.includes(`pub-${pub.slice(7)}`)) add("error", "ads.txt", "ads.txt ka publisher ID siteConfig se match nahi karta");
  if (google && !/f08c47fec0942fa0/i.test(google)) add("warn", "ads.txt", "google.com line mein certification ID f08c47fec0942fa0 nahi");
  if (!enabled && lines.length === 0) add("info", "ads.txt", "placeholder hai: theek jab tak ads disabled hain");
  if (adsterraOn) add("info", "ads.txt", "Adsterra on hai: dashboard ki ads.txt line paste karna mat bhoolo");
}

/* ---------- 6. build output ---------- */
const decode = (s) => s.replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
const attrsOf = (tag) => {
  const o = {};
  for (const m of tag.matchAll(/([\w:-]+)\s*=\s*"([^"]*)"/g)) o[m[1].toLowerCase()] = decode(m[2]);
  return o;
};
const normPath = (p) => (p.length > 1 ? p.replace(/\/+$/, "") : p) || "/";
const toTypes = (n) => [].concat(n["@type"] ?? []).map(String);

function collectLd(node, out) {
  if (Array.isArray(node)) node.forEach((n) => collectLd(n, out));
  else if (node && typeof node === "object") {
    if (node["@graph"]) collectLd(node["@graph"], out);
    else out.push(node);
  }
}

function parsePage(html) {
  const metas = [...html.matchAll(/<meta\s[^>]*>/gi)].map((m) => attrsOf(m[0]));
  const meta = (k) => metas.find((a) => a.name === k || a.property === k)?.content ?? "";
  const links = [...html.matchAll(/<link\s[^>]*>/gi)].map((m) => attrsOf(m[0]));
  const ld = [];
  let badLd = 0;
  for (const m of html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      collectLd(JSON.parse(m[1]), ld);
    } catch {
      badLd++;
    }
  }
  const types = new Map();
  for (const n of ld) for (const t of toTypes(n)) types.set(t, (types.get(t) ?? 0) + 1);
  const crumbNames = ld.filter((n) => toTypes(n).includes("BreadcrumbList")).flatMap((n) =>
    (Array.isArray(n.itemListElement) ? n.itemListElement : []).map((e) => String(e.name ?? e.item?.name ?? "")),
  );
  const lastCrumb = ld.find((n) => toTypes(n).includes("BreadcrumbList"))?.itemListElement?.slice(-1)[0];
  const nav = html.match(/<nav[^>]*aria-label="[^"]*readcrumb[^"]*"[^>]*>([\s\S]*?)<\/nav>/i);
  return {
    title: decode((html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? "").trim()),
    desc: meta("description"),
    canonicals: links.filter((a) => a.rel === "canonical").map((a) => a.href),
    h1: (html.match(/<h1[\s>]/gi) ?? []).length,
    ogTitle: meta("og:title"),
    twCard: meta("twitter:card"),
    noindex: metas.some((a) => a.name === "robots" && /noindex/i.test(a.content ?? "")),
    lang: html.match(/<html[^>]*\slang="([^"]*)"/i)?.[1] ?? "",
    isRedirect: /NEXT_REDIRECT|http-equiv="refresh"/i.test(html),
    types,
    badLd,
    crumbNames,
    lastCrumbUrl: typeof lastCrumb?.item === "string" ? lastCrumb.item : lastCrumb?.item?.["@id"] ?? "",
    visibleHome: nav ? (nav[1].match(/>\s*Home\s*</g) ?? []).length : 0,
    hrefs: [...html.matchAll(/<a\s[^>]*>/gi)].map((m) => attrsOf(m[0]).href).filter(Boolean),
  };
}

function internalHref(h) {
  if (!h.startsWith("/") || h.startsWith("//")) return null;
  const p = h.split("#")[0].split("?")[0];
  return p.startsWith("/_next") ? null : normPath(p);
}
const specRoutes = new Map(SPEC.routes.map((r) => [r.path, r]));
function specFor(route) {
  const exact = specRoutes.get(route);
  if (exact) return exact;
  const fam = SPEC.families.find((f) => route.startsWith(f.prefix));
  return fam ? { ...fam, kind: "family", path: route } : { kind: "other", path: route };
}
const sample = (arr, n = 5) => arr.slice(0, n).join(", ") + (arr.length > n ? ` (+${arr.length - n})` : "");

function auditBuild() {
  const APP = abs(".next", "server", "app");
  if (!existsSync(APP)) {
    add("warn", "build", "`.next/server/app` nahi mila. Pehle `npm run build` chalao: routes, canonical, links, schema aur sitemap checks skip hue.");
    return;
  }
  const pages = new Map();
  for (const f of walk(APP, [".html"])) {
    let route = "/" + path.relative(APP, f).split(path.sep).join("/").replace(/\.html$/, "");
    route = route.replace(/\/index$/, "") || "/";
    if (route.split("/").some((s) => s.startsWith("_"))) continue;
    pages.set(route, parsePage(read(f)));
  }

  // required routes + family minimums
  for (const r of SPEC.routes) {
    if (!pages.has(r.path)) add(r.required ? "error" : "info", "routes", `${r.path} build mein nahi mila${r.required ? "" : " (optional)"}`);
  }
  for (const fam of SPEC.families) {
    const n = [...pages.keys()].filter((p) => p.startsWith(fam.prefix)).length;
    if (n < fam.min) add("error", "routes", `${fam.name}: ${n} pages mile, kam az kam ${fam.min} chahiye`);
    else add("info", "routes", `${fam.name}: ${n} pages`);
  }

  // canonical origin
  const homeCanon = pages.get("/")?.canonicals[0];
  let origin = "";
  try {
    origin = new URL(homeCanon).origin;
  } catch {
    add("error", "canonical", "home page ka canonical absolute URL nahi hai");
  }
  if (/chronopulse\.app/.test(origin)) add("warn", "canonical", `domain abhi placeholder (${origin}). Custom domain ke baad siteConfig.url badlo.`);

  const canonPath = new Map();
  const indexable = [];
  for (const [route, pg] of pages) {
    const spec = specFor(route);
    if (spec.kind === "redirect" || pg.isRedirect) {
      canonPath.set(route, route);
      continue;
    }
    // metadata
    if (!pg.title) add("error", "metadata", `${route}: <title> nahi`);
    else {
      if (pg.title.length > 70) add("warn", "metadata", `${route}: title ${pg.title.length} chars (>70)`);
      const re = new RegExp(SPEC.brand, "gi");
      if ((pg.title.match(re) ?? []).length > 1) add("warn", "metadata", `${route}: title mein brand do baar: "${pg.title}"`);
    }
    if (pg.desc.length < 50 || pg.desc.length > 175) add("warn", "metadata", `${route}: description ${pg.desc.length} chars (50-170 theek)`);
    if (pg.h1 !== 1) add("warn", "metadata", `${route}: <h1> ${pg.h1} hain (ek hona chahiye)`);
    if (!pg.ogTitle) add("warn", "metadata", `${route}: og:title nahi`);
    if (!pg.twCard) add("warn", "metadata", `${route}: twitter:card nahi`);
    if (!pg.lang) add("warn", "metadata", `${route}: <html lang> nahi`);

    // canonical
    const expected = spec.kind === "alias" ? spec.canonical : route;
    if (pg.canonicals.length !== 1) add("error", "canonical", `${route}: canonical ${pg.canonicals.length} hain (ek chahiye)`);
    else {
      try {
        const u = new URL(pg.canonicals[0]);
        canonPath.set(route, normPath(u.pathname));
        if (origin && u.origin !== origin) add("error", "canonical", `${route}: origin ${u.origin} baaki site (${origin}) se alag`);
        if (u.search || u.hash) add("error", "canonical", `${route}: canonical mein query/hash hai`);
        if (normPath(u.pathname) !== expected) add("error", "canonical", `${route}: canonical ${u.pathname}, expected ${expected}`);
      } catch {
        add("error", "canonical", `${route}: canonical absolute URL nahi: ${pg.canonicals[0]}`);
      }
    }
    if (pg.noindex && spec.kind !== "alias") add("error", "canonical", `${route}: noindex laga hai (indexable page par nahi hona chahiye)`);
    if (spec.kind !== "alias" && !pg.noindex) indexable.push(route);

    // schema
    if (pg.badLd) add("error", "schema", `${route}: ${pg.badLd} invalid JSON-LD block`);
    for (const [t, n] of pg.types) if (n > 1) add("error", "schema", `${route}: duplicate schema ${t} x${n}`);
    for (const t of spec.schemas ?? []) if (!pg.types.has(t)) add("error", "schema", `${route}: ${t} JSON-LD missing`);
    for (const t of spec.forbid ?? []) if (pg.types.has(t)) add("error", "schema", `${route}: ${t} is page par nahi hona chahiye`);
    for (const t of ["Organization", "WebSite"]) if (!pg.types.has(t)) add("warn", "schema", `${route}: global ${t} schema nahi mila`);
    const homes = pg.crumbNames.filter((n) => n.toLowerCase() === "home").length;
    if (homes > 1 || pg.visibleHome > 1) add("error", "schema", `${route}: breadcrumb mein "Home" duplicate (JSON-LD ${homes}, visible ${pg.visibleHome}). Page ke crumbs se pehla Home hata do.`);
    if (pg.lastCrumbUrl && pg.canonicals[0] && spec.kind !== "alias") {
      try {
        if (normPath(new URL(pg.lastCrumbUrl).pathname) !== normPath(new URL(pg.canonicals[0]).pathname)) add("warn", "schema", `${route}: aakhri breadcrumb URL canonical se match nahi karta`);
      } catch {
        /* ignore */
      }
    }
  }

  // link graph
  const known = (p) => pages.has(p) || SPEC.assetRoutes.includes(p) || existsSync(abs("public", p)) || existsSync(path.join(APP, p + ".body"));
  const out = new Map();
  const inbound = new Map();
  for (const [route, pg] of pages) {
    const set = new Set();
    for (const h of pg.hrefs) {
      const p = internalHref(h);
      if (p && p !== route) set.add(p);
    }
    out.set(route, set);
    for (const p of set) {
      if (!inbound.has(p)) inbound.set(p, new Set());
      inbound.get(p).add(route);
    }
  }
  const total = [...pages.entries()].filter(([, pg]) => !pg.isRedirect).length || 1;
  const counts = new Map();
  for (const [route, set] of out) if (!pages.get(route).isRedirect) for (const p of set) counts.set(p, (counts.get(p) ?? 0) + 1);
  const globals = new Set([...counts].filter(([, n]) => n / total >= SPEC.globalLinkShare).map(([p]) => p));

  const broken = new Map();
  const aliasLinks = new Map();
  for (const [route, set] of out) {
    for (const p of set) {
      if (!known(p)) broken.set(p, [...(broken.get(p) ?? []), route]);
      else if (canonPath.has(p) && canonPath.get(p) !== p) aliasLinks.set(p, [...(aliasLinks.get(p) ?? []), route]);
    }
  }
  for (const [p, from] of broken) add("error", "links", `broken internal link ${p} (${from.length} pages: ${sample(from)})`);
  for (const [p, from] of aliasLinks) add("warn", "links", `${p} alias/duplicate URL hai (canonical ${canonPath.get(p)}): link canonical par do (${sample(from)})`);

  for (const g of SPEC.globalLinks) {
    const missing = [...pages.entries()].filter(([r, pg]) => r !== g && !pg.isRedirect && specFor(r).kind !== "alias" && !out.get(r).has(g)).map(([r]) => r);
    if (missing.length) add("warn", "links", `global link ${g} ${missing.length} pages par nahi (${sample(missing)}). Header/Footer check karo.`);
  }
  for (const route of indexable) {
    const spec = specFor(route);
    const inb = inbound.get(route)?.size ?? 0;
    if (inb === 0) add("error", "links", `ORPHAN: ${route} par koi internal link nahi aata`);
    else if (inb < SPEC.minInbound) add("warn", "links", `${route} par sirf ${inb} page(s) se link aata hai`);
    const ctx = [...out.get(route)].filter((p) => !globals.has(p) && known(p) && pages.has(p)).length;
    if (spec.minContextual && ctx < spec.minContextual) add("warn", "links", `${route}: contextual (nav ke ilawa) links ${ctx}, chahiye ${spec.minContextual}. <RelatedTools /> lagao.`);
  }

  // sitemap
  const sm = read(path.join(APP, "sitemap.xml.body"));
  const smPaths = new Set();
  if (!sm) add("warn", "sitemap", "sitemap.xml.body nahi mila (live URL par /sitemap.xml manually dekho)");
  else {
    const locs = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => decode(m[1].trim()));
    const dup = locs.filter((l, i) => locs.indexOf(l) !== i);
    if (dup.length) add("error", "sitemap", `duplicate <loc>: ${sample(dup)}`);
    for (const l of locs) {
      let u;
      try {
        u = new URL(l);
      } catch {
        add("error", "sitemap", `invalid loc ${l}`);
        continue;
      }
      const p = normPath(u.pathname);
      smPaths.add(p);
      if (origin && u.origin !== origin) add("error", "sitemap", `${l}: origin canonical se alag`);
      if (u.search) add("error", "sitemap", `${l}: query string sitemap mein nahi hoti`);
      if (!pages.has(p)) add("error", "sitemap", `${p} sitemap mein hai par build mein page nahi (404 hoga)`);
      else if (canonPath.get(p) && canonPath.get(p) !== p) add("error", "sitemap", `${p} alias hai, sitemap mein canonical ${canonPath.get(p)} honi chahiye`);
    }
    for (const r of SPEC.routes) if (r.required && !smPaths.has(r.path)) add("error", "sitemap", `${r.path} sitemap mein nahi`);
    const missing = indexable.filter((r) => !smPaths.has(r) && specFor(r).kind !== "redirect");
    if (missing.length) add("warn", "sitemap", `${missing.length} indexable pages sitemap mein nahi (${sample(missing)})`);
  }

  // robots
  const rb = read(path.join(APP, "robots.txt.body"));
  if (!rb) add("warn", "robots", "robots.txt.body nahi mila (live /robots.txt dekho)");
  else {
    if (!/^sitemap:\s*\S+\/sitemap\.xml/im.test(rb)) add("error", "robots", "robots mein Sitemap: .../sitemap.xml line nahi");
    if (/user-agent:\s*\*\s*[\r\n]+(?:(?!user-agent)[^\r\n]*[\r\n]+)*?\s*disallow:\s*\/\s*$/im.test(rb)) add("error", "robots", "User-agent * ke liye Disallow: / hai: poori site block");
    for (const r of SPEC.routes) if (r.required && new RegExp(`disallow:\\s*${r.path}\\s*$`, "im").test(rb)) add("error", "robots", `${r.path} robots mein disallow hai`);
    const sline = rb.match(/^sitemap:\s*(\S+)/im)?.[1];
    if (sline && origin && !sline.startsWith(origin)) add("error", "robots", `Sitemap origin (${sline}) canonical origin se alag`);
  }

  add("info", "build", `${pages.size} static pages audit hue, ${indexable.length} indexable.`);
}

/* ---------- run + report ---------- */
auditFiles();
auditLocales();
auditImports();
auditFeatures();
auditAds();
auditBuild();

const ICON = { error: "✖", warn: "⚠", info: "•", fixed: "✔" };
const ORDER = ["error", "warn", "fixed", "info"];
for (const area of [...new Set(findings.map((f) => f.area))]) {
  console.log(`\n== ${area} ==`);
  for (const lvl of ORDER) for (const f of findings.filter((x) => x.area === area && x.level === lvl)) console.log(`${ICON[lvl]} [${lvl}] ${f.msg}`);
}
const n = (l) => findings.filter((f) => f.level === l).length;
console.log(`\nSummary: ${n("error")} error, ${n("warn")} warning, ${n("fixed")} fixed, ${n("info")} info`);
if (JSON_OUT) {
  writeFileSync(abs("audit-report.json"), JSON.stringify({ date: new Date().toISOString(), findings }, null, 2));
  console.log("Report: audit-report.json");
}
process.exit(n("error") > 0 || (STRICT && n("warn") > 0) ? 1 : 0);
